// client/src/components/DSAVisualizer.jsx
// Auto-synced Animated Working Diagrams for ALL 10 DSA Lab Programs:
// - Sorting: Bubble, Selection, Insertion, Merge, Quick
// - Searching: Binary Search (low / mid / high animation)
// - Linear DS: Stack (LIFO), Queue (FIFO)
// - Non-Linear DS: Binary Search Tree (BST), Graph BFS / DFS
// No dropdown or 3-type menu — automatically matches whichever file is selected!

import React, { useEffect, useMemo, useRef, useState } from "react";

const ALGO_LABELS = {
  bubble: "Bubble Sort",
  selection: "Selection Sort",
  insertion: "Insertion Sort",
  merge: "Merge Sort",
  quick: "Quick Sort"
};

const MODE_LABELS = {
  bst: "BST Inorder Traversal",
  graph: "Graph BFS / DFS Traversal",
  binary_search: "Binary Search",
  stack: "Stack (LIFO)",
  queue: "Queue (FIFO)"
};

function generateSortSteps(algo, input) {
  const a = [...input];
  const n = a.length;
  const steps = [];
  const sorted = new Set();
  let cmp = 0, swp = 0;
  const snap = (comparing = [], swapping = [], pivot = -1) =>
    steps.push({ arr: [...a], comparing, swapping, pivot, sorted: [...sorted], cmp, swp });

  snap();
  if (algo === "bubble") {
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        cmp++; snap([j, j + 1]);
        if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swp++; snap([], [j, j + 1]); }
      }
      sorted.add(n - i - 1); snap();
    }
    sorted.add(0);
  } else if (algo === "selection") {
    for (let i = 0; i < n - 1; i++) {
      let m = i; snap([], [], m);
      for (let j = i + 1; j < n; j++) {
        cmp++; snap([j, m], [], m);
        if (a[j] < a[m]) { m = j; snap([j], [], m); }
      }
      if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; swp++; snap([], [i, m]); }
      sorted.add(i);
    }
    sorted.add(n - 1);
  } else if (algo === "insertion") {
    sorted.add(0);
    for (let i = 1; i < n; i++) {
      const key = a[i]; let j = i - 1; snap([i], [], i);
      while (j >= 0) {
        cmp++; snap([j, j + 1], [], i);
        if (a[j] > key) { a[j + 1] = a[j]; swp++; snap([], [j, j + 1]); j--; } else break;
      }
      a[j + 1] = key; sorted.add(i); snap([], [j + 1]);
    }
  } else if (algo === "merge") {
    const merge = (l, m, r) => {
      const L = a.slice(l, m + 1), R = a.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      while (i < L.length && j < R.length) {
        cmp++; snap([l + i, m + 1 + j]);
        a[k] = L[i] <= R[j] ? L[i++] : R[j++];
        swp++; snap([], [k]); k++;
      }
      while (i < L.length) { a[k] = L[i++]; swp++; snap([], [k++]); }
      while (j < R.length) { a[k] = R[j++]; swp++; snap([], [k++]); }
    };
    const ms = (l, r) => { if (l >= r) return; const m = (l + r) >> 1; snap([m]); ms(l, m); ms(m + 1, r); merge(l, m, r); };
    ms(0, n - 1);
    for (let i = 0; i < n; i++) sorted.add(i);
  } else {
    const part = (lo, hi) => {
      const pv = a[hi]; let i = lo - 1; snap([], [], hi);
      for (let j = lo; j < hi; j++) {
        cmp++; snap([j], [], hi);
        if (a[j] < pv) { i++; [a[i], a[j]] = [a[j], a[i]]; swp++; snap([], [i, j], hi); }
      }
      [a[i + 1], a[hi]] = [a[hi], a[i + 1]]; swp++; sorted.add(i + 1); snap([], [i + 1, hi], i + 1);
      return i + 1;
    };
    const qs = (lo, hi) => { if (lo < hi) { const p = part(lo, hi); qs(lo, p - 1); qs(p + 1, hi); } else if (lo === hi && lo >= 0 && lo < n) sorted.add(lo); };
    qs(0, n - 1);
    for (let i = 0; i < n; i++) sorted.add(i);
  }
  snap();
  return steps;
}

