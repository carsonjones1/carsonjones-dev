---
name: add-project-to-timeline
description: Capture a finished or in-progress project and add it to Carson's portfolio Timeline in Notion (create the entry, or update it if one exists). Use when Carson says to add, log, capture or update a project on his timeline or portfolio, or at a stopping point after building something. Works in Claude Code and Claude chat. Does not publish the site (that is the sync-portfolio-site skill).
---

# Add a project to the portfolio Timeline

Carson's site (carsonjones.dev) reads a Notion database called **Timeline**. Each row is a project. The audience is mostly **recruiters** skimming for what kind of work he can do. Your job: capture what was actually done, write it up plainly, confirm it with Carson, and write it to Notion. Then get out of the way. He may want to go straight back to the conversation he was in, so keep this short, and don't re-summarise the whole chat at him.

Needs the **Notion connector** (search, fetch, create pages, update pages). If it isn't connected, say so and stop.

## Notion target

- Data source: `collection://308ad9c7-6c69-447a-ba4f-59551a512a36` (database "Timeline", under the page "Personal Portfolio — Site Content").
- Fetch that data source first if you need the exact schema.

| Property | What goes in it |
|---|---|
| Title | Plain project name, e.g. "Stang Detailing booking site" |
| Slug | lowercase-hyphenated id, stable once set (it becomes the URL and link target) |
| Kind | `Venture` (a business, community or leadership role) or `Software` (something built with code/automation, including operations tooling) |
| Label | Small tag above the title: `Venture`, `Leadership`, `Operations` or `Software` |
| Month, Year | Month it started (select) and year (text, e.g. `2026`) |
| Order | Optional tie-breaker for the same month. See "Order" below |
| Summary | One line shown in lists, ideally with the headline number |
| What was missing | The gap he noticed (1–2 sentences) |
| What I built | What exists now, with the technical specifics (2–4 sentences) |
| What I'd do differently | One honest, specific lesson |
| Visible | **Tick it.** Running this skill means the project belongs on the timeline |
| Featured | Puts it on the homepage. Don't tick on your own: propose it, since only a few entries are featured |
| Case study ready | Leave **unticked** unless the page body is complete and Carson approved it (see "Read more") |

## Process

1. **Gather facts before asking anything.** From what's available (repo, README, git log, files, the conversation, existing Notion page) pull out: what it is, what problem it solved, tech used, what changed because of it, dates, and any numbers. Don't ask Carson what you can read.
2. **Match or create.** Search Timeline by title, slug and obvious synonyms. If a close match exists, update it (fetch it first and keep text Carson wrote unless he agrees to change it). If not, create a new row.
3. **Interview, briefly.** Ask 3–6 questions at once, each with your suggested answer so he can reply "yes" or correct it. Prioritise:
   - the result in numbers (what moved, by how much, over what period, how it was measured);
   - one decision he made and why;
   - what he'd do differently;
   - whether this deserves a "Read more" write-up;
   - anything that should be left out.
   Ask about gaps only. If something can't be verified, ask or leave it out.
4. **Think like the reader.** A recruiter wants: what problem, what you built, what tools, what result, how you think. Lead with outcome and scope. Include the tool names (Excel, Apps Script, Python, Supabase, Microsoft 365, Claude Code…) since people scan for them. Cut internal detail that doesn't show skill.
5. **Show the draft, get a yes, then write.** Present the fields (and the body, if any) in one compact block, flag anything you were unsure of, and ask him to confirm. Once he confirms what will be included, write to Notion directly without asking again for small follow-up edits.
6. **Report** in a few lines: created or updated, the Notion link, what's still open (e.g. "Featured not ticked", "screenshots needed"), and that the site updates only after the sync skill is run.

## Writing style

- Plain, first person, past tense. Like: "Rebuilt the booking site as a custom HTML/CSS front end on GitHub and Vercel, with Python handling forms against the Wix backend."
- One concrete technical detail per claim, as many as needed, no filler. No buzzwords ("leveraged", "passionate", "robust").
- Every number needs a source from Carson or the project. **Never invent numbers, dates, quotes, customers or outcomes.** If you can't verify something, leave it out or ask.
- Keep fields short. The three text fields are 1–4 sentences each.

## Notion formatting gotchas

- Escape dollar signs in text you write through the connector as `\$` (otherwise Notion may treat them as math).
- Don't leave `[bracketed placeholders]` in the three text fields on rows that are Visible: the site hides bracketed text from the fields, but it shows brackets in a page body.
- Links in the three text fields can be written as normal Notion links; they stay clickable on the site.

## Order

The site sorts entries by **Month and Year** (newest shown first), so always fill in both. `Order` is only a tie-breaker between entries that started in the same month (higher shows first). Leave it blank unless that matters, and don't renumber other rows.

## "Read more" write-ups (optional)

Not every project gets one. Offer it for larger or more technical work where a two-minute read adds something the fields can't. To add one, write the case study inside the row's page body, then (after Carson approves it) tick **Case study ready**. The site shows a "Read more" link only for those.

Body outline (headings as shown, `##`):
- The result (one or two lines with the number)
- What was missing
- What I built
- A decision I made (and why)
- What I'd do differently

Rules for the body: no placeholder brackets, no patient, customer or financial details, and screenshots only if Carson supplies them (tell him to hide private details). If it isn't finished, leave "Case study ready" unticked and say what's missing.

## Privacy and judgment

Carson didn't set hard exclusions, so use judgment and **flag anything concerning** instead of silently including or dropping it. In particular watch for: patient, customer or employee information (Bridge Street Health is a medical practice), other people's revenue or financial figures, credentials, internal URLs, and anything that could embarrass a client. This site is public.

## Don'ts

- Don't run the sync script, build, commit or push. Tell him the `sync-portfolio-site` skill does that.
- Don't change other rows, schema or the page layout.
- Don't tick Featured or Case study ready on your own.
