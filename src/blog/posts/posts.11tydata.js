// Every post uses the article layout and lives at /blog/<slug>/.
// Posts marked `draft: true` are skipped entirely (see eleventy.config.js).
export default {
  layout: "post.njk",
  permalink: "/blog/{{ page.fileSlug }}/",
};
