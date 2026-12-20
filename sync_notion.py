"""
Pull the site's content out of Notion and save it where Astro reads it.

    Timeline database  ->  src/data/timeline.json
    Timeline pages     ->  src/content/work/<slug>.md     (+ images in public/images/work/)
    Experiences database -> src/data/experiences.json
    Writing database   ->  src/content/writing/<slug>.md  (+ images in public/images/writing/)

Run it from the project folder:

    py sync_notion.py

then `npm run dev` (to preview) or `npm run build` (to publish).
"""

import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlparse

import requests
from dotenv import load_dotenv

# --- Settings -----------------------------------------------------------------

# load_dotenv() copies the lines in .env into os.environ, so secrets stay out of the code.
load_dotenv()

TOKEN = os.environ.get("NOTION_TOKEN")
TIMELINE_ID = os.environ.get("NOTION_TIMELINE_ID")
WRITING_ID = os.environ.get("NOTION_WRITING_ID")
# Has a default so an older .env file keeps working.
EXPERIENCES_ID = os.environ.get("NOTION_EXPERIENCES_ID") or "43ced26f-6bd0-80e3-b310-000b5453e19d"

API = "https://api.notion.com/v1"
HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "Notion-Version": "2026-03-11",
    "Content-Type": "application/json",
}

ROOT = Path(__file__).parent
TIMELINE_FILE = ROOT / "src" / "data" / "timeline.json"
EXPERIENCES_FILE = ROOT / "src" / "data" / "experiences.json"
WRITING_DIR = ROOT / "src" / "content" / "writing"
IMAGES_DIR = ROOT / "public" / "images"  # each kind of page gets its own folder in here
WORK_DIR = ROOT / "src" / "content" / "work"  # case studies


# --- Publishing ---------------------------------------------------------------

# Everything the sync writes. Publishing commits these and nothing else.
SYNCED = [
    "src/data/timeline.json",
    "src/data/experiences.json",
    "src/content/work",
    "src/content/writing",
    "public/images",
]


def should_publish():
    """Publish when you run the sync yourself in a terminal. When a tool runs it there is no
    terminal, so it only updates the files. --publish and --preview decide it either way."""
    if "--preview" in sys.argv:
        return False
    return "--publish" in sys.argv or (sys.stdin.isatty() and sys.stdout.isatty())


def git(*args, check=True):
    done = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    if check and done.returncode:
        sys.exit(f"Not published. `git {' '.join(args)}` failed:\n{done.stderr.strip()}")
    return done


def on_main():
    return git("branch", "--show-current").stdout.strip() == "main"


def catch_up():
    """Bring in anything published from elsewhere before writing new files."""
    if on_main():
        git("fetch", "--quiet", "origin")
        git("merge", "--quiet", "--ff-only", "origin/main")


def publish():
    if not on_main():
        print("Not published: this folder isn't on the main branch.")
        return

    # A site that doesn't build never gets pushed.
    print("Checking that the site builds...")
    npm = shutil.which("npm")
    if not npm or subprocess.run([npm, "run", "build"], cwd=ROOT, capture_output=True).returncode:
        sys.exit("Not published: the site didn't build. Run `npm run build` to see why.")

    paths = [path for path in SYNCED if (ROOT / path).exists()]
    git("add", "--all", "--", *paths)
    if git("diff", "--cached", "--quiet", "--", *paths, check=False).returncode:
        git("commit", "--quiet", "-m", "Update content from Notion", "--", *paths)

    if git("rev-list", "--count", "origin/main..main").stdout.strip() == "0":
        print("Nothing changed, so there was nothing to publish.")
        return
    git("push", "--quiet", "origin", "main")
    print("Published. https://carsonjones.dev updates in a minute or two.")


# --- Talking to Notion --------------------------------------------------------


def notion(method, path, body=None):
    """Send one request to the Notion API and return the reply as a dictionary."""
    response = requests.request(method, f"{API}{path}", headers=HEADERS, json=body, timeout=30)
    if not response.ok:
        sys.exit(f"Notion said no ({response.status_code}) to {path}:\n{response.text}")
    return response.json()


def query_all(data_source_id, sorts=None):
    """Every row of a database. Notion sends at most 100 at a time, so keep asking until it's done."""
    rows = []
    body = {"page_size": 100}
    if sorts:
        body["sorts"] = sorts

    while True:
        reply = notion("POST", f"/data_sources/{data_source_id}/query", body)
        rows.extend(reply["results"])
        if not reply["has_more"]:
            return rows
        body["start_cursor"] = reply["next_cursor"]


