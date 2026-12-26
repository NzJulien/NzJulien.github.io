import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { IdAttributePlugin } from "@11ty/eleventy";
import container from "markdown-it-container";
import fs from "node:fs";

const byDate = (a, b) => b.date - a.date;
const lastTouched = (item) => new Date(item.data.updated || item.date);
const plainText = (html) => String(html || "")
  .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&[a-z#0-9]+;/gi, " ")
  .replace(/\s+/g, " ")
  .trim();

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/static/.nojekyll": ".nojekyll" });

  // `draft: true` keeps a file out of the build entirely, so it can't be reached by URL.
  eleventyConfig.addPreprocessor("drafts", "md", (data) => (data.draft ? false : undefined));

  // ---------- Collections ----------
  const published = (api, glob) => api.getFilteredByGlob(glob).filter((p) => !p.data.draft).sort(byDate);
  eleventyConfig.addCollection("articles", (api) => published(api, "src/articles/*.md"));
  eleventyConfig.addCollection("guides", (api) => published(api, "src/guides/*.md"));
  eleventyConfig.addCollection("content", (api) => published(api, "src/{articles,guides}/*.md"));
  // Everything that has been revised since it was published, most recently revised first.
  eleventyConfig.addCollection("updated", (api) =>
    published(api, "src/{articles,guides}/*.md")
      .filter((p) => p.data.updated)
      .sort((a, b) => lastTouched(b) - lastTouched(a)));

  // ---------- Filters ----------
  eleventyConfig.addFilter("inTopic", (items, slug) => (items || []).filter((p) => (p.data.topics || []).includes(slug)));
  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("featured", (items) => (items || []).filter((p) => p.data.featured));
  eleventyConfig.addFilter("without", (items, urls) => (items || []).filter((p) => ![].concat(urls).includes(p.url)));
  eleventyConfig.addFilter("urls", (items) => (items || []).map((p) => p.url));
  eleventyConfig.addFilter("topic", (slug, topics) => (topics || []).find((t) => t.slug === slug) || { slug, name: slug });

  // Related content: items sharing the most topics come first, then the most recent. Never the page itself.
  eleventyConfig.addFilter("related", (items, url, topics = [], n = 3) => {
    const score = (p) => (p.data.topics || []).filter((t) => topics.includes(t)).length;
    return (items || [])
      .filter((p) => p.url !== url)
      .map((p) => [score(p), p])
      .sort((a, b) => b[0] - a[0] || b[1].date - a[1].date)
      .map(([, p]) => p)
      .slice(0, n);
  });

  eleventyConfig.addFilter("shortDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }));
  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("readingTime", (content) => {
    const words = plainText(content).split(" ").filter(Boolean).length;
    return Math.max(1, Math.round(words / 200)) + " min read";
  });
  eleventyConfig.addFilter("plainText", plainText);
  // Articles and guides that include an exercise or a quiz, for the Practice list on Resources.
  eleventyConfig.addFilter("withPractice", (items) => (items || []).filter((p) => /^:{3,}\s*(exercise|quiz)\b/m.test(p.rawInput || "")));
  eleventyConfig.addFilter("practiceKinds", (item) => {
    const raw = item.rawInput || "";
    const count = (kind) => (raw.match(new RegExp("^:{3,}\\s*" + kind + "\\b", "gm")) || []).length;
    const parts = [];
    const q = count("quiz"), e = count("exercise");
    if (q) parts.push(q + (q === 1 ? " quiz" : " quizzes"));
    if (e) parts.push(e + (e === 1 ? " exercise" : " exercises"));
    return parts.join(", ");
  });
  // Text for the search index: Markdown source without code fences, block markers or tags.
  eleventyConfig.addFilter("searchText", (raw) => plainText(String(raw || "")
    .replace(/^---[\s\S]*?---/, "")
    .replace(/^(`{3}|:{3,}).*$/gm, " ")
    .replace(/[#*_`>|\[\]()]/g, " ")).slice(0, 6000));
  eleventyConfig.addFilter("truncateWords", (s, n) => {
    const w = String(s || "").split(" ");
    return w.length > n ? w.slice(0, n).join(" ") : s;
  });
  eleventyConfig.addFilter("fileSizeMB", (p) => {
    try { return (fs.statSync("src" + p).size / 1048576).toFixed(1) + " MB"; } catch { return ""; }
  });

  // ---------- Markdown ----------
  // Headings get ids, so readers can link to a section and the contents list can point at it.
  eleventyConfig.addPlugin(IdAttributePlugin);
  // Code blocks are highlighted at build time (Prism), so readers download no highlighting script.
  eleventyConfig.addPlugin(syntaxHighlight);

  // Teaching blocks, written in Markdown as ::: name [title] ... :::
  //   note, tip, warning     a boxed aside
  //   expected               "Expected result": what the reader should see if a step worked
  //   mistake                "Common mistake"
  //   problem <symptom>      a troubleshooting entry that opens on click
  //   exercise <title>       a task for the reader; put a ::: solution block inside it
  //   solution               the answer, hidden until opened
  //   quiz <question>        a list of options where the right one starts with [x], then an explanation
  //   step <title>           a numbered step in a guide (use :::: so blocks can sit inside it)
  const labels = { note: "Note", tip: "Tip", warning: "Warning", expected: "Expected result", mistake: "Common mistake" };
  let mdLib;
  eleventyConfig.addFilter("renderInline", (s) => (mdLib ? mdLib.renderInline(String(s || "")) : s));
  eleventyConfig.amendLibrary("md", (md) => {
    mdLib = md;
    md.set({ typographer: true });
    const titleOf = (tokens, idx, name) => tokens[idx].info.trim().slice(name.length).trim();
    const inline = (s) => md.renderInline(s);

    for (const name of Object.keys(labels)) {
      md.use(container, name, {
        render: (tokens, idx) => {
          if (tokens[idx].nesting !== 1) return "</div></aside>\n";
          const title = titleOf(tokens, idx, name) || labels[name];
          return `<aside class="callout callout-${name}"><p class="callout-title">${inline(title)}</p><div class="callout-body">\n`;
        },
      });
    }
    md.use(container, "problem", {
      render: (tokens, idx) => tokens[idx].nesting === 1
        ? `<details class="problem"><summary>${inline(titleOf(tokens, idx, "problem"))}</summary><div class="problem-body">\n`
        : "</div></details>\n",
    });
    md.use(container, "exercise", {
      render: (tokens, idx) => tokens[idx].nesting === 1
        ? `<section class="exercise"><p class="exercise-label">Exercise</p><h3 class="exercise-title">${inline(titleOf(tokens, idx, "exercise"))}</h3>\n`
        : "</section>\n",
    });
    md.use(container, "solution", {
      render: (tokens, idx) => tokens[idx].nesting === 1
        ? `<details class="solution"><summary>Show a solution</summary><div class="solution-body">\n`
        : "</div></details>\n",
    });
    md.use(container, "quiz", {
      render: (tokens, idx) => tokens[idx].nesting === 1
        ? `<section class="quiz"><p class="quiz-label">Check your understanding</p><p class="quiz-question">${inline(titleOf(tokens, idx, "quiz"))}</p>\n`
        : "</section>\n",
    });
    md.use(container, "step", {
      render: (tokens, idx) => tokens[idx].nesting === 1
        ? `<section class="step"><h2><span class="step-num">Step ${tokens.slice(0, idx + 1).filter((t) => t.type === "container_step_open").length}<span class="visually-hidden">:</span></span> ${inline(titleOf(tokens, idx, "step"))}</h2>\n`
        : "</section>\n",
    });
  });

  // Quizzes: turn "[x] answer" / "[ ] answer" list items into choices, and the explanation into a reveal.
  // Without JavaScript the explanation still opens on click, so nobody is locked out of the answer.
  eleventyConfig.addTransform("quizzes", function (html) {
    if (!(this.page.outputPath || "").endsWith(".html") || !html.includes('class="quiz"')) return html;
    return html.replace(/<section class="quiz">([\s\S]*?)<\/section>/g, (block, inner) => {
      let n = 0;
      inner = inner.replace(/<ul>([\s\S]*?)<\/ul>/, (_, items) => {
        const choices = items.replace(/<li>\s*\[( |x)\]\s*([\s\S]*?)<\/li>/g, (__, mark, text) =>
          `<li><button type="button" class="choice"${mark === "x" ? " data-correct" : ""} data-n="${++n}">${text}</button></li>`);
        return `<ul class="choices">${choices}</ul><p class="quiz-feedback" role="status" aria-live="polite"></p>`;
      });
      inner = inner.replace(/<blockquote>([\s\S]*?)<\/blockquote>/, (_, explain) =>
        `<details class="quiz-answer"><summary>Show the answer</summary>${explain}</details>`);
      return `<section class="quiz">${inner}</section>`;
    });
  });

  // ---------- Feed ----------
  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "content", limit: 30 },
    metadata: {
      language: "en",
      title: "Worked Example",
      subtitle: "Articles and step-by-step guides on programming, AI and computer science, with examples you can run.",
      base: "https://nzjulien.github.io/",
      author: { name: "Nzoko Julien" },
    },
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}
