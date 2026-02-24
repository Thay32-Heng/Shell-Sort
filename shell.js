/* ======= Shell Sort Visualizer ======= */
/* Matches C++ code exactly — shell.cpp */

let arr = [];
const SIZE = 5;
let sorting = false;
let sortedArr = [];

// ════════════════════════════════════════════════════════════════════
// Full C++ source code (each element = one line, 0-indexed)
// ════════════════════════════════════════════════════════════════════

const cppSource = [
  "#include <iostream>", // 0
  "#include <vector>", // 1
  "using namespace std;", // 2
  "", // 3
  "void shellSort(vector<int> &arr)", // 4
  "{", // 5
  "    int n = arr.size();", // 6
  "", // 7
  "    // Start with a large gap, then reduce it step by step", // 8
  "    for (int gap = n / 2; gap > 0; gap /= 2)", // 9
  "    {", // 10
  "", // 11
  '        // Perform a "gapped" insertion sort for this gap size', // 12
  "        for (int i = gap; i < n; i++)", // 13
  "        {", // 14
  "", // 15
  "            // Current element to be placed correctly", // 16
  "            int temp = arr[i];", // 17
  "            int j = i;", // 18
  "", // 19
  "            // Shift elements that are greater than temp to make space", // 20
  "            while (j >= gap && arr[j - gap] > temp)", // 21
  "            {", // 22
  "                arr[j] = arr[j - gap];", // 23
  "                j -= gap;", // 24
  "            }", // 25
  "", // 26
  "            // Place temp in its correct location", // 27
  "            arr[j] = temp;", // 28
  "        }", // 29
  "    }", // 30
  "}", // 31
  "", // 32
  "// Utility function to print the vector", // 33
  "void printArray(const vector<int> &arr)", // 34
  "{", // 35
  "    for (int num : arr)", // 36
  '        cout << num << " ";', // 37
  "    cout << endl;", // 38
  "}", // 39
  "", // 40
  "int main()", // 41
  "{", // 42
  "    vector<int> arr = {12, 34, 54, 2, 3};", // 43
  "", // 44
  "    shellSort(arr);", // 45
  "    printArray(arr);", // 46
  "", // 47
  "    return 0;", // 48
  "}", // 49
];

// ════════════════════════════════════════════════════════════════════
// Line-index constants for highlighting during animation
// ════════════════════════════════════════════════════════════════════

const LINE = {
  SHELL_DECL: 4,
  SIZE_INIT: 6,
  GAP_LOOP: 9,
  I_LOOP: 13,
  TEMP_ASSIGN: 17,
  J_ASSIGN: 18,
  WHILE_CMP: 21,
  SHIFT: 23,
  J_DEC: 24,
  PLACE_TEMP: 28,
  MAIN_CALL: 45,
};

// ════════════════════════════════════════════════════════════════════
// Syntax highlighting — simple single-pass tokenizer
// ════════════════════════════════════════════════════════════════════

function escapeHtml(ch) {
  if (ch === "<") return "&lt;";
  if (ch === ">") return "&gt;";
  if (ch === "&") return "&amp;";
  return ch;
}

const KEYWORDS = new Set([
  "void",
  "int",
  "bool",
  "if",
  "else",
  "while",
  "for",
  "break",
  "return",
  "true",
  "false",
  "using",
  "namespace",
  "const",
  "char",
  "class",
  "include",
]);
const TYPES = new Set([
  "cout",
  "cin",
  "endl",
  "string",
  "iostream",
  "std",
  "vector",
]);

function highlightLine(raw) {
  let out = "";
  let i = 0;
  const len = raw.length;

  while (i < len) {
    // String literal
    if (raw[i] === '"') {
      let j = i + 1;
      while (j < len && raw[j] !== '"') {
        if (raw[j] === "\\") j++;
        j++;
      }
      const str = raw.slice(i, j + 1);
      out += '<span class="hl-string">';
      for (const c of str) out += escapeHtml(c);
      out += "</span>";
      i = j + 1;
      continue;
    }

    // Single-line comment
    if (raw[i] === "/" && i + 1 < len && raw[i + 1] === "/") {
      out += '<span class="hl-comment">';
      while (i < len) {
        out += escapeHtml(raw[i]);
        i++;
      }
      out += "</span>";
      continue;
    }

    // Preprocessor
    if (raw[i] === "#") {
      out += '<span class="hl-preproc">';
      while (i < len) {
        out += escapeHtml(raw[i]);
        i++;
      }
      out += "</span>";
      continue;
    }

    // Word (identifier / keyword)
    if (/[a-zA-Z_]/.test(raw[i])) {
      let j = i;
      while (j < len && /[a-zA-Z0-9_]/.test(raw[j])) j++;
      const word = raw.slice(i, j);

      if (KEYWORDS.has(word)) {
        out += `<span class="hl-kw">${word}</span>`;
      } else if (TYPES.has(word)) {
        out += `<span class="hl-type">${word}</span>`;
      } else {
        let k = j;
        while (k < len && raw[k] === " ") k++;
        if (raw[k] === "(") {
          out += `<span class="hl-func">${word}</span>`;
        } else {
          out += word;
        }
      }
      i = j;
      continue;
    }

    // Number
    if (/[0-9]/.test(raw[i])) {
      let j = i;
      while (j < len && /[0-9]/.test(raw[j])) j++;
      out += `<span class="hl-number">${raw.slice(i, j)}</span>`;
      i = j;
      continue;
    }

    // Default character
    out += escapeHtml(raw[i]);
    i++;
  }

  return out;
}