def children_of(block_id):
    """Every block inside a page (or inside another block), with the same keep-asking loop."""
    blocks = []
    cursor = None

    while True:
        path = f"/blocks/{block_id}/children?page_size=100"
        if cursor:
            path += f"&start_cursor={cursor}"
        reply = notion("GET", path)
        blocks.extend(reply["results"])
        if not reply["has_more"]:
            return blocks
        cursor = reply["next_cursor"]


# --- Reading properties -------------------------------------------------------
# A Notion row stores each column in its own shape. These turn them into plain Python values.


def plain(rich_text):
    """Notion text arrives as a list of styled pieces; join them into one string."""
    return "".join(piece["plain_text"] for piece in rich_text)


def text(row, name):
    prop = row["properties"][name]
    return plain(prop[prop["type"]])  # works for both "title" and "rich_text" columns


# Notion page id (no dashes) -> timeline entry id, filled in by sync_timeline().
PROJECT_PAGES = {}


def site_link(href):
    """A link to another Notion page only works for you. If that page is a project on the
    timeline, point the link there instead; otherwise drop it and keep the words."""
    address = urlparse(href)
    host = address.netloc
    in_notion = not host or host in ("notion.so", "www.notion.so", "app.notion.com")
    if not in_notion:
        return href

    found = re.search(r"([0-9a-f]{32})$", address.path.replace("-", ""))
    if found and found.group(1) in PROJECT_PAGES:
        return f"https://carsonjones.dev/projects/#{PROJECT_PAGES[found.group(1)]}"
    print(f"    note: removed a link to a Notion page that isn't on the site ({href})")
    return None


def linked_text(row, name):
    """Like text(), but a link made in Notion is kept, written as [words](address)."""
    pieces = row["properties"][name]["rich_text"]
    out = ""
    for piece in pieces:
        href = site_link(piece["href"]) if piece.get("href") else None
        out += f"[{piece['plain_text']}]({href})" if href else piece["plain_text"]
    return out


def select(row, name):
    choice = row["properties"][name]["select"]
    return choice["name"] if choice else ""


def checkbox(row, name):
    return row["properties"][name]["checkbox"]


def experience(row):
    """The column naming where a project was done. It has no name in Notion yet, so the likely
    names are all tried."""
    for name in ("Experience", "Company", ""):
        choice = row["properties"].get(name, {}).get("select")
        if choice:
            return choice["name"]
    return ""


def company_key(name):
    """'Stang Detailing LLC' and 'Stang Detailing' are the same place."""
    return re.sub(r",?\s+(LLC|Inc\.?)$", "", name.strip(), flags=re.IGNORECASE)


def date(row, name):
    value = row["properties"][name]["date"]
    return value["start"] if value else None


def slugify(title):
    """'Why I Run!' -> 'why-i-run'"""
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]


def start_date(entry):
    """A sortable (year, month) for a timeline entry. A blank part counts as 0, so it sorts oldest."""
    year = int(entry["year"]) if entry["year"].strip().isdigit() else 0
    month = MONTHS.index(entry["month"]) + 1 if entry["month"] in MONTHS else 0
    return (year, month)


def placeholders(markdown):
    """[Bracketed] prompts still left in a page. Links, images and code are allowed brackets."""
    without_code = re.sub(r"```.*?```|`[^`\n]*`", "", markdown, flags=re.DOTALL)
    without_links = re.sub(r"\[[^\]\n]*\]\([^)\n]*\)", "", without_code)
    return re.findall(r"\[[^\]\n]*\]", without_links)


# --- Turning a page body into Markdown ---------------------------------------


def markdown_text(rich_text):
    """Like plain(), but keeps bold, italics, code and links."""
    out = ""
    for piece in rich_text:
        words = piece["plain_text"]
        style = piece["annotations"]

        # Markdown ignores ** or * that touch a space ("**bold **" stays as literal
        # asterisks), so spaces at the edges of a styled piece go outside the markers.
        core = words.strip()
        if not core:
            out += words
            continue
        before = words[: len(words) - len(words.lstrip())]
        after = words[len(words.rstrip()) :]

        if style["code"]:
            core = f"`{core}`"
        if style["bold"]:
            core = f"**{core}**"
        if style["italic"]:
            core = f"*{core}*"
        href = site_link(piece["href"]) if piece.get("href") else None
        if href:
            core = f"[{core}]({href})"
        out += before + core + after
    return out


