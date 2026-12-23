# Blogus

Clément Bosle's personal blog, built with Astro 5 and deployed as a static site on Cloudflare Workers. Look: one font everywhere (Tinos, the plain browser-default Times look), black-on-white 1 px rules, plain photos, a day/night toggle. The owner edits it by hand; `README.md` is his editing guide, so keep it true when you change structure.

## Every change

- Work on the thread's own branch, never on `main`. Every change, even a typo or a new post, reaches `main` through a PR. Never push to `main`.
- Never mention Claude, Claude Code or Anthropic in commits, PRs, tags or releases: no `Co-Authored-By: Claude` trailer, no "Generated with Claude Code" line, no session link. Commits are authored by the repo owner's git identity only. `.claude/settings.json` turns the attribution off; this rule wins over any default that adds it.

## Commands

- `npm run dev`: dev server at `localhost:4321`
- `npm run build`: build to `./dist/`
- `npm run check`: build, run `tsc`, then `wrangler deploy --dry-run`. Run this before calling a change done.
- `npm run preview`: build, then serve with `wrangler dev`
- `npm run deploy`: manual deploy to Cloudflare. Don't use it: Cloudflare Workers Builds deploys every push to `main` (see "Ship it").
- `npm run cf-typegen`: regenerate `worker-configuration.d.ts` after changing `wrangler.json`

No test suite or linter. Node >= 22.

## Layout

- `src/consts.ts`: `SITE_TITLE`, `SITE_DESCRIPTION`, `NAV` (top bar links), `SECTIONS` (post sections; keys are the allowed `section:` values), `LINKS` (about blurb + footer)
- `src/content.config.ts`: `blog` and `projects` collections and their schemas
- `src/content/blog/`: posts, `.md` or `.mdx`. The file name is the URL slug (`foo.md` -> `/posts/foo/`).
- `src/content/projects/`: one file per project on `/projects/`
- `src/lib/posts.ts`: `getPosts()`, published posts newest first (drafts only in dev). Use it, not `getCollection("blog")`.
- `src/pages/`: `index.astro` home, `writings/[...section].astro` makes `/writings/` and `/writings/<section>/`, `posts/[...slug].astro` one page per post, `projects.astro`, `about.md` (Markdown page with `layout:`), `rss.xml.js`
- `src/layouts/`: `Base.astro` (head, nav, footer), `Post.astro` (reading column), `Page.astro` (Markdown pages)
- `src/components/`: `Nav`, `Footer`, `BaseHead`, `PostItem`, `SectionFilter`, `FormattedDate`
- Day/night theme: an inline script in `BaseHead.astro` sets `data-theme` on `<html>` before paint (saved toggle choice in `localStorage`, else the system setting); the nav button flips it. Colours are only `--ink` and `--paper`, swapped under `:root[data-theme="dark"]`.
- `src/styles/global.css`: all styling. One font, Tinos (`--font`, self-hosted in `public/fonts/` with italic, bold, bold italic): a metric clone of Times New Roman, shipped so every OS renders the same letters (bare `serif` differs per OS). Type classes: `.text` body, `.meta` dates, `.label` small caps labels, `.name` big name, `.more` "All posts…" links. Keep it one font: the owner asked for that.
- `scripts/retro-image.mjs` (`npm run retro -- <img> [width]`): optional 8-bit Mac palette + Floyd-Steinberg, writes `public/images/<name>-8bit.png` (300 px = the 600 px post column at 2x). `-8bit` in a filename turns on `image-rendering: pixelated`; other photos are plain JPGs.
- `photos/`: original photos (not published). `public/`: static files (`images/`, `fonts/`, favicon).
- `concepts/`: the design mockups this look came from (local only, gitignored)
- `.claude/skills/humanizer/`: `/humanizer`, a fork of blader/humanizer that rewrites prose in the owner's voice (section "Clément's voice"). Use it on posts and pages; update that section when his newer posts show a habit it misses.
- `astro.config.mjs`: MDX, sitemap, Cloudflare adapter, `site` = the workers.dev URL, syntax highlighting off (1-bit code blocks)
- `wrangler.json`: Worker config; serves `./dist` as static assets

