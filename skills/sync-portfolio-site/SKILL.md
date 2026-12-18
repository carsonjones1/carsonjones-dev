---
name: sync-portfolio-site
description: Pull the latest Timeline and case studies from Notion into Carson's portfolio site repo (carsonjones-dev), check that the site builds, and publish only after he confirms. Use after add-project-to-timeline, or when he asks to sync, refresh or publish the site from Notion. Claude Code only (needs the local repo and Python).
---

# Sync the portfolio site from Notion

Runs `sync_notion.py` in the `carsonjones-dev` repo, checks the result, and (only with his yes) commits and pushes, which republishes carsonjones.dev. Keep it quick and quiet: Carson may be in the middle of something else, so do the minimum, report in a few lines, and hand the conversation back. If your tool supports it, do this in a subagent or side session.

## Steps

1. **Find the repo.** Use the current folder if it contains `sync_notion.py`. Otherwise try `C:\Users\carso\Coding Projects\carsonjones-dev`. If neither exists, ask for the path.
2. **Check it's safe.** Run `git status -sb` and `git fetch`. If there are unrelated uncommitted changes, or the branch is behind, say so and ask before going on. `git pull --ff-only` is fine when only behind. Never discard anything.
3. **Check setup.** `.env` must exist with NOTION_TOKEN set (check it exists and is non-empty; never print or log the token). If missing: tell him to copy `.env.example` to `.env` and add the token himself, then stop. If Python packages are missing: `py -m pip install -r requirements.txt`. If `node_modules` is missing: `npm ci`.
4. **Sync.** `py sync_notion.py` (set `PYTHONIOENCODING=utf-8` if the console complains). Read the output for entries counted, `hidden:` lines (Visible unticked), `case study:` lines, and any error. Errors such as a missing Kind are Notion data problems: report them and stop.
5. **Review the changes.** `git status --short` and `git diff --stat`. Summarise in plain words which entries were added or changed, and which case studies appeared. Open any new file in `src/content/work/` and **stop if it still contains `[bracketed placeholder]` text or looks unfinished**; tell Carson which page to fix in Notion.
6. **Build.** `npm run build`. It must finish without errors. (A warning that no files match in `src/content/work` is harmless when there are no case studies.)
7. **Ask before publishing.** Pushing to `main` republishes the live site. State what will go live and ask. If he says yes: stage only the files the sync changed (`src/data/timeline.json`, `src/content/work/`, `src/content/writing/`, `public/images/`), commit with a clear message (for example "Update timeline from Notion"), `git push`, then check the GitHub Actions run for that commit (for the public repo `carsonjones1/carsonjones-dev`) and confirm https://carsonjones.dev responds. If he says no, leave it uncommitted and say how to publish later.
8. **Report** in two to four lines and return to whatever he was doing.

## Don'ts

- Don't edit generated files by hand; the next sync overwrites them.
- Don't push without his yes, don't force-push, and don't touch other branches.
- Don't print or store the Notion token.
- Don't change code in the repo. If something needs a code fix, say so instead.
