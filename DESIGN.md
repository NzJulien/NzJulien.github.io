# DESIGN.md

> An editorial personal site: typography and spacing do the work, and every element has a reason to be there.

Design rules for the site of Nzoko Julien (writing, a free book, projects, about).
The code in `src/assets/css/style.css` follows this file. Change this file first, then the code.

## 1. Visual Theme & Atmosphere

**Style**: Editorial minimal, with a notebook signature
**Keywords**: printed, calm, precise, readable, personal, crafted
**Tone**: a technical writer's well-kept publication, NOT a startup landing page, NOT a template portfolio
**Feel**: a good printed journal opened on graph paper, with the author's own book on the desk.

**Interaction tier**: L2, kept deliberate. Every effect is tied to something real on the page (the notebook, the book, the section rules), and all of it stops for readers who turn on "reduce motion".
**Dependencies**: none. `site.js` (about 1.7 KB) reveals sections on scroll and adds Copy buttons to code.
Syntax highlighting happens at build time (Prism via `@11ty/eleventy-plugin-syntaxhighlight`).

## 2. Color Palette & Roles

```css
:root {
  --bg: #F7F6F0;          /* warm cream page */
  --bg-alt: #EFEDE3;      /* the book band, code blocks */
  --rule: #DAD6C8;        /* hairlines between rows */
  --rule-strong: #202820; /* the rule above each section heading */
  --text: #202820;        /* charcoal: headings and body (14.0:1) */
  --text-soft: #3B433B;   /* long-form body (9.5:1) */
  --muted: #5B625A;       /* dates, captions, labels (5.8:1) */
  --primary: #174C3A;     /* forest green: links and the one button style (9.1:1) */
  --primary-dark: #0E3527;
  --primary-tint: #E3EBE4;/* text selection */
  --on-primary: #F7F6F0;
  --accent: #C58B42;      /* muted amber: thin rules and markers only (2.7:1, never text) */
  --accent-text: #85561A; /* amber for small text and the current-page underline (5.8:1) */
  --shadow-rgb: 32, 40, 32;
}
```