function generateBinarySearchSteps(arr, target) {
  const steps = [];
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] === target) {
      steps.push({ lo, mid, hi, found: mid, msg: `Found ${target} at index ${mid}!` });
      return steps;
    }
    if (arr[mid] < target) {
      steps.push({ lo, mid, hi, found: -1, msg: `A[${mid}] = ${arr[mid]} < ${target} → search right half` });
      lo = mid + 1;
    } else {
      steps.push({ lo, mid, hi, found: -1, msg: `A[${mid}] = ${arr[mid]} > ${target} → search left half` });
      hi = mid - 1;
    }
  }
  steps.push({ lo, mid: -1, hi, found: -1, msg: `${target} not found in array.` });
  return steps;
}

// BST Helpers
const bstInsert = (r, v) => (!r ? { v, l: null, r: null } : v < r.v ? { ...r, l: bstInsert(r.l, v) } : v > r.v ? { ...r, r: bstInsert(r.r, v) } : r);
const bstDelete = (r, v) => {
  if (!r) return null;
  if (v < r.v) return { ...r, l: bstDelete(r.l, v) };
  if (v > r.v) return { ...r, r: bstDelete(r.r, v) };
  if (!r.l) return r.r;
  if (!r.r) return r.l;
  let s = r.r; while (s.l) s = s.l;
  return { v: s.v, l: r.l, r: bstDelete(r.r, s.v) };
};
const bstSearch = (r, v) => {
  const path = []; let c = r;
  while (c) { path.push(c.v); if (c.v === v) return { found: true, path }; c = v < c.v ? c.l : c.r; }
  return { found: false, path };
};
const bstTrav = (r, t) => !r ? [] : t === "pre" ? [r.v, ...bstTrav(r.l, t), ...bstTrav(r.r, t)] : t === "in" ? [...bstTrav(r.l, t), r.v, ...bstTrav(r.r, t)] : [...bstTrav(r.l, t), ...bstTrav(r.r, t), r.v];

const GRAPH = {
  nodes: [{ id: "A", x: 80, y: 120 }, { id: "B", x: 205, y: 50 }, { id: "C", x: 205, y: 190 }, { id: "D", x: 350, y: 50 }, { id: "E", x: 350, y: 135 }, { id: "F", x: 350, y: 215 }, { id: "G", x: 495, y: 120 }],
  edges: [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "E"], ["C", "F"], ["D", "G"], ["E", "G"], ["F", "G"]]
};

const BS_DEFAULT_ARR = [5, 11, 16, 23, 31, 42, 56, 68, 79, 91];

function randomArr(sz) { return Array.from({ length: sz }, () => Math.floor(Math.random() * 82) + 14); }

