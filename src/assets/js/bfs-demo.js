// Step-through breadth-first search for the article's example graph.
// Loaded only on that article. Replaces the fallback text inside .bfs-demo.
(() => {
  const root = document.querySelector(".bfs-demo");
  if (!root) return;

  const graph = { A: ["B", "C"], B: ["A", "D", "E"], C: ["A", "F"], D: ["B"], E: ["B", "F"], F: ["C", "E", "G"], G: ["F"] };
  // Same positions as the static diagram, so the two read as one picture.
  const pos = { A: [340, 40], B: [240, 120], C: [460, 120], D: [170, 200], E: [320, 200], F: [460, 200], G: [460, 272] };
  const edges = [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"], ["E", "F"], ["F", "G"]];

  // Precompute every state of the search from a start node.
  const run = (start) => {
    const states = [{ take: null, added: [], queue: [start], order: [], seen: new Set([start]), parent: { [start]: null } }];
    const queue = [start], seen = new Set([start]), order = [], parent = { [start]: null };
    while (queue.length) {
      const node = queue.shift();
      order.push(node);
      const added = [];
      for (const n of graph[node]) if (!seen.has(n)) { seen.add(n); parent[n] = node; queue.push(n); added.push(n); }
      states.push({ take: node, added, queue: [...queue], order: [...order], seen: new Set(seen), parent: { ...parent } });
    }
    return states;
  };

  const svgNS = "http://www.w3.org/2000/svg";
  root.innerHTML = `
    <div class="demo-head">
      <p class="demo-title">Try it: step through the search</p>
      <label class="demo-start">Start at
        <select>${Object.keys(graph).map((k) => `<option>${k}</option>`).join("")}</select>
      </label>
    </div>
    <svg class="demo-graph" viewBox="120 10 400 290" role="img" aria-label="The example graph, coloured to show the search's progress"></svg>
    <div class="demo-state">
      <div><span class="demo-key">Queue</span><ol class="demo-queue"></ol></div>
      <div><span class="demo-key">Visited, in order</span><ol class="demo-order"></ol></div>
    </div>
    <p class="demo-status" role="status" aria-live="polite"></p>
    <div class="demo-controls">
      <button type="button" data-act="back">Back</button>
      <button type="button" data-act="next" class="primary">Next step</button>
      <button type="button" data-act="reset">Start again</button>
    </div>
    <p class="demo-legend"><span><span class="sw sw-current"></span> being processed</span><span><span class="sw sw-queued"></span> in the queue</span><span><span class="sw sw-done"></span> visited</span></p>`;

  const svg = root.querySelector("svg");
  const select = root.querySelector("select");
  const lines = {}, nodes = {};
  for (const [a, b] of edges) {
    const l = document.createElementNS(svgNS, "line");
    [l.x1.baseVal.value, l.y1.baseVal.value] = pos[a];
    [l.x2.baseVal.value, l.y2.baseVal.value] = pos[b];
    l.setAttribute("class", "edge");
    svg.append(l);
    lines[a + b] = lines[b + a] = l;
  }
  for (const k of Object.keys(graph)) {
    const g = document.createElementNS(svgNS, "g");
    g.setAttribute("class", "node");
    const c = document.createElementNS(svgNS, "circle");
    c.setAttribute("cx", pos[k][0]); c.setAttribute("cy", pos[k][1]); c.setAttribute("r", 20);
    const t = document.createElementNS(svgNS, "text");
    t.setAttribute("x", pos[k][0]); t.setAttribute("y", pos[k][1]);
    t.textContent = k;
    g.append(c, t);
    svg.append(g);
    nodes[k] = g;
  }

  let states = run("A"), i = 0;
  const list = (el, items) => { el.innerHTML = items.length ? items.map((x) => `<li>${x}</li>`).join("") : '<li class="none">empty</li>'; };

  const draw = () => {
    const s = states[i];
    const done = new Set(s.order);
    for (const [k, g] of Object.entries(nodes)) {
      const cls = k === s.take ? "is-current" : done.has(k) ? "is-done" : s.queue.includes(k) ? "is-queued" : "";
      g.setAttribute("class", "node " + cls);
    }
    // Draw the discovery tree found so far.
    Object.values(lines).forEach((l) => l.classList.remove("is-tree"));
    for (const [child, par] of Object.entries(s.parent)) if (par) lines[child + par].classList.add("is-tree");
    list(root.querySelector(".demo-queue"), s.queue);
    list(root.querySelector(".demo-order"), s.order);
    const start = states[0].queue[0];
    const status = root.querySelector(".demo-status");
    if (i === 0) status.textContent = `Step 0. The queue starts with ${start} only. Press “Next step”.`;
    else {
      const added = s.added.length ? `adds ${s.added.join(" and ")} to the back of the queue` : "has no unseen neighbours, so nothing is added";
      status.textContent = `Step ${i}. Take ${s.take} from the front. It ${added}.` + (i === states.length - 1 ? " The queue is empty, so the search is finished." : "");
    }
    root.querySelector('[data-act="back"]').disabled = i === 0;
    root.querySelector('[data-act="next"]').disabled = i === states.length - 1;
  };

  root.addEventListener("click", (e) => {
    const act = e.target.closest("button")?.dataset.act;
    if (act === "next" && i < states.length - 1) i++;
    if (act === "back" && i > 0) i--;
    if (act === "reset") i = 0;
    if (act) draw();
  });
  select.addEventListener("change", () => { states = run(select.value); i = 0; draw(); });
  root.classList.add("is-ready");
  draw();
})();
