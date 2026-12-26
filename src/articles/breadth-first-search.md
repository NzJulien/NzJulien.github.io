---
title: "Breadth-first search: how a program finds the shortest path"
description: Breadth-first search explores a graph one layer at a time, and that is exactly why it finds the route with the fewest steps. Build it in Python, watch it run, then use it to solve a maze.
date: 2026-12-26
topics: [artificial-intelligence, computer-science, python]
level: Beginner
scripts: [bfs-demo.js]
---

Suppose you want the fewest moves out of a maze, the fewest train changes between two stations, or the fewest friend-of-a-friend links between two people. These are all the same problem: find the shortest path in a **graph**. Breadth-first search (BFS) solves it, and it takes about fifteen lines of Python.

This article builds BFS from the idea up. You only need to know Python lists, dictionaries and `while` loops.

## A graph is a dictionary of neighbours

A graph is a set of **nodes** joined by **edges**. In Python, the simplest way to store one is a dictionary that maps each node to a list of the nodes it connects to. This is called an *adjacency list*.

<figure class="figure">
<img src="/assets/img/diagrams/bfs-graph.svg" alt="A graph of seven nodes. A connects to B and C. B connects to D and E. C connects to F. E connects to F. F connects to G. The nodes are arranged in layers by distance from A: A; then B and C; then D, E and F; then G." width="640" height="300">
<figcaption>The example graph, drawn in layers by distance from A. Every node in a row is the same number of edges from A.</figcaption>
</figure>

```python
graph = {
    "A": ["B", "C"],
    "B": ["A", "D", "E"],
    "C": ["A", "F"],
    "D": ["B"],
    "E": ["B", "F"],
    "F": ["C", "E", "G"],
    "G": ["F"],
}
```

The edges go both ways: `B` lists `A`, and `A` lists `B`. That makes this an *undirected* graph.

## The idea: explore in layers

BFS starts at one node and visits everything **one edge away**, then everything **two edges away**, and so on. It never looks at a node three steps away until it has seen every node two steps away.

The tool that enforces this order is a **queue**: first in, first out, like a line at a bank. BFS takes the node at the front of the line, then adds that node's unseen neighbours to the back. Nodes that were discovered earlier are always processed earlier.

Here is every step, starting from `A`:

| Step | Take from the front | New neighbours added | Queue afterwards |
|---|---|---|---|
| 1 | A | B, C | B, C |
| 2 | B | D, E | C, D, E |
| 3 | C | F | D, E, F |
| 4 | D | none | E, F |
| 5 | E | none (F is already queued) | F |
| 6 | F | G | G |
| 7 | G | none | empty |

The nodes come out in the order A, B, C, D, E, F, G: layer by layer, exactly as in the diagram.

<div class="bfs-demo" data-start="A">
<p class="demo-fallback">An interactive version of this table runs here when JavaScript is on. The table above shows the same seven steps.</p>
</div>

## Breadth-first search in Python

```python
from collections import deque

def bfs_order(graph, start):
    visited = {start}
    queue = deque([start])
    order = []
    while queue:
        node = queue.popleft()          # take from the front
        order.append(node)
        for neighbour in graph[node]:
            if neighbour not in visited:
                visited.add(neighbour)  # mark it now, not when it is taken out
                queue.append(neighbour) # add to the back
    return order

print(bfs_order(graph, "A"))
```

Output:

```text
['A', 'B', 'C', 'D', 'E', 'F', 'G']
```

Three details in this code matter:

- **`deque` instead of a list.** `list.pop(0)` shifts every remaining item one place to the left, so it gets slower as the list grows. `deque.popleft()` takes the same short time however long the queue is.
- **`visited` is a set.** Checking `neighbour not in visited` is fast for a set, whatever its size. The same check on a list scans it item by item.
- **A node is marked as visited when it joins the queue.** In step 5 of the table, `E` finds `F`, but `F` was already added in step 3, so it is not added twice.

::: mistake
Marking a node as visited only when you take it *out* of the queue. The search still finishes, but a node can be added to the queue several times before it is processed. On a large, well-connected graph that wastes a lot of time and memory.
:::

## From visiting order to the shortest path

Knowing the order isn't enough: we want the route itself. The fix is to remember, for each node, **which node discovered it**. Following those links backwards from the goal gives the path.

```python
def shortest_path(graph, start, goal):
    parent = {start: None}       # also works as the visited set
    queue = deque([start])
    while queue:
        node = queue.popleft()
        if node == goal:
            path = []
            while node is not None:   # walk back to the start
                path.append(node)
                node = parent[node]
            return path[::-1]         # reverse it: start → goal
        for neighbour in graph[node]:
            if neighbour not in parent:
                parent[neighbour] = node
                queue.append(neighbour)
    return None                       # the goal can't be reached

print(shortest_path(graph, "A", "G"))
print(shortest_path(graph, "D", "G"))
print(shortest_path({"A": ["B"], "B": ["A"], "C": []}, "A", "C"))
```

