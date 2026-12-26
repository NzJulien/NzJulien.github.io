// Two small jobs, no libraries. Without JavaScript the site shows everything, just without motion or Copy buttons.

// 1. Reveal sections as they scroll into view (fires once per element).
(() => {
  const els = document.querySelectorAll(".reveal, .section-head, .book3d");
  const show = (el) => el.classList.add("in-view");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach(show);
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
  els.forEach((el) => io.observe(el));
})();

// 2. Copy buttons on code blocks in articles.
document.querySelectorAll(".prose pre").forEach((pre) => {
  if (!navigator.clipboard) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy";
  button.textContent = "Copy";
  button.setAttribute("aria-label", "Copy code to clipboard");
  button.addEventListener("click", async () => {
    const code = pre.querySelector("code") || pre;
    try {
      await navigator.clipboard.writeText(code.innerText.replace(/\n$/, ""));
      button.textContent = "Copied";
      button.dataset.state = "done";
    } catch {
      button.textContent = "Press Ctrl+C";
    }
    setTimeout(() => { button.textContent = "Copy"; delete button.dataset.state; }, 2000);
  });
  // Wrap the block so the button stays put when long lines scroll sideways.
  const frame = document.createElement("div");
  frame.className = "code-frame";
  pre.replaceWith(frame);
  frame.append(pre, button);
});
