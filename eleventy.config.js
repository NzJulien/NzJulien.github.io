import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import fs from "node:fs";

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/static/.nojekyll": ".nojekyll" });

  // A post with `draft: true` is not built at all, so it can't be reached by URL before it's ready.
  eleventyConfig.addPreprocessor("drafts", "md", (data) => (data.draft ? false : undefined));

  // All published posts, newest first.
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blog/posts/*.md")
      .filter((p) => !p.data.draft)
      .sort((a, b) => b.date - a.date)
  );

  // Topics for the knowledge archive, in the order set in src/_data/topics.json
  eleventyConfig.addFilter("inTopic", (posts, slug) =>
    (posts || []).filter((p) => p.data.topic === slug));

  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));

  // Related posts: same topic first, then the most recent others. Never the post itself.
  eleventyConfig.addFilter("related", (posts, url, topic, n = 3) => {
    const others = (posts || []).filter((p) => p.url !== url);
    const same = others.filter((p) => p.data.topic === topic);
    const rest = others.filter((p) => p.data.topic !== topic);
    return [...same, ...rest].slice(0, n);
  });
  eleventyConfig.addFilter("topicName", (slug, topics) => ((topics || []).find((t) => t.slug === slug) || {}).name || "");
  eleventyConfig.addFilter("shortDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }));
  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("readingTime", (content) => {
    const words = String(content || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200)) + " min read";
  });
  eleventyConfig.addFilter("fileSizeMB", (p) => {
    try { return (fs.statSync("src" + p).size / 1048576).toFixed(1) + " MB"; } catch { return ""; }
  });

  // Code blocks are highlighted at build time (Prism), so readers download no highlighting script.
  eleventyConfig.addPlugin(syntaxHighlight);

  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 20 },
    metadata: {
      language: "en",
      title: "Nzoko Julien: writing",
      subtitle: "Notes on Python, AI and building software, from a computer science student in Buea, Cameroon.",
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