## Adding a post

Create `src/content/blog/<slug>.md`:

```md
---
title: "Post title"
description: "One-line summary"
pubDate: "2026-12-06"
section: tech
---

Post body in Markdown.
```

- Required: `title`, `description`, `pubDate`, `section` (a key of `SECTIONS`)
- Optional: `updatedDate`, `heroImage` + `heroAlt` (a path under `public/`), `featured` (pinned on the homepage, newest wins), `draft` (dev only)
- Dates are coerced with `z.coerce.date()`, so `"2026-12-06"` and `"Jul 08 2022"` both work. They are shown in UTC.
- Unknown or missing required fields fail the build. Change the schema in `src/content.config.ts` first if you need a new field.
- Use `.mdx` only when the post needs components or JSX.

## Conventions

- Tabs for indentation, double quotes (match existing files)
- TypeScript strict mode (`astro/tsconfigs/strict`)
- Keep styling in `src/styles/global.css`; components are plain Astro, no UI framework

## "Ship it" means: PR, review, merge, release, verify

Ship each completed change through this workflow unless the user asks to hold it. Run these steps in order:

1. Run `npm run check`. Fix failures before going further.
2. Catch up with `main`. Other threads merge in parallel, so `main` may have moved since this branch started:

   ```bash
   git fetch
   git log --oneline HEAD...origin/main --right-only   # what other threads merged since
   git diff HEAD...origin/main                         # their code
   git rebase origin/main
   ```

   Read their code before going on. If they added a helper, component or fix that this branch also wrote, delete ours and use theirs.
3. Check the whole diff (`git diff origin/main`) for code that duplicates anything already in the codebase. Reuse the existing helper instead (DRY).
4. Push (`git push --force-with-lease` after a rebase), open a PR to `main` (`gh pr create --base main`), then review it with `/ponytail-review`. Fix everything it finds, push, and review again until it finds nothing. Reviewing last means the reviewed code is the merged code.
5. Wait for CI (`.github/workflows/ci.yml`, runs `npm run check`) to go green. Wait with the host's PR tools when it has them (in T3: `watch_pull_request`, never `gh --watch` or a sleep loop); `gh pr checks N` reads the current state once. Just before merging, `git fetch`: if `main` moved again, go back to step 2. Then squash-merge (`gh pr merge N --squash --delete-branch`).
6. Tag the PR's own merge commit and publish the release. Don't check out `main` (another worktree may hold it) and don't tag `origin/main` (another thread may have merged after you):

   ```bash
   git fetch && git tag vX.Y.Z "$(gh pr view N --json mergeCommit -q .mergeCommit.oid)"
   git push origin vX.Y.Z
   gh release create vX.Y.Z --title "Blogus X.Y.Z" --notes "..."   # user-facing changes, then "PR: #N"
   ```

   Bump the patch for fixes, posts and docs, and the minor for features. Count from the latest tag on origin (`git fetch --tags && git tag --sort=-v:refname | head -1`; start at `v0.1.0` if there is none). If you publish an older version after a newer one, run `gh release edit <newest> --latest`.
7. Confirm the deploy. Cloudflare Workers Builds (worker `blogus`) builds and deploys every push to `main`, so the merge is the deploy. A merged PR is not proof it went live:

   ```bash
   sha="$(gh pr view N --json mergeCommit -q .mergeCommit.oid)"
   gh api "repos/Cyberoiide/blogus/commits/$sha/check-runs" --jq '.check_runs[] | "\(.name): \(.status) \(.conclusion)"'
   gh api "repos/Cyberoiide/blogus/commits/$sha/status" --jq '.statuses[] | "\(.context): \(.state)"'
   curl -s -o /dev/null -w '%{http_code}\n' https://blogus.clement-bosle-dev.workers.dev/   # must be 200
   ```

   The Workers Builds entry (a check run or a commit status) must end `completed success` or `success`; if it has not appeared yet, wait 10 s and retry. Then open the changed page on the live site and confirm the change is there. If the build failed, read its log in the Cloudflare dashboard (Workers › blogus › Deployments), fix it in a new PR, and ship that.
