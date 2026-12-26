# Personal site: blog, free book, projects

Static site built with [Eleventy](https://www.11ty.dev/). No database, no newsletter,
no third-party requests. It's light on mobile data and free to host on GitHub Pages.

## Design

The look is written down in [`DESIGN.md`](DESIGN.md): editorial and minimal, forest green on warm cream,
Lora for headings, Inter for text, JetBrains Mono for code and small labels. Change `DESIGN.md` first,
then `src/assets/css/style.css` to match.

- Colours live only in `:root` at the top of `style.css`; use `var(--name)` everywhere else.
- Fonts are self-hosted Latin subsets in `src/assets/fonts/` (SIL Open Font License).
- Code blocks are highlighted when the site is built, so readers download no highlighting script.
  Write the language after the opening fence: ```` ```python ````.
- The only script, `src/assets/js/site.js` (under 2 KB), reveals sections as you scroll and adds Copy buttons to code.
  Add `class="reveal"` to a block to have it rise in. Turning on "reduce motion" switches all motion off.
- The book's chapter list lives in `src/_data/chapters.json`; the homepage and the Book page both read it.
- Projects are listed once, in `src/_data/projects.json`; the homepage and the Projects page both read it.
- Article pages show related articles automatically (same topic first, then the most recent).
- The site also builds `sitemap.xml`, `robots.txt`, a 404 page and the RSS feed at `feed.xml`.

## Run it on your computer

```bash
npm install        # once
npm start          # preview at http://localhost:8080, reloads as you edit
npm run build      # writes the finished site to _site/
```

## Write a new post

Add a Markdown file to `src/blog/posts/`, named `YYYY-MM-DD-short-title.md`:

```markdown
---
title: How Python classes finally clicked for me
description: One sentence that says what the reader will learn.
date: 2027-01-20
topic: python
---

Your text here. Use ## for section headings, and fenced code blocks for code.
```

- `topic` must be one of: `python`, `ai-ml`, `building`, `game-dev`, `student-life`
  (edit `src/_data/topics.json` to add or rename topics).
- Add `draft: true` to keep a post off the site while you work on it (it isn't built at all).
- Images go in `src/assets/img/` and are used as `![description](/assets/img/name.jpg)`.

The two posts dated 2026-12-26 are **starter drafts written by Claude** from what you said.
Rewrite them in your own voice before you publish.

## Settings (`src/_data/site.json`)

| Field | What it does |
| --- | --- |
| `book.pdf` | The free PDF in `src/assets/files/` |
| `book.contributeUrl` | Link for voluntary contributions (e.g. a Gumroad/Payhip "$0+" page). Empty = hidden |
| `book.contributeNote` | Optional small note under the contribute button (e.g. Mobile Money details) |
| `goatcounter` | Your GoatCounter code for private, cookie-free visitor counts. Empty = no analytics |

## Publish on GitHub Pages

1. Create a public repository named **`NzJulien.github.io`** and push this folder to its `main` branch.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Each push to `main` rebuilds the site at https://nzjulien.github.io.