export default function DSAVisualizer({ initialMode = "sort", initialAlgo = "bubble", autoPlay = false, activeTitle = "" }) {
  const [mode, setMode] = useState(initialMode);
  const [algo, setAlgo] = useState(initialAlgo);
  const [size, setSize] = useState(14);
  const [speed, setSpeed] = useState(65);
  const [baseArr, setBaseArr] = useState(() => randomArr(14));
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const timerRef = useRef(null);

  // Binary Search state
  const [bsTarget, setBsTarget] = useState("23");
  const [bsIdx, setBsIdx] = useState(0);
  const [bsPlaying, setBsPlaying] = useState(false);
  const bsTimerRef = useRef(null);
  const bsSteps = useMemo(() => generateBinarySearchSteps(BS_DEFAULT_ARR, Number(bsTarget)), [bsTarget]);
  const bsFrame = bsSteps[Math.min(bsIdx, bsSteps.length - 1)] || bsSteps[0];

  // Stack (LIFO) state
  const [stack, setStack] = useState([10, 20, 30]);
  const [stackInput, setStackInput] = useState("");
  const [stackMsg, setStackMsg] = useState("Stack ready (LIFO: Last In, First Out)");

  // Queue (FIFO) state
  const [queue, setQueue] = useState([10, 20, 30]);
  const [queueInput, setQueueInput] = useState("");
  const [queueMsg, setQueueMsg] = useState("Queue ready (FIFO: First In, First Out)");

  // BST state
  const [bstRoot, setBstRoot] = useState(() => [50, 30, 70, 20, 40, 60, 80].reduce(bstInsert, null));
  const [bstInput, setBstInput] = useState("");
  const [bstHi, setBstHi] = useState([]);
  const [bstMsg, setBstMsg] = useState("Pre-loaded BST: 50, 30, 70, 20, 40, 60, 80");

  // Graph state
  const [gVisited, setGVisited] = useState([]);
  const [gMode, setGMode] = useState("bfs");
  const gTimerRef = useRef(null);

  const steps = useMemo(() => generateSortSteps(algo, baseArr), [algo, baseArr]);
  const frame = steps[Math.min(stepIdx, steps.length - 1)] || steps[0];

  // Automatically sync workflow when user clicks another file in left sidebar
  useEffect(() => {
    clearInterval(timerRef.current);
    clearInterval(bsTimerRef.current);
    clearInterval(gTimerRef.current);
    setMode(initialMode);
    if (initialAlgo) setAlgo(initialAlgo);
    setStepIdx(0);
    setBsIdx(0);
    setBsPlaying(false);
    setPlaying(Boolean(autoPlay && initialMode === "sort"));
    if (autoPlay && initialMode === "binary_search") setBsPlaying(true);
    if (autoPlay && initialMode === "graph") runGraph("bfs");
    if (initialMode === "bst") setBstHi(bstTrav(bstRoot, "in"));
  }, [initialMode, initialAlgo, autoPlay, activeTitle]);

  useEffect(() => {
    if (!playing || mode !== "sort") return;
    const delay = Math.max(25, 290 - speed * 2.6);
    timerRef.current = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) { setPlaying(false); return prev; }
        return prev + 1;
      });
    }, delay);
    return () => clearInterval(timerRef.current);
  }, [playing, speed, steps.length, mode]);

  useEffect(() => {
    if (!bsPlaying || mode !== "binary_search") return;
    bsTimerRef.current = setInterval(() => {
      setBsIdx((prev) => {
        if (prev >= bsSteps.length - 1) { setBsPlaying(false); return prev; }
        return prev + 1;
      });
    }, 650);
    return () => clearInterval(bsTimerRef.current);
  }, [bsPlaying, bsSteps.length, mode]);

  function layoutBST(node, x, y, spread, nodes = [], edges = []) {
    if (!node) return { nodes, edges };
    nodes.push({ v: node.v, x, y });
    if (node.l) { edges.push([x, y, x - spread, y + 58]); layoutBST(node.l, x - spread, y + 58, Math.max(28, spread * 0.54), nodes, edges); }
    if (node.r) { edges.push([x, y, x + spread, y + 58]); layoutBST(node.r, x + spread, y + 58, Math.max(28, spread * 0.54), nodes, edges); }
    return { nodes, edges };
  }

  function runGraph(kind) {
    clearInterval(gTimerRef.current);
    setGMode(kind);
    const adj = {};
    GRAPH.nodes.forEach((n) => (adj[n.id] = []));
    GRAPH.edges.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
    Object.values(adj).forEach((arr) => arr.sort());
    const order = [], seen = new Set();
    if (kind === "bfs") {
      const q = ["A"]; seen.add("A");
      while (q.length) { const u = q.shift(); order.push(u); adj[u].forEach((v) => { if (!seen.has(v)) { seen.add(v); q.push(v); } }); }
    } else {
      const dfs = (u) => { seen.add(u); order.push(u); adj[u].forEach((v) => { if (!seen.has(v)) dfs(v); }); };
      dfs("A");
    }
    setGVisited([]);
    let i = 0;
    gTimerRef.current = setInterval(() => {
      if (i < order.length) { const id = order[i++]; setGVisited((p) => [...p, id]); }
      else clearInterval(gTimerRef.current);
    }, 450);
  }

  const maxV = Math.max(...(frame?.arr || [1]), 1);
  const bstLayout = layoutBST(bstRoot, 310, 36, 130);
  const nodeMap = Object.fromEntries(GRAPH.nodes.map((n) => [n.id, n]));
  const headerLabel = activeTitle || (mode === "sort" ? ALGO_LABELS[algo] : MODE_LABELS[mode]) || "DSA Workflow";

  return (
    <div className="p-4 space-y-4 bg-freeze/60 h-full overflow-auto">
      {/* Clean auto-synced title bar (no dropdown / no 3-type menu!) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full border border-slate-300 shadow-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-violet" />
          <span className="text-sm font-extrabold text-heavy">{headerLabel}</span>
        </div>
        <span className="text-xs font-semibold text-slate-500">Live Animated Workflow</span>
      </div>

      {/* 1. Sorting Algorithms (Bubble / Selection / Insertion / Merge / Quick) */}
      {mode === "sort" && (
        <>
          <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center gap-4">
            <label className="text-xs text-slate-600 flex items-center gap-2">
              Size <b>{size}</b>
              <input type="range" min="6" max="24" value={size} onChange={(e) => { const n = +e.target.value; setSize(n); setPlaying(false); setBaseArr(randomArr(n)); setStepIdx(0); }} />
            </label>
            <label className="text-xs text-slate-600 flex items-center gap-2">
              Speed
              <input type="range" min="10" max="95" value={speed} onChange={(e) => setSpeed(+e.target.value)} />
            </label>
            <div className="ml-auto flex gap-2">
              <button onClick={() => { setPlaying(false); setBaseArr(randomArr(size)); setStepIdx(0); }} className="px-3 py-1.5 rounded-full border border-slate-300 text-xs font-bold">New Array</button>
              <button onClick={() => { setPlaying(false); setStepIdx((i) => Math.min(steps.length - 1, i + 1)); }} className="px-3 py-1.5 rounded-full bg-heavy text-white text-xs font-bold">Step</button>
              <button onClick={() => { if (stepIdx >= steps.length - 1) setStepIdx(0); setPlaying((p) => !p); }} className="px-4 py-1.5 rounded-full bg-violet text-white text-xs font-bold">
                {playing ? "Pause" : "Animate »"}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="h-80 flex items-end justify-center gap-1.5 px-3 pb-2 bg-freeze rounded-lg border border-slate-200">
              {frame.arr.map((val, idx) => {
                const bg = frame.swapping.includes(idx) ? "#ef4444" : frame.comparing.includes(idx) ? "#f59e0b" : frame.pivot === idx ? "#494D5F" : frame.sorted.includes(idx) ? "#16a34a" : "#8458B3";
                return (
                  <div key={idx} className="flex-1 max-w-10 rounded-t flex items-start justify-center text-[11px] font-bold text-white transition-all duration-75" style={{ height: `${Math.max(12, (val / maxV) * 92)}%`, background: bg }}>
                    {frame.arr.length <= 22 && <span className="mt-1">{val}</span>}
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-slate-600 mt-3 justify-center">
              <span><b className="inline-block w-2.5 h-2.5 rounded-sm bg-violet mr-1" />Unsorted</span>
              <span><b className="inline-block w-2.5 h-2.5 rounded-sm bg-amber-500 mr-1" />Comparing</span>
              <span><b className="inline-block w-2.5 h-2.5 rounded-sm bg-red-500 mr-1" />Swapping</span>
              <span><b className="inline-block w-2.5 h-2.5 rounded-sm bg-heavy mr-1" />Pivot/Min</span>
              <span><b className="inline-block w-2.5 h-2.5 rounded-sm bg-green-600 mr-1" />Sorted</span>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-3 text-center">
              <div className="bg-freeze rounded-lg p-2.5"><div className="text-[10px] font-bold text-slate-500">COMPARISONS</div><div className="font-mono text-lg font-extrabold text-heavy">{frame.cmp}</div></div>
              <div className="bg-freeze rounded-lg p-2.5"><div className="text-[10px] font-bold text-slate-500">SWAPS</div><div className="font-mono text-lg font-extrabold text-heavy">{frame.swp}</div></div>
              <div className="bg-freeze rounded-lg p-2.5"><div className="text-[10px] font-bold text-slate-500">STEP</div><div className="font-mono text-lg font-extrabold text-heavy">{stepIdx} / {steps.length - 1}</div></div>
            </div>
          </div>
        </>
      )}

      {/* 2. Binary Search */}
      {mode === "binary_search" && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-bold text-slate-600">Target:</label>
            <input type="number" value={bsTarget} onChange={(e) => { setBsTarget(e.target.value); setBsIdx(0); setBsPlaying(false); }} className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono w-24" />
            <div className="ml-auto flex gap-2">
              <button onClick={() => { setBsPlaying(false); setBsIdx(0); }} className="px-3 py-1.5 rounded-full border border-slate-300 text-xs font-bold">Reset</button>
              <button onClick={() => { setBsPlaying(false); setBsIdx((i) => Math.min(bsSteps.length - 1, i + 1)); }} className="px-3 py-1.5 rounded-full bg-heavy text-white text-xs font-bold">Step</button>
              <button onClick={() => { if (bsIdx >= bsSteps.length - 1) setBsIdx(0); setBsPlaying((p) => !p); }} className="px-4 py-1.5 rounded-full bg-violet text-white text-xs font-bold">{bsPlaying ? "Pause" : "Animate »"}</button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 py-8 px-4 bg-freeze rounded-lg border border-slate-200">
            {BS_DEFAULT_ARR.map((val, idx) => {
              const inRange = idx >= bsFrame.lo && idx <= bsFrame.hi;
              const isMid = idx === bsFrame.mid;
              const isFound = idx === bsFrame.found;
              const bg = isFound ? "bg-emerald-600 text-white border-emerald-700 scale-110" : isMid ? "bg-amber-500 text-white border-amber-600 scale-105" : inRange ? "bg-violet text-white border-violet" : "bg-slate-200 text-slate-400 border-slate-300";
              return (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <div className={`w-12 h-12 rounded-xl border-2 grid place-items-center font-mono font-extrabold text-sm transition-all ${bg}`}>{val}</div>
                  <span className="text-[10px] font-mono text-slate-500">[{idx}]</span>
                  <div className="flex gap-1 text-[9px] font-bold h-3">
                    {idx === bsFrame.lo && <span className="text-sky-700">L</span>}
                    {idx === bsFrame.mid && <span className="text-amber-700">M</span>}
                    {idx === bsFrame.hi && <span className="text-rose-700">H</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-freeze px-3 py-2.5 rounded-lg text-xs font-mono font-bold text-heavy">{bsFrame.msg}</div>
        </div>
      )}

      {/* 3. Stack (LIFO) */}
      {mode === "stack" && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input type="number" value={stackInput} onChange={(e) => setStackInput(e.target.value)} placeholder="Value (e.g. 40)" className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono w-32" />
            <button onClick={() => { if (!stackInput.trim()) return; const v = +stackInput; setStack((s) => [...s, v]); setStackMsg(`PUSH(${v}) → added to TOP`); setStackInput(""); }} className="px-4 py-1.5 rounded-full bg-violet text-white text-xs font-bold">Push</button>
            <button onClick={() => { if (!stack.length) { setStackMsg("Stack Underflow! Empty stack."); return; } const top = stack[stack.length - 1]; setStack((s) => s.slice(0, -1)); setStackMsg(`POP() → removed ${top} from TOP`); }} className="px-4 py-1.5 rounded-full bg-rose-600 text-white text-xs font-bold">Pop</button>
            <button onClick={() => setStackMsg(stack.length ? `PEEK() → TOP element is ${stack[stack.length - 1]}` : "Stack is empty.")} className="px-4 py-1.5 rounded-full bg-heavy text-white text-xs font-bold">Peek</button>
            <button onClick={() => { setStack([10, 20, 30]); setStackMsg("Reset stack to [10, 20, 30]"); }} className="ml-auto px-3 py-1.5 rounded-full border border-slate-300 text-xs font-bold">Reset</button>
          </div>

          <div className="bg-freeze rounded-lg border border-slate-200 py-6 flex flex-col items-center justify-end min-h-[260px] gap-2">
            {stack.length === 0 ? (
              <span className="text-xs font-mono text-slate-400">(Empty Stack)</span>
            ) : [...stack].reverse().map((val, rIdx) => {
              const isTop = rIdx === 0;
              return (
                <div key={`${rIdx}-${val}`} className="flex items-center gap-3">
                  <div className={`w-40 py-2.5 rounded-xl text-center font-mono font-extrabold text-sm shadow transition-all ${isTop ? "bg-violet text-white ring-4 ring-lilac" : "bg-white border-2 border-violet text-heavy"}`}>
                    {val}
                  </div>
                  <span className="w-16 text-[11px] font-bold text-violet">{isTop ? "← TOP" : ""}</span>
                </div>
              );
            })}
            <div className="w-44 h-1.5 rounded bg-heavy mt-1" />
          </div>
          <div className="bg-freeze px-3 py-2.5 rounded-lg text-xs font-mono font-bold text-heavy">{stackMsg} · Size = {stack.length}</div>
        </div>
      )}

      {/* 4. Queue (FIFO) */}
      {mode === "queue" && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input type="number" value={queueInput} onChange={(e) => setQueueInput(e.target.value)} placeholder="Value (e.g. 40)" className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono w-32" />
            <button onClick={() => { if (!queueInput.trim()) return; const v = +queueInput; setQueue((q) => [...q, v]); setQueueMsg(`ENQUEUE(${v}) → added at REAR`); setQueueInput(""); }} className="px-4 py-1.5 rounded-full bg-violet text-white text-xs font-bold">Enqueue</button>
            <button onClick={() => { if (!queue.length) { setQueueMsg("Queue Underflow! Empty queue."); return; } const f = queue[0]; setQueue((q) => q.slice(1)); setQueueMsg(`DEQUEUE() → removed ${f} from FRONT`); }} className="px-4 py-1.5 rounded-full bg-rose-600 text-white text-xs font-bold">Dequeue</button>
            <button onClick={() => { setQueue([10, 20, 30]); setQueueMsg("Reset queue to [10, 20, 30]"); }} className="ml-auto px-3 py-1.5 rounded-full border border-slate-300 text-xs font-bold">Reset</button>
          </div>

          <div className="bg-freeze rounded-lg border border-slate-200 px-4 py-14 flex items-center justify-center gap-3 overflow-x-auto min-h-[220px]">
            {queue.length === 0 ? (
              <span className="text-xs font-mono text-slate-400">(Empty Queue)</span>
            ) : queue.map((val, idx) => {
              const isFront = idx === 0;
              const isRear = idx === queue.length - 1;
              return (
                <div key={`${idx}-${val}`} className="flex flex-col items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-bold h-3 text-emerald-700">{isFront ? "FRONT" : ""}</span>
                  <div className={`w-16 h-14 rounded-xl grid place-items-center font-mono font-extrabold text-sm shadow ${isFront ? "bg-emerald-600 text-white" : isRear ? "bg-violet text-white" : "bg-white border-2 border-violet text-heavy"}`}>
                    {val}
                  </div>
                  <span className="text-[10px] font-bold h-3 text-violet">{isRear ? "REAR" : ""}</span>
                </div>
              );
            })}
          </div>
          <div className="bg-freeze px-3 py-2.5 rounded-lg text-xs font-mono font-bold text-heavy">{queueMsg} · Size = {queue.length}</div>
        </div>
      )}

      {/* 5. Binary Search Tree */}
      {mode === "bst" && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <input type="number" value={bstInput} onChange={(e) => setBstInput(e.target.value)} placeholder="Key (e.g. 42)" className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono w-32" />
            <button onClick={() => { const v = +bstInput; if (!bstInput.trim()) return; setBstRoot((r) => bstInsert(r, v)); setBstHi([v]); setBstMsg(`Inserted ${v}`); }} className="px-3 py-1.5 rounded-full bg-violet text-white text-xs font-bold">Insert</button>
            <button onClick={() => { const v = +bstInput; if (!bstInput.trim()) return; const r = bstSearch(bstRoot, v); setBstHi(r.path); setBstMsg(r.found ? `Found ${v} via ${r.path.join(" → ")}` : `Not found (${r.path.join(" → ")})`); }} className="px-3 py-1.5 rounded-full bg-heavy text-white text-xs font-bold">Search</button>
            <button onClick={() => { const v = +bstInput; if (!bstInput.trim()) return; setBstRoot((r) => bstDelete(r, v)); setBstHi([]); setBstMsg(`Deleted ${v}`); }} className="px-3 py-1.5 rounded-full bg-rose-600 text-white text-xs font-bold">Delete</button>
            <button onClick={() => { setBstRoot([50, 30, 70, 20, 40, 60, 80].reduce(bstInsert, null)); setBstHi([]); setBstMsg("Reset sample tree"); }} className="ml-auto px-3 py-1.5 rounded-full border border-slate-300 text-xs font-bold">Reset</button>
          </div>
          <svg viewBox="0 0 620 270" className="w-full h-64 bg-freeze rounded-lg border border-slate-200">
            {bstLayout.edges.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8c92a8" strokeWidth="2" />)}
            {bstLayout.nodes.map((n) => (
              <g key={n.v}>
                <circle cx={n.x} cy={n.y} r="19" fill={bstHi.includes(n.v) ? "#16a34a" : "#8458B3"} stroke="#fff" strokeWidth="2.5" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700" fontFamily="monospace">{n.v}</text>
              </g>
            ))}
          </svg>
          <div className="text-xs font-semibold text-heavy bg-freeze px-3 py-2 rounded-lg">{bstMsg}</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
            <div className="bg-slate-50 border rounded-lg p-2"><b>Inorder:</b> {bstTrav(bstRoot, "in").join(" → ")}</div>
            <div className="bg-slate-50 border rounded-lg p-2"><b>Preorder:</b> {bstTrav(bstRoot, "pre").join(" → ")}</div>
            <div className="bg-slate-50 border rounded-lg p-2"><b>Postorder:</b> {bstTrav(bstRoot, "post").join(" → ")}</div>
          </div>
        </div>
      )}

      {/* 6. Graph BFS / DFS */}
      {mode === "graph" && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex gap-2">
            <button onClick={() => runGraph("bfs")} className="px-4 py-1.5 rounded-full bg-violet text-white text-xs font-bold">Animate BFS (Queue)</button>
            <button onClick={() => runGraph("dfs")} className="px-4 py-1.5 rounded-full bg-heavy text-white text-xs font-bold">Animate DFS (Stack)</button>
            <button onClick={() => { clearInterval(gTimerRef.current); setGVisited([]); }} className="ml-auto px-3 py-1.5 rounded-full border border-slate-300 text-xs font-bold">Clear</button>
          </div>
          <svg viewBox="0 0 580 250" className="w-full h-60 bg-freeze rounded-lg border border-slate-200">
            {GRAPH.edges.map(([u, v], i) => {
              const a = nodeMap[u], b = nodeMap[v];
              const act = gVisited.includes(u) && gVisited.includes(v);
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={act ? "#8458B3" : "#9aa1b8"} strokeWidth={act ? 3.5 : 2} />;
            })}
            {GRAPH.nodes.map((n) => {
              const idx = gVisited.indexOf(n.id);
              return (
                <g key={n.id}>
                  <circle cx={n.x} cy={n.y} r="22" fill={idx >= 0 ? "#8458B3" : "#494D5F"} stroke="#fff" strokeWidth="2.5" />
                  <text x={n.x} y={n.y + 5} textAnchor="middle" fill="#fff" fontWeight="800" fontSize="13">{n.id}</text>
                  {idx >= 0 && <text x={n.x} y={n.y - 28} textAnchor="middle" fill="#8458B3" fontSize="11" fontWeight="800">#{idx + 1}</text>}
                </g>
              );
            })}
          </svg>
          <div className="bg-freeze px-3 py-2 rounded-lg text-xs font-mono">
            <b>{gMode.toUpperCase()} Order:</b> {gVisited.length ? gVisited.join(" → ") : "Click Animate BFS or DFS"}
          </div>
        </div>
      )}
    </div>
  );
}