Output:

```text
['A', 'C', 'F', 'G']
['D', 'B', 'E', 'F', 'G']
None
```

### Why the first path found is the shortest

BFS reaches every node at distance 1 before any node at distance 2, every node at distance 2 before any at distance 3, and so on. So the first time it reaches the goal, it got there through the smallest possible number of edges. A shorter route would have reached the goal in an earlier layer.

Notice what "shortest" means here: the **fewest edges**. If edges have different costs, such as road lengths in kilometres, BFS can return a path with fewer roads but more kilometres. For weighted graphs, use Dijkstra's algorithm.

| | Breadth-first search | Depth-first search | Dijkstra's algorithm |
|---|---|---|---|
| Explores | Nearest nodes first, layer by layer | One branch as deep as it goes, then backtracks | Lowest total cost first |
| Keeps waiting nodes in | A queue | A stack, or the call stack through recursion | A priority queue |
| Finds the shortest path? | Yes, by number of edges | No | Yes, by total weight (weights must not be negative) |
| Memory | Holds a whole layer at once | Holds one path at a time | Holds every discovered node |

BFS looks at each node once and each edge at most twice, so its running time is O(V + E), where V is the number of nodes and E the number of edges.

## Solving a maze

A maze is a graph in disguise. Each open cell is a node, and two cells are connected if you can step from one to the other. You don't need to build the dictionary first: work out a cell's neighbours when you reach it.

```python
maze = [
    "S.#.....",
    ".##.###.",
    "....#...",
    ".##...#G",
]

def solve(maze):
    rows, cols = len(maze), len(maze[0])
    for r, line in enumerate(maze):
        if "S" in line: start = (r, line.index("S"))
        if "G" in line: goal = (r, line.index("G"))

    parent = {start: None}
    queue = deque([start])
    while queue:
        cell = queue.popleft()
        if cell == goal:
            break
        r, c = cell
        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:   # up, down, left, right
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] != "#" and (nr, nc) not in parent:
                parent[(nr, nc)] = cell
                queue.append((nr, nc))
    else:
        return None   # the loop ran out of cells without reaching the goal

    path = []
    while cell is not None:
        path.append(cell)
        cell = parent[cell]
    return path[::-1]

path = solve(maze)
print(len(path) - 1, "moves")
grid = [list(line) for line in maze]
for r, c in path[1:-1]:
    grid[r][c] = "*"
print("\n".join("".join(row) for row in grid))
```

Output:

```text
12 moves
S.#.....
*##.###.
****#***
.##***#G
```

The `else` on the `while` loop runs only if the loop ends without `break`, which here means the goal was never reached.

::: quiz Which data structure makes breadth-first search explore one layer at a time?
- [ ] A stack, because the newest node is handled first
- [x] A queue, because nodes are handled in the order they were discovered
- [ ] A set, because it never stores a node twice
- [ ] A dictionary, because it maps each node to its neighbours

> A queue is first in, first out. Every node in layer 2 is discovered while layer 1 is being processed, so all of layer 2 joins the queue before any node in layer 3. Swap the queue for a stack and you get depth-first search. The set and the dictionary are both used in BFS, but neither decides the order.
:::

::::: exercise Measure the distance to every node
Write `distances(graph, start)` that returns a dictionary giving the number of edges from `start` to every node it can reach. For the example graph, `distances(graph, "A")` should return `{'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 2, 'F': 2, 'G': 3}`.

Hint: a node's distance is one more than the distance of the node that discovered it.

::: solution
```python
def distances(graph, start):
    dist = {start: 0}            # doubles as the visited set
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for neighbour in graph[node]:
            if neighbour not in dist:
                dist[neighbour] = dist[node] + 1
                queue.append(neighbour)
    return dist

print(distances(graph, "A"))
print(distances(graph, "G"))
```

```text
{'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 2, 'F': 2, 'G': 3}
{'G': 0, 'F': 1, 'C': 2, 'E': 2, 'A': 3, 'B': 3, 'D': 4}
```
:::
:::::

## Where to go next

- The free book [Introduction to Python & Artificial Intelligence](/resources/python-and-ai-book/) covers breadth-first and depth-first search as *uninformed* search, then moves on to *informed* search, which uses an estimate of the remaining distance to explore less of the graph.
- To run these examples in their own folder, follow the guide [Set up a Python project with a virtual environment](/guides/python-virtual-environments/).
- The Python documentation explains [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque) and its other methods.
