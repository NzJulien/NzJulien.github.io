// Small enhancements, no libraries. Without JavaScript every page still works:
// lists show everything, quiz answers open on click, and search points to the topic pages.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // ---------- Copy buttons on code blocks, with a label for the language ----------
  const langNames = { bash: "Terminal", powershell: "PowerShell", python: "Python", text: "Output", gitignore: "File: .gitignore", txt: "File" };
  $$(".prose pre").forEach((pre) => {
    const lang = (pre.className.match(/language-(\w+)/) || [])[1];
    const frame = document.createElement("div");
    frame.className = "code-frame";
    if (lang) frame.dataset.lang = langNames[lang] || lang;
    pre.replaceWith(frame);
    frame.append(pre);
    if (!navigator.clipboard) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy " + (langNames[lang] || "code").toLowerCase() + " to clipboard");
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
    frame.append(button);
  });

  // ---------- "On this page" contents, built from the h2 headings ----------
  const toc = $(".toc");
  const heads = $$(".entry .prose h2[id]");
  if (toc && heads.length >= 3) {
    const title = document.createElement("p");
    title.className = "toc-title";
    title.textContent = "On this page";
    const list = document.createElement("ol");
    heads.forEach((h) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + h.id;
      const num = h.querySelector(".step-num");
      if (num) {
        const n = document.createElement("span");
        n.className = "toc-num";
        n.textContent = num.textContent.replace(/\D/g, "");
        a.append(n, " ");
        a.append(h.textContent.replace(/^Step \d+:?\s*/, "").trim());
      } else {
        a.textContent = h.textContent.trim();
      }
      li.append(a);
      list.append(li);
    });
    toc.append(title, list);
    toc.hidden = false;

    // Mark the section being read.
    if ("IntersectionObserver" in window) {
      const links = new Map(heads.map((h, i) => [h, list.children[i].firstChild]));
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          list.querySelectorAll("[aria-current]").forEach((el) => el.removeAttribute("aria-current"));
          links.get(e.target).setAttribute("aria-current", "location");
        });
      }, { rootMargin: "0px 0px -70% 0px" });
      heads.forEach((h) => io.observe(h));
    }
  }

  // ---------- Reading progress ----------
  const bar = $(".progress span");
  const body = $(".entry .prose");
  if (bar && body) {
    let ticking = false;
    const update = () => {
      const r = body.getBoundingClientRect();
      const total = r.height - innerHeight * 0.6;
      const done = Math.min(1, Math.max(0, -r.top / Math.max(total, 1)));
      bar.style.transform = `scaleX(${done})`;
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // ---------- Quizzes ----------
  $$(".quiz").forEach((quiz) => {
    const feedback = $(".quiz-feedback", quiz);
    const answer = $(".quiz-answer", quiz);
    const choices = $$(".choice", quiz);
    choices.forEach((btn) => {
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => {
        const right = btn.hasAttribute("data-correct");
        choices.forEach((b) => { delete b.dataset.result; b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        btn.dataset.result = right ? "right" : "wrong";
        feedback.dataset.result = right ? "right" : "wrong";
        feedback.textContent = right ? "Correct. The explanation is below." : "Not quite. Try another answer, or open the explanation.";
        if (right && answer) answer.open = true;
      });
    });
  });

  // ---------- Filters on the Articles and Guides pages ----------
  const filterBar = $("[data-filter]");
  const filterList = $("[data-filter-list]");
  if (filterBar && filterList) {
    const items = $$(".entry-item", filterList);
    const input = $("[data-filter-text]", filterBar);
    const chips = $$(".chip", filterBar);
    const count = $(".filter-count", filterBar);
    const empty = $("[data-filter-empty]");
    let topic = new URLSearchParams(location.search).get("topic") || "";
    if (!chips.some((c) => c.dataset.topic === topic)) topic = "";
    const apply = () => {
      const words = norm(input.value).split(/\s+/).filter(Boolean);
      let shown = 0;
      items.forEach((li) => {
        const text = norm(li.textContent);
        const ok = (!topic || li.dataset.topics.split(" ").includes(topic)) && words.every((w) => text.includes(w));
        li.hidden = !ok;
        if (ok) shown++;
      });
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.topic === topic)));
      count.textContent = shown === items.length
        ? `${shown} ${shown === 1 ? "item" : "items"}`
        : `Showing ${shown} of ${items.length}`;
      if (empty) empty.hidden = shown !== 0;
    };
    chips.forEach((c) => c.addEventListener("click", () => {
      topic = c.dataset.topic;
      const url = new URL(location.href);
      if (topic) url.searchParams.set("topic", topic); else url.searchParams.delete("topic");
      history.replaceState(null, "", url);
      apply();
    }));
    input.addEventListener("input", apply);
    filterBar.hidden = false;
    apply();
  }

  // ---------- Search page ----------
  const results = $("[data-search-results]");
  if (results) {
    const input = $("[data-search-input]");
    const status = $("[data-search-status]");
    const help = $("[data-search-help]");
    input.value = new URLSearchParams(location.search).get("q") || "";
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    let index = null;

    const run = () => {
      const query = input.value.trim();
      const words = norm(query).split(/\s+/).filter(Boolean);
      results.innerHTML = "";
      if (!words.length) { status.textContent = ""; help.hidden = false; return; }
      help.hidden = true;
      const found = index.map((d) => {
        const title = norm(d.title), desc = norm(d.description), topics = norm(d.topics.join(" ")), text = norm(d.text);
        let score = 0;
        for (const w of words) {
          const s = (title.includes(w) ? 10 : 0) + (desc.includes(w) ? 4 : 0) + (topics.includes(w) ? 3 : 0) + (text.includes(w) ? 1 : 0);
          if (!s) return null;
          score += s;
        }
        return { d, score };
      }).filter(Boolean).sort((a, b) => b.score - a.score);
      status.textContent = found.length
        ? `${found.length} ${found.length === 1 ? "result" : "results"} for “${query}”`
        : `Nothing matches “${query}”. Try fewer or different words, or browse by topic.`;
      results.innerHTML = found.map(({ d }) => `
        <li class="entry-item">
          <p class="kicker"><span class="type type-${esc(d.type.toLowerCase())}">${esc(d.type)}</span>${d.topics.map((t) => `<span>${esc(t)}</span>`).join("")}</p>
          <h3><a href="${esc(d.url)}">${esc(d.title)}</a></h3>
          <p class="entry-desc">${esc(d.description || "")}</p>
          <p class="meta">${esc(d.date)}</p>
        </li>`).join("");
    };

    fetch(results.dataset.index)
      .then((r) => r.json())
      .then((data) => { index = data; run(); })
      .catch(() => { status.textContent = "Search couldn't load. Browse by topic instead."; });

    $("[data-search-form]").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!index) return;
      const url = new URL(location.href);
      url.searchParams.set("q", input.value.trim());
      history.replaceState(null, "", url);
      run();
    });
    input.addEventListener("input", () => { if (index) run(); });
  }
})();