// Pre-build highlighted HTML for each line (handles block comments)
let highlightedLines = [];
(function buildHighlighted() {
  let inBlock = false;
  highlightedLines = cppSource.map((raw) => {
    if (inBlock) {
      const end = raw.indexOf("*/");
      if (end !== -1) inBlock = false;
      let escaped = "";
      for (const c of raw) escaped += escapeHtml(c);
      return `<span class="hl-comment">${escaped}</span>`;
    }
    const blockStart = raw.indexOf("/*");
    if (blockStart !== -1) {
      const blockEnd = raw.indexOf("*/", blockStart + 2);
      if (blockEnd === -1) inBlock = true;
      let escaped = "";
      for (const c of raw) escaped += escapeHtml(c);
      return `<span class="hl-comment">${escaped}</span>`;
    }
    return highlightLine(raw);
  });
})();

// ════════════════════════════════════════════════════════════════════
// Render code panel with line numbers and active-line highlighting
// ════════════════════════════════════════════════════════════════════

function renderCode(activeLines = []) {
  const panel = document.getElementById("codePanel");
  panel.innerHTML = highlightedLines
    .map((html, i) => {
      const num = String(i + 1).padStart(3, " ");
      const cls = activeLines.includes(i) ? "code-line active" : "code-line";
      return `<div class="${cls}"><span class="line-num">${num}</span><span class="code-text">${html}</span></div>`;
    })
    .join("");

  // Auto-scroll to first active line
  if (activeLines.length > 0) {
    const lineEl = panel.children[activeLines[0]];
    if (lineEl) {
      lineEl.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }
}

// ════════════════════════════════════════════════════════════════════
// Render array as boxes with highlights and pointers
// ════════════════════════════════════════════════════════════════════

function render(highlights = {}, pointerLabels = {}) {
  const boxesEl = document.getElementById("boxes");
  const indicesEl = document.getElementById("indices");
  const pointersEl = document.getElementById("pointers");

  boxesEl.innerHTML = "";
  indicesEl.innerHTML = "";
  pointersEl.innerHTML = "";

  for (let i = 0; i < arr.length; i++) {
    // pointer
    const ptr = document.createElement("div");
    ptr.className = "pointer-cell";
    if (pointerLabels[i]) {
      ptr.innerHTML = `${pointerLabels[i]}<span class="arrow">\u25BC</span>`;
    }
    pointersEl.appendChild(ptr);

    // box
    const box = document.createElement("div");
    box.className = "box";
    if (highlights[i]) {
      box.classList.add(highlights[i]);
    } else if (sorting && sortedArr.length && arr[i] === sortedArr[i]) {
      box.classList.add("sorted");
    }
    box.textContent = arr[i];
    boxesEl.appendChild(box);

    // index
    const idx = document.createElement("div");
    idx.className = "index-cell";
    idx.textContent = i;
    indicesEl.appendChild(idx);
  }
}

// ════════════════════════════════════════════════════════════════════
// Utilities
// ════════════════════════════════════════════════════════════════════

function log(msg) {
  const el = document.getElementById("log");
  el.innerHTML += msg + "<br>";
  el.scrollTop = el.scrollHeight;
}

function setStatus(msg) {
  document.getElementById("status").textContent = msg;
}

function getDelay() {
  return parseInt(document.getElementById("speed").value);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

document.getElementById("speed").addEventListener("input", function () {
  document.getElementById("speedLabel").textContent = this.value + " ms";
});

// ════════════════════════════════════════════════════════════════════
// Generate random array
// ════════════════════════════════════════════════════════════════════

function generateArray() {
  if (sorting) return;
  const nums = Array.from({ length: SIZE }, (_, i) => i + 1);
  for (let i = nums.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  arr = nums;
  document.getElementById("log").innerHTML = "";
  setStatus("");
  render();
  renderCode([]);
}

// ════════════════════════════════════════════════════════════════════
// Shell Sort — animated step-by-step (mirrors shell.cpp exactly)
// ════════════════════════════════════════════════════════════════════

async function startSort() {
  if (sorting) return;
  sorting = true;
  document.getElementById("btnGen").disabled = true;
  document.getElementById("btnSort").disabled = true;

  const n = arr.length;
  sortedArr = [...arr].sort((a, b) => a - b);

  renderCode([LINE.SHELL_DECL, LINE.SIZE_INIT]);
  log("\u2500\u2500 SHELL SORT START \u2500\u2500");
  log(`Array: ${arr.join(" ")}`);
  log(`n = ${n}`);
  await sleep(getDelay());

  // ──────── GAP LOOP ────────
  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    setStatus(`Gap = ${gap}`);
    renderCode([LINE.GAP_LOOP]);
    log(`\n\u2500\u2500 Gap = ${gap} \u2500\u2500`);
    render({}, {});
    await sleep(getDelay());

    // ──────── I LOOP: gapped insertion sort ────────
    for (let i = gap; i < n; i++) {
      renderCode([LINE.I_LOOP]);
      log(`\ni = ${i}, gap = ${gap}`);
      await sleep(getDelay() / 2);

      // temp = arr[i]
      const temp = arr[i];
      let j = i;

      renderCode([LINE.TEMP_ASSIGN, LINE.J_ASSIGN]);
      log(`temp = arr[${i}] = ${temp}, j = ${i}`);

      // Highlight the current element being inserted
      const hlTemp = {};
      hlTemp[i] = "highlight-active";
      render(hlTemp, { [i]: "i" });
      await sleep(getDelay());

      // ──────── WHILE LOOP: shift elements ────────
      while (j >= gap && arr[j - gap] > temp) {
        // Highlight comparison
        renderCode([LINE.WHILE_CMP]);
        const hlCmp = {};
        hlCmp[j] = "highlight-compare";
        hlCmp[j - gap] = "highlight-compare";
        render(hlCmp, { [j]: "j", [j - gap]: "j-gap" });
        log(`Compare: arr[${j - gap}]=${arr[j - gap]} > temp=${temp} → shift`);
        await sleep(getDelay());

        // Shift arr[j-gap] to arr[j]
        renderCode([LINE.SHIFT]);
        const hlShift = {};
        hlShift[j] = "highlight-swap";
        hlShift[j - gap] = "highlight-swap";
        render(hlShift, { [j]: "j", [j - gap]: "j-gap" });
        await sleep(getDelay() / 2);

        arr[j] = arr[j - gap];

        renderCode([LINE.J_DEC]);
        j -= gap;

        render({}, { [j]: "j" });
        await sleep(getDelay() / 3);
      }

      // If we entered the while loop at all, show that the condition is now false
      if (j !== i) {
        renderCode([LINE.WHILE_CMP]);
        if (j >= gap) {
          log(`Compare: arr[${j - gap}]=${arr[j - gap]} > temp=${temp} → stop`);
        } else {
          log(`j=${j} < gap=${gap} → stop`);
        }
        await sleep(getDelay() / 2);
      }

      // Place temp in correct location
      renderCode([LINE.PLACE_TEMP]);
      arr[j] = temp;

      const hlPlace = {};
      hlPlace[j] = "highlight-placed";
      render(hlPlace, { [j]: "j" });
      log(`Place temp=${temp} at arr[${j}]`);
      await sleep(getDelay());

      // Show current state
      render({}, {});
      log(`Array: ${arr.join(" ")}`);
      await sleep(getDelay() / 3);
    }

    log(`\nAfter gap=${gap}: ${arr.join(" ")}`);
  }

  // ──────── DONE ────────
  const finalHl = {};
  for (let i = 0; i < n; i++) finalHl[i] = "sorted";
  render(finalHl, {});
  renderCode([]);
  setStatus("Sorting complete!");
  log(`\nSorted array: ${arr.join(" ")}`);
  log("\u2500\u2500 Shell Sort finished \u2500\u2500");

  sorting = false;
  document.getElementById("btnGen").disabled = false;
  document.getElementById("btnSort").disabled = false;
}

// ── Init ──
generateArray();
renderCode([]);