def escape_start(line):
    """A paragraph that happens to start like Markdown ('# ', '- ', '1. ') would turn into a
    heading or list. A backslash in front tells Markdown to show the character as typed."""
    line = re.sub(r"^(\s*)([#>+\-*])(?=\s)", r"\1\\\2", line)  # "# x" -> "\# x"
    return re.sub(r"^(\s*\d+)([.)])(?=\s)", r"\1\\\2", line)  # "1. x" -> "1\. x"


def plan_image(block, folder, slug, number, downloads):
    """Decide where an image will be saved and return the address the site will use for it.
    The download itself happens later (see sync_writing). Notion's own image links expire
    after an hour, which is why images get copied instead of linked."""
    image = block["image"]
    url = image[image["type"]]["url"]  # "file" (uploaded to Notion) or "external" (a link)
    extension = Path(urlparse(url).path).suffix or ".jpg"
    filename = f"{number}{extension}"
    downloads.append((url, IMAGES_DIR / folder / slug / filename))
    return f"/images/{folder}/{slug}/{filename}"


def to_markdown(blocks, folder, slug, downloads):
    lines = []
    images = 0
    number = 0  # counts up through a numbered list

    for block in blocks:
        kind = block["type"]
        number = number + 1 if kind == "numbered_list_item" else 0
        rich = block.get(kind, {}).get("rich_text", [])

        if block.get("has_children"):
            print(f"    note: content nested inside a '{kind}' block was skipped")

        if kind == "paragraph":
            lines.append(escape_start(markdown_text(rich)))
        elif kind in ("heading_1", "heading_2"):
            # The post title is the page's only big heading, so Notion's H1 and H2
            # both become section headings (##) on the site.
            lines.append("## " + markdown_text(rich))
        elif kind == "heading_3":
            lines.append("### " + markdown_text(rich))
        elif kind == "bulleted_list_item":
            lines.append("- " + markdown_text(rich))
        elif kind == "numbered_list_item":
            lines.append(f"{number}. " + markdown_text(rich))
        elif kind == "quote":
            lines.append("> " + markdown_text(rich))
        elif kind == "code":
            lines.append("```\n" + plain(rich) + "\n```")
        elif kind == "divider":
            lines.append("---")
        elif kind == "image":
            images += 1
            caption = plain(block["image"].get("caption", []))
            lines.append(f"![{caption}]({plan_image(block, folder, slug, images, downloads)})")
        else:
            print(f"    skipped a '{kind}' block (not supported yet)")

    # Markdown needs a blank line between blocks, except between items of the same list.
    # (Two quote blocks in a row stay separate: joined with one newline they'd merge.)
    joined = ""
    for i, line in enumerate(lines):
        if i > 0:
            same_list = (line.startswith("- ") and lines[i - 1].startswith("- ")) or bool(
                re.match(r"\d+\. ", line) and re.match(r"\d+\. ", lines[i - 1])
            )
            joined += "\n" if same_list else "\n\n"
        joined += line
    return joined + "\n"


# --- Saving pages -------------------------------------------------------------


def save_pages(directory, folder, pages, downloads):
    """Write a set of pages and their images. Notion is the source of truth, so start from an
    empty folder each time: something deleted in Notion disappears from the site too."""
    directory.mkdir(parents=True, exist_ok=True)
    for old in directory.glob("*.md"):
        old.unlink()
    shutil.rmtree(IMAGES_DIR / folder, ignore_errors=True)

    for slug, contents in pages:
        (directory / f"{slug}.md").write_text(contents, encoding="utf-8")

    for url, path in downloads:
        response = requests.get(url, timeout=60)
        if not response.ok:
            sys.exit(f"Couldn't download an image for {path.parent.name} ({response.status_code}).")
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(response.content)


# --- The two jobs -------------------------------------------------------------


