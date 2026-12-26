# DESIGN.md: Worked Example

## 1. Identity

**What it is**: an independent technology publication and learning resource. It exists for readers, not for its author.
**Promise**: a reader arrives with a question and leaves with an answer, a skill or a working solution.
**Tone**: a well-edited technical magazine crossed with a careful lab manual. Calm, precise, specific.
**Not**: a portfolio, a personal brand, a startup landing page.

The author appears once, as an editorial credit in the footer ("Written and edited by"). No biography, projects, statistics or testimonials anywhere.

## 2. Colour

| Token | Value | Role |
|---|---|---|
| `--ink` | #18324B | Headings, buttons, section rules, the resources band |
| `--bg` | #F7F6F0 | Warm paper page |
| `--text` | #252D35 | Charcoal body text |
| `--accent` | #3978C5 | Rules, list markers, focus rings, progress bar. 4.2:1 on paper, so **never small text** |
| `--link` | #2C62A6 | The accent darkened for links and small text (5.7:1) |
| `--light` | #DCE6EF | Tints: the guide brief, guide labels, quiz labels, queued nodes |
| `--right`, `--wrong`, `--warn` | green, red, amber | Quiz feedback, expected results, common mistakes. Always with a tint and a symbol, never colour alone |

Every text pair is at least 4.5:1. All colours are variables in `:root`; no hex values elsewhere in CSS.

## 3. Type

- **Lora** (serif): page titles, section titles, article titles in lists. Sizes stay moderate: the homepage title is the largest, at about 3rem.
- **Inter**: interface, body and small headings (`h3`).
- **JetBrains Mono**: code, and the small uppercase content labels (ARTICLE, GUIDE, EXERCISE).
- Reading text is 18px with 1.75 line height, at most 44rem wide.

## 4. Components

- **Entry item**: type label, topic links, serif title, description, then date, reading time or duration, and level.
- **Callouts**: `expected` (green), `mistake` and `warning` (amber, tinted), `note` and `tip` (blue). Left rule plus an uppercase label.
- **Guide brief**: light-blue box with You will / Time / Level / Tested with, and a checklist of prerequisites.
- **Step**: a dark "STEP n" tag beside a serif title; steps are separated by hairlines.
- **Code frame**: language label (Terminal, PowerShell, Python, Output, File), Copy button. Output uses a dashed border on a lighter ground, so it never looks like something to type.
- **Quiz and exercise**: ink-bordered panels. Quiz answers are buttons with ✓/✗ feedback, and an explanation that opens. Solutions are hidden in `<details>`.
- **Troubleshooting**: one `<details>` per symptom, titled with the error the reader actually sees.
- **Filters**: chips for topics that have content, plus a text filter. Hidden without JavaScript.

## 5. Layout

- Container 1180px. Articles and guides use a reading column plus a sticky "On this page" list on the right; below 960px the list moves above the text.
- Homepage: intro with search and a short explanation of articles, guides and resources → latest articles beside topics → featured guides → recently updated (only when something has been updated) → resources band.
- Sections start with a 2px ink rule. No card grids; lists are separated by hairlines.
- Empty states say so plainly ("Nothing yet"). Nothing is padded to look full.

## 6. Depth

Flat by default. Two exceptions: the book, shown as a 3D object on the homepage band and with a soft shadow on its own page; and diagrams, which sit in a thin frame.

## 7. Motion

Motion is functional only:
- the reading progress bar;
- the "On this page" list marking the current section;
- the book turning slightly on hover;
- the interactive demos, which move only when the reader presses a button.

No entrance animations or scroll reveals. `prefers-reduced-motion` turns off all transitions.

## 8. Rules

- ✅ Every command and output is run before publishing, and the real output is pasted in.
- ✅ Every guide says what you need, what you should see after each step, and what to do when it fails.
- ✅ Give diagrams alt text that describes their content, plus a caption that says what to notice.
- ✅ Show dates. Show the update date when a piece is corrected.
- ❌ No invented authors, reader numbers, testimonials, publication history or popularity ("Popular topics" would need real data).
- ❌ No gradients, glows, blobs, glassmorphism or decorative icons.
- ❌ No newsletter prompts or sign-up walls.
- ❌ No portfolio, project or about sections.
- ❌ No accent-blue small text; use `--link`.
- ❌ No animation that plays without the reader asking for it.

## 9. Responsive

- ≤1080px: the header search moves to its own full-width row.
- ≤960px: single column; the contents list sits above the article.
- ≤640px: the menu spans the width, code blocks and teaching panels run edge to edge, the last breadcrumb is hidden (the title is right below).
- Touch targets are at least 44px. Tested with no horizontal overflow at 320, 375, 768, 1024 and 1440px on every page.
