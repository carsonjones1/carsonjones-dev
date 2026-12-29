# Carson Jones — personal site

Built with [Astro](https://astro.build).

## Running it

```bash
npm install     # once, to download Astro
npm run dev     # live preview at http://localhost:4321, refreshes as you save
npm run build   # makes the finished site in dist/
```

## Publishing

The site lives at **https://carsonjones.dev** (repository `carsonjones1/carsonjones-dev`). Every push to `main` rebuilds and
republishes it automatically (see `.github/workflows/deploy.yml`):

```bash
py sync_notion.py              # if you changed anything in Notion
git add -A
git commit -m "Describe what changed"
git push
```

Progress shows under the **Actions** tab of the GitHub repository; it takes a minute or two.

**To update the live site:** edit in Notion, then run `py sync_notion.py` in a terminal. It syncs, checks that the site builds, and publishes. Add `--preview` to update the files without publishing.

## Analytics

Visitor numbers come from Google Analytics. The dashboard is at https://analytics.google.com
and only your Google account can see it.

- **Turn it on:** create a property with a web data stream for `https://carsonjones.dev`, then put its
  Measurement ID in `analytics` in `src/data/site.js` and publish.
- **What it tracks:** visitors, pages (including each case study), traffic sources, countries and devices,
  plus `resume_click`, `email_click` and `linkedin_click` events.
- **Don't count yourself:** open `https://carsonjones.dev/?notrack` once on each of your devices.

## Where things live

| To change… | Edit |
|---|---|
| Your links (email, LinkedIn, Instagram, résumé) | `src/data/site.js` |
| Projects and the homepage's "Recent projects" | the **Projects** database in Notion, then `py sync_notion.py` |
| Project order | each entry's **Month** and **Year** (within a month, the newest Notion entry shows first) |
| Hide or show an entry | untick or tick **Visible** on its Projects row, then `py sync_notion.py` |
| Case studies | write inside an entry's page in the **Projects** database, tick **Case Study**, then `py sync_notion.py` |
| Experiences | edit the **Experiences** database in Notion (bullet points go inside each row's page), then `py sync_notion.py`. A project is listed under an experience when its **Company** matches the name ("LLC" is ignored) |
| Blog posts | the **Writing** database in Notion, then `py sync_notion.py` |
| Colours, fonts, column width | the top of `src/styles/global.css` |
| Header, navigation, footer | `src/layouts/Base.astro` |
| A page's layout | `src/pages/` — each file is one page (`timeline.astro` → `/projects/`) |
| Your résumé PDF | drop it in `public/` as `resume.pdf` |

Anything in `[brackets]` is a placeholder waiting for your words.

## Content from Notion

`sync_notion.py` reads the Notion page **Personal Portfolio — Site Content** and rewrites
`src/data/timeline.json` and everything in `src/content/writing/` and `src/content/work/`. Don't edit those by hand;
the next sync overwrites them.

One-time setup:

```bash
py -m pip install -r requirements.txt
```

Then put your Notion secret in `.env` (see `.env.example`).