def sync_timeline():
    rows = sorted(query_all(TIMELINE_ID), key=lambda row: row["created_time"])
    entries = []
    studies = []  # (slug, file contents)
    downloads = []  # (image url, where to save it)

    # First note where every visible project lives, so links between them can be rewritten.
    for row in rows:
        title = text(row, "Title")
        if title and row["properties"].get("Visible", {"checkbox": True})["checkbox"]:
            PROJECT_PAGES[row["id"].replace("-", "")] = slugify(text(row, "Slug") or title)

    for row in rows:
        title = text(row, "Title")
        if not title:
            continue  # a blank row someone started and abandoned

        # "Visible" is the on/off switch for the site. Unticked rows stay in Notion only.
        # (A database with no Visible column at all shows everything.)
        if not row["properties"].get("Visible", {"checkbox": True})["checkbox"]:
            print(f"  hidden: {title}")
            continue

        # Every page sorts entries into ventures or software, so stop here rather
        # than publish an entry that silently drops out of the counts and filters.
        kind = select(row, "Kind").lower()
        if not kind:
            sys.exit(f'Timeline entry "{title}" needs a Kind set in Notion.')
        if kind != "venture":
            kind = "software"  # Web App, Automation and so on are all coloured as software

        # slugify() also cleans a hand-typed Slug, since it becomes part of a web address.
        slug = slugify(text(row, "Slug") or title)
        if any(entry["id"] == slug for entry in entries):
            sys.exit(f'Two timeline entries would share the address "{slug}". Give one a different Slug in Notion.')

        # The text written inside a row's page is its case study. It's only published once
        # "Case study ready" is ticked, so a half-written one stays off the site.
        ready = row["properties"].get("Case Study") or row["properties"].get("Case study ready") or {}
        if ready.get("checkbox"):
            print(f"  case study: {slug}")
            body = to_markdown(children_of(row["id"]), "work", slug, downloads)
            left = placeholders(body)
            if left:
                sys.exit(
                    f'The case study "{title}" still has unfinished [brackets]:\n  '
                    + "\n  ".join(left)
                    + '\nFinish them in Notion, or untick "Case Study".'
                )
            if body.strip():
                studies.append((slug, f"---\ntitle: {json.dumps(title, ensure_ascii=False)}\n---\n\n{body}"))
            else:
                print("    note: ticked as ready, but the page is empty, so it was left out")

        entries.append(
            {
                "id": slug,
                "kind": kind,
                "label": select(row, "Label"),
                "title": title,
                "summary": text(row, "Summary"),
                "month": select(row, "Month"),
                "year": text(row, "Year"),
                "featured": checkbox(row, "Featured"),
                # Which experience the project belongs to (matched on the Experiences page).
                "experience": company_key(experience(row)),
                "missing": linked_text(row, "What was missing"),
                "built": linked_text(row, "What I built"),
                "differently": linked_text(row, "What I'd do differently"),
            }
        )

    # Oldest first, by the month and year each one started (the pages show newest first).
    # The rows start out in the order they were created in Notion, and sorting keeps that
    # order for entries that started in the same month.
    entries.sort(key=start_date)

    TIMELINE_FILE.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Timeline: {len(entries)} entries -> {TIMELINE_FILE.relative_to(ROOT)}")

    save_pages(WORK_DIR, "work", studies, downloads)
    print(f"Case studies: {len(studies)} pages, {len(downloads)} images -> {WORK_DIR.relative_to(ROOT)}")


def date_range(start, end):
    """('2025-06-01', None) -> 'June 2025 – Present'. Dates arrive as 'YYYY-MM-DD'."""
    def words(day):
        return f"{MONTHS[int(day[5:7]) - 1]} {day[:4]}"

    if not start:
        return words(end) if end else ""
    if not end:
        return f"{words(start)} – Present"
    if start[:4] == end[:4]:  # "May – August 2026"
        return words(end) if start[:7] == end[:7] else f"{MONTHS[int(start[5:7]) - 1]} – {words(end)}"
    return f"{words(start)} – {words(end)}"


