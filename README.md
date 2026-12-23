# Blogus

Clément Bosle's blog: notes on DevOps, code and life. Built with [Astro](https://docs.astro.build) and served as a static site on Cloudflare Workers. It uses one font everywhere: the plain Times look of an unstyled web page.

## Run it

```sh
npm install
npm run dev        # http://localhost:4321, reloads when you save a file
```

`npm run dev` also shows drafts. The live site never does.

Before you push, run `npm run check`. It builds the site, type-checks it and does a dry-run deploy.

## Where things are

| You want to change | Edit |
|---|---|
| A post | `src/content/blog/<name>.md` |
| The About page | `src/pages/about.md` |
| A project | `src/content/projects/<name>.md` |
| Site name, tagline, nav links, sections, footer links | `src/consts.ts` |
| The homepage | `src/pages/index.astro` |
| How a post page looks | `src/layouts/Post.astro` |
| Colours, fonts, spacing | `src/styles/global.css` |
| Night theme colours | `:root[data-theme="dark"]` near the top of `src/styles/global.css` |
| Images | `public/images/` (originals go in `photos/`) |

Every file in `src/pages/` is a URL: `about.md` is `/about/`, and `projects.astro` is `/projects/`.

## Write a post

1. Create `src/content/blog/my-post.md`. The file name becomes the URL, `/posts/my-post/`.
2. Start it with this frontmatter block, then write Markdown below it:

   ```md
   ---
   title: "My post"
   description: "One line, shown in lists and in link previews."
   pubDate: "2026-12-06"
   section: dev          # life, tech or finds (from SECTIONS in src/consts.ts)
   draft: true           # visible in npm run dev only; delete this line to publish
   ---

   Your text. **Bold**, *italic*, [links](https://example.com), `code`, lists, ## headings.
   ```

3. Optional fields:
   - `featured: true` pins the post on the homepage.
   - `heroImage: "/images/foo.png"` with `heroAlt: "what it shows"` puts an image above the post.
   - `updatedDate: "2026-12-20"` shows an "updated" date.

If a field is missing or misspelled, `npm run dev` shows an error naming the field. The rules live in `src/content.config.ts`.

To make a draft sound like you, run `/humanizer` in Claude Code from this repo and give it the post. It is a fork of [blader/humanizer](https://github.com/blader/humanizer) that writes in your voice, learned from the About page and "Why I'm starting to write again". Change how you sound in `.claude/skills/humanizer/SKILL.md`, section "Clément's voice".

## Add a photo

Put a JPG in `public/images/` and use it in a post: `![The tram up to Alfama](/images/lisbon.jpg)`.
Posts are 600 px wide, so a photo 1200 px wide stays sharp on retina screens.

For an 8-bit Mac look instead, let the script make the image:

```sh
npm run retro -- photos/lisbon.jpg        # -> public/images/lisbon-8bit.png, 300 px wide (fills a post at 2x)
npm run retro -- photos/me.jpg 200        # pick another width; it is drawn at twice that
```

Then use `/images/lisbon-8bit.png`. Images with `-8bit` in their name are drawn with square pixels.

Keep the originals in `photos/`. That folder is not published, so you can make the images again at another size later.

## Add a section, a nav link or a page

- **Section:** add `photos: "Photos"` to `SECTIONS` in `src/consts.ts`. You get the filter, the `/writings/photos/` page and a new allowed value for `section:`.
- **Nav link:** add `{ label: "Now", href: "/now/" }` to `NAV` in the same file.
- **Page:** create `src/pages/now.md` with this frontmatter:

  ```md
  ---
  layout: ../layouts/Page.astro
  title: Now
  ---
  ```

  For a page with logic (lists, loops), copy `src/pages/projects.astro` and change it.

## How the code fits together

- `src/layouts/Base.astro` wraps every page in `<head>`, the nav and the footer.
- `src/lib/posts.ts` has `getPosts()`: every post, newest first, with drafts left out of the live site. Use it instead of `getCollection("blog")`.
- `src/pages/writings/[...section].astro` is one file that makes `/writings/` and every `/writings/<section>/` page.
- `src/pages/posts/[...slug].astro` makes one page per post.
- `src/layouts/Post.astro` puts the `← Writings` link to `/writings/` above the post title so readers can return to the index. The article ends after the post body. `src/styles/global.css` gives the link an 8 px gap below it.
- Font: Tinos for everything (`--font` in `global.css`, files in `public/fonts/`). It is a free copy of Times New Roman. The site ships it so every visitor sees the same letters; the bare `serif` keyword would be a different font on each system.

## Ship it

Push a branch, open a PR, merge it. Cloudflare Workers Builds deploys every push to `main`.