**Color rules**
- Colours appear only in `:root`; everything else uses `var(--…)`.
- Green means "you can click this". Amber marks position (current page, list numbers, a quote's edge) and is never body text.
- Charcoal for text, never pure black. Cream for the page, never pure white.
- Code uses its own small palette (comment, keyword, string, number, function), all above 4.5:1 on `--bg-alt`.

## 3. Typography Rules

Self-hosted Latin subsets in `src/assets/fonts/` (SIL Open Font License). No requests to Google.

```css
/* Equivalent Google Fonts URL, for reference only: */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=JetBrains+Mono&family=Lora:ital,wght@0,400..700;1,400..700&display=swap');
--serif: "Lora", Georgia, serif;
--sans:  "Inter", system-ui, sans-serif;
--mono:  "JetBrains Mono", ui-monospace, monospace;
```

| Role | Font | Size | Weight | Line height |
|------|------|------|--------|-------------|
| Home introduction (h1) | Lora | clamp(1.85rem, 3.6vw, 2.6rem) | 500 | 1.22 |
| Page / article title (h1) | Lora | clamp(2rem, 4.2vw, 2.75rem) | 600 | 1.15 |
| Section heading (h2) | Lora | clamp(1.4rem, 2.4vw, 1.65rem) | 600 | 1.25 |
| List title (h3) | Lora | 1.2–1.35rem | 600 | 1.35 |
| Body, navigation | Inter | 1.0625rem | 400 / 500 nav | 1.65 |
| Article body | Inter | 1.125rem (1.0625rem on phones) | 400 | 1.75 |
| Labels: dates, stacks, kinds | JetBrains Mono | 0.76–0.8rem | 400 | 1.4 |
| Code | JetBrains Mono | 0.88rem | 400 | 1.6 |

**Rules**
- Lora for headings and quotations only. Inter for everything a reader reads or clicks. JetBrains Mono for code and short factual labels, never for sentences.
- Article measure is 42rem (about 70 characters).
- No gradient text, no text shadows, no all-caps headings.

## 4. Component Stylings

**Section heading**: a 1px charcoal rule, then the h2, with an optional "All writing →" link on the right.
```css
.section-head { display: flex; justify-content: space-between; align-items: baseline;
  border-top: 1px solid var(--rule-strong); padding-top: .9rem; margin-bottom: 1.5rem; }
```

**Button**: one style, used only for downloading the book.
```css
.button { min-height: 46px; padding: .7rem 1.25rem; border-radius: 4px; background: var(--primary);
  color: var(--on-primary); font-weight: 600; text-decoration: none; }
.button:hover { background: var(--primary-dark); }
.button:active { transform: translateY(1px); }
.button:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
```

**Links**: green and underlined in running text. Headings that are links are charcoal and underline on hover. "More" links (`.more`) are bold, unadorned, end in an arrow and have a 44px tap area.

**Navigation**: four text links. The current page gets a 2px `--accent-text` underline and `aria-current="page"`.

**Article list row**: date in mono on the left, title (Lora), one-line description, and topic · reading time in mono. Rows are separated by hairlines, not boxed.

**Fact lists** (`<dl>`): mono label above or beside a plain value. Used for "At the moment", project details, book facts and "In brief".

**Code block**: cream-grey panel, 1px rule border, 4px radius, Copy button top right (it says "Copied" for two seconds).

**Not used**: cards with shadows, pills/badges, icons, gradients, glass effects.

## 5. Layout Principles

- Container: 1120px (`.wrap`), 1.25rem side margins.
- Reading measure: 42rem (`--measure`).
- Section spacing: `clamp(3rem, 7vw, 5.5rem)`. Gaps: `clamp(1.25rem, 3vw, 2.5rem)`.
- Asymmetric two-column grids (7:4, 6:5, 3:8) instead of equal three-column grids.
- Homepage order: hero on graph paper (headline + 3D book) → "At the moment" strip → 01 Latest writing → 02 Selected projects → 03 the book on the green band, with its chapter list → 04 About → footer.
- Section numbers (01–04, mono, amber) appear on the homepage only.

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| Flat | hairline rules | everything by default |
| Paper | 28px graph-paper grid, fading out downward | the homepage hero only |
| Tinted | `--bg-alt` | code blocks |
| Colour block | full-width `--primary` band, cream text | the book on the homepage (the one dark section) |
| Object | 3D book: cover, spine and page edges, with a cast shadow | the book in the hero; flat cover with soft shadow on the Book page |

## 7. Animation & Interaction

**Philosophy**: motion should feel like a page being written, never like a slideshow. Only `transform`, `opacity`, `clip-path` and SVG strokes animate.

| Category | Effect | Where |
|----------|--------|-------|
| Hero H1 | unmasks upward on load (clip-path) | homepage headline; page and article titles |
| Section H2 | the charcoal rule draws left to right, then the heading rises in | every `.section-head` |
| Body / label | a hand-drawn amber underline draws itself under "Python and AI"; the lede and links rise in after the title | homepage hero |
| Element | article titles gain a sliding amber arrow on hover; the ECO-Hero screenshot zooms 3.5% in its frame | lists, featured project |
| Component | the 3D book settles into place, then turns toward the reader on hover or focus | homepage hero |
| Background | graph-paper grid | homepage hero |

- Scroll reveals use one IntersectionObserver and fire once. Content is hidden only when the `js` class is present, so readers without JavaScript see everything.
- Focus: 2px green outline with a 3px offset everywhere (cream on the green band); "Skip to content" comes first.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
  /* and every hidden-until-revealed element is forced visible, the underline fully drawn */
}
```

## 8. Do's and Don'ts

### Do
- Say concrete things: what a project does, what it's built with, where it stands.
- Keep every claim to what's true; leave a gap rather than inventing a number, user or result.
- Give every image a reason: the book cover and real screenshots only.
- Keep tap targets at least 44px tall.
- Check every page at 320px, 768px and 1440px before publishing.

### Don't
- ❌ Add gradients, glows, blobs, glass, or gradient text. The graph paper is the only background texture.
- ❌ Add cards with shadows or pill badges to make a section look "designed".
- ❌ Add icons or emoji as decoration.
- ❌ Add motion that isn't in the table in section 7, or anything that moves while someone is reading an article.
- ❌ Use stock photos or placeholder images.
- ❌ Add statistics, testimonials, logos or achievements that can't be checked.
- ❌ Repeat the same introduction on several pages.
- ❌ Use amber for body text or for anything smaller than a 2px rule without `--accent-text`.
- ❌ Load fonts or scripts from third-party servers.
- ❌ Hard-code a colour outside `:root`.

## 9. Responsive Behavior

| Name | Width | Changes |
|------|-------|---------|
| Desktop | > 900px | Two-column introduction, featured project beside its screenshot, About heading beside its text |
| Tablet | 641–900px | Single column; project facts move under the description |
| Phone | ≤ 640px | Nav becomes a full-width row under the name; article dates sit above titles; code blocks run edge to edge and scroll sideways; the book cover sits above its text |

Tested with no horizontal overflow at 320, 375, 768, 1024 and 1440px on every page, and with reduced motion on.