def sync_experiences():
    sections = ["Work experience", "Leadership", "Education"]  # the order on the page
    places = {}  # (section, name) -> its roles

    for row in query_all(EXPERIENCES_ID):
        name = text(row, "Name").strip()
        if not name:
            continue
        if not checkbox(row, "Visible"):
            print(f"  hidden: {name}")
            continue
        section = select(row, "Section")
        if not section:
            sys.exit(f'Experience "{name}" needs a Section set in Notion.')
        if section not in sections:
            sections.append(section)

        # The bullet points are whatever is written inside the row's page.
        points = []
        for block in children_of(row["id"]):
            kind = block["type"]
            words = plain(block.get(kind, {}).get("rich_text", [])).strip()
            if words:
                # A heading in the Notion page stays a small heading; anything else is a bullet.
                points.append({"heading": words} if kind.startswith("heading") else words)
            left = placeholders(words)
            if left:
                sys.exit(f'Experience "{name}" still has unfinished [brackets]: {", ".join(left)}')

        places.setdefault((section, name), []).append(
            {
                "title": text(row, "Role"),
                "place": text(row, "Location"),
                "start": date(row, "Start"),
                "end": date(row, "End"),
                "points": points,
            }
        )

    items = []  # (section, sort key, experience)
    for (section, name), roles in places.items():
        roles.sort(key=lambda role: role["start"] or "", reverse=True)  # newest role first
        starts = [role["start"] for role in roles if role["start"]]
        ends = [role["end"] for role in roles]
        start = min(starts) if starts else None
        end = None if None in ends else max(ends)  # any role without an end is still going
        items.append(
            (
                section,
                (end is None, start or ""),  # current ones first, then the most recently started
                {
                    "id": slugify(company_key(name)),
                    "name": name,
                    "match": company_key(name),
                    "place": next((role["place"] for role in roles if role["place"]), ""),
                    "dates": date_range(start, end),
                    "start": start,
                    "roles": [
                        {
                            "title": r["title"],
                            "dates": date_range(r["start"], r["end"]),
                            "start": r["start"],
                            "points": r["points"],
                        }
                        for r in roles
                    ],
                },
            )
        )

    items.sort(key=lambda item: item[1], reverse=True)

    # One place can have a card in two sections (studies and leadership at one university).
    # Each card needs its own address; the first section on the page keeps the short one.
    taken = set()
    for section, _, item in sorted(items, key=lambda item: item[0] != "Education"):
        if item["id"] in taken:
            item["id"] += "-" + slugify(section)
        taken.add(item["id"])
    output = [{"title": title, "items": [item for section, _, item in items if section == title]} for title in sections]
    output = [section for section in output if section["items"]]

    EXPERIENCES_FILE.write_text(json.dumps(output, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Experiences: {len(items)} entries -> {EXPERIENCES_FILE.relative_to(ROOT)}")


def sync_writing():
    rows = query_all(WRITING_ID, sorts=[{"property": "Date", "direction": "descending"}])

    # Step 1: read every post from Notion before touching any files, so a failed
    # request partway through can't leave the site with half its posts deleted.
    posts = []  # (slug, file contents)
    downloads = []  # (image url, where to save it)
    for row in rows:
        title = text(row, "Title")
        if not title or checkbox(row, "Draft"):
            continue

        slug = slugify(text(row, "Slug") or title)
        if any(slug == taken for taken, _ in posts):
            sys.exit(f'Two posts would both live at /writing/{slug}/. Give one a different Slug in Notion.')
        print(f"  {slug}")
        body = to_markdown(children_of(row["id"]), "writing", slug, downloads)

        # json.dumps puts quotes around each value, so a colon or apostrophe in a title can't break it.
        front_matter = "\n".join(
            [
                "---",
                f"title: {json.dumps(title, ensure_ascii=False)}",
                f"date: {date(row, 'Date') or row['created_time'][:10]}",
                f"tag: {select(row, 'Tag') or 'Reflection'}",
                f"summary: {json.dumps(text(row, 'Summary'), ensure_ascii=False)}",
                "---",
            ]
        )
        posts.append((slug, front_matter + "\n\n" + body))

    # Step 2: replace what's on disk with what's in Notion.
    save_pages(WRITING_DIR, "writing", posts, downloads)

    print(f"Writing: {len(posts)} posts, {len(downloads)} images -> {WRITING_DIR.relative_to(ROOT)}")


if __name__ == "__main__":
    missing = [name for name in ("NOTION_TOKEN", "NOTION_TIMELINE_ID", "NOTION_WRITING_ID") if not os.environ.get(name)]
    if missing:
        sys.exit(f"Add {', '.join(missing)} to the .env file first (see .env.example).")

    # Some Windows terminals can't print characters such as dashes and arrows.
    sys.stdout.reconfigure(errors="replace")
    publishing = should_publish()
    if publishing:
        catch_up()

    sync_timeline()
    sync_experiences()
    sync_writing()
    if publishing:
        publish()
    else:
        print("Files updated, nothing published. Run `npm run dev` to see the changes.")
