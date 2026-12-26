# Worked Example

An independent technology publication: articles and step-by-step guides on programming,
AI and computer science, with examples you can run. Live at https://nzjulien.github.io.

Built with [Eleventy](https://www.11ty.dev/). No database, no accounts, no newsletter,
no third-party requests. Every page works without JavaScript.

## Run it on your computer

```bash
npm install        # once
npm start          # preview at http://localhost:8080, reloads as you edit
npm run build      # writes the finished site to _site/
```

Pushing to `main` publishes the site (see `.github/workflows/deploy.yml`).

## What goes where

| Kind | Folder | Address | Use it for |
| --- | --- | --- | --- |
| Article | `src/articles/` | `/articles/<file-name>/` | Explaining how something works |
| Guide | `src/guides/` | `/guides/<file-name>/` | Getting one task done, step by step |
| Resource | `src/_data/resources.json` | its own page under `src/resources/` | Books and downloads |
| Topic | `src/_data/topicIndex.json` | `/topics/<slug>/` | Subjects that articles and guides are filed under |

Topic pages, the Articles and Guides lists, search, the RSS feed (`/feed.xml`), the sitemap,
related reading and the Practice list on Resources all update automatically.

## Write an article

Create `src/articles/short-name.md`. The file name becomes the address.

```markdown
---
title: How hash tables work
description: One or two sentences that say what the reader will understand by the end.
date: 2027-01-20
topics: [computer-science, python]
level: Beginner
---

Text here. ## for sections (they become the "On this page" list), ```python for code.
```

- `topics` uses the slugs in `src/_data/topicIndex.json`. The first one matters most for related reading.
- When you correct or expand a published piece, add `updated: 2027-02-03`. It shows on the page
  and in "Recently updated" on the homepage.
- `draft: true` keeps a file out of the build entirely.
- Diagrams and images go in `src/assets/img/`. Use a figure with alt text that describes what the image shows:

  ```html
  <figure class="figure">
  <img src="/assets/img/diagrams/name.svg" alt="What the diagram shows" width="640" height="300">
  <figcaption>One sentence that says what to notice.</figcaption>
  </figure>
  ```

## Write a guide

Create `src/guides/short-name.md`. Guides have extra front matter, shown in the "Before you start" box:

```markdown
---
title: Install PostgreSQL on Ubuntu
description: ...
date: 2027-01-20
topics: [databases, developer-tools]
level: Beginner
duration: 20 minutes
featured: true              # show it on the homepage
testedWith: PostgreSQL 16 on Ubuntu 24.04
outcome: What the reader will have done by the end.
prerequisites:
  - A computer running Ubuntu 22.04 or newer.
  - A user account that can run `sudo`.
---
```

Then write each step as a numbered block. Steps are numbered for you:

```markdown
:::: step Install the server
```bash
sudo apt install postgresql
```

::: expected
What the reader should see if it worked.
:::
::::
```

End a guide with `## Troubleshooting`, `## Common mistakes` and `## Next steps`.

**Run every command before you publish it, and paste the real output.** The homepage promises this.

## Teaching blocks (articles and guides)

| Block | What it makes |
| --- | --- |
| `::: note`, `::: tip`, `::: warning` | A boxed aside. Add a title after the name to replace the default label |
| `::: expected` | "Expected result", with a green check |
| `::: mistake Title` | "Common mistake" |
| `::: problem The error message` | A troubleshooting entry that opens on click |
| `::: quiz The question?` | A list of options, the right one starting with `[x]`, wrong ones with `[ ]`, then a `>` line with the explanation |
| `::::: exercise Title` | A task for the reader. Put a `::: solution` block inside it |
| `:::: step Title` | A numbered guide step |

A block that contains other blocks needs more colons than the blocks inside it (`::::` around `:::`).
Code fences labelled `bash` show as "Terminal", `powershell` as "PowerShell", `text` as "Output" and `txt` as "File".

Interactive demos are small scripts in `src/assets/js/`, loaded only where needed with
`scripts: [name.js]` in front matter. See `bfs-demo.js` for an example.

## Design

The rules are in [`DESIGN.md`](DESIGN.md). Colours live only in `:root` at the top of
`src/assets/css/style.css`; fonts are self-hosted in `src/assets/fonts/` (SIL Open Font License).

## Settings (`src/_data/site.json`)

| Field | What it does |
| --- | --- |
| `name`, `tagline` | Publication name and one-line description, used across the site and feed |
| `editor`, `email` | The footer credit and the address for corrections |
| `book` | The free book's title, PDF and page count |
| `goatcounter` | Your GoatCounter code for private, cookie-free visitor counts. Empty = no analytics |

`src/_data/redirects.json` keeps old addresses working after a page moves.

## Not published

`src/articles/2026-12-26-*.md` are the two personal posts from the old site, kept with `draft: true`.
They don't fit a reader-focused publication as written.
