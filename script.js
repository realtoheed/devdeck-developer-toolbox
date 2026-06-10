const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const tools = [
  { id: "home", name: "Overview", icon: "⌂", keywords: "home dashboard recent" },
  { id: "json", name: "JSON Studio", icon: "{ }", keywords: "format minify validate sort json" },
  { id: "jwt", name: "JWT Decoder", icon: "◈", keywords: "token decode header payload auth" },
  { id: "base64", name: "Base64 & URL", icon: "64", keywords: "encode decode url base64" },
  { id: "regex", name: "Regex Tester", icon: ".*", keywords: "regular expression matches test" },
  { id: "timestamp", name: "Timestamp Converter", icon: "◷", keywords: "unix epoch date time" },
  { id: "uuid", name: "UUID Generator", icon: "#", keywords: "uuid guid random identifier" },
  { id: "hash", name: "Hash Generator", icon: "⌁", keywords: "sha crypto digest checksum" },
  { id: "text", name: "Text Lab", icon: "Aa", keywords: "case words count clean transform" },
  { id: "diff", name: "Text Diff", icon: "±", keywords: "compare changes lines difference" },
  { id: "snippets", name: "Snippets", icon: "▤", keywords: "save code notes local" }
];

const state = {
  currentTool: "home",
  codec: "base64",
  direction: "encode",
  history: JSON.parse(localStorage.getItem("devdeck-history") || "[]"),
  snippets: JSON.parse(localStorage.getItem("devdeck-snippets") || "[]"),
  paletteIndex: 0
};

function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove("show"), 2200);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

async function copyText(value) {
  if (!value) return toast("Nothing to copy");
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const area = document.createElement("textarea");
    area.value = value;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  toast("Copied to clipboard");
}

function saveHistory() {
  localStorage.setItem("devdeck-history", JSON.stringify(state.history));
  renderHistory();
}

function addHistory(toolId, detail) {
  const tool = tools.find((item) => item.id === toolId);
  state.history = [{ toolId, detail, time: Date.now(), name: tool.name, icon: tool.icon }, ...state.history.filter((item) => item.toolId !== toolId)].slice(0, 8);
  saveHistory();
}

function relativeTime(timestamp) {
  const seconds = Math.round((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function renderHistory() {
  const list = $("#activity-list");
  if (!state.history.length) {
    list.innerHTML = '<div class="empty-state"><span>◷</span><p>Your recent tool activity will appear here.</p></div>';
    return;
  }
  list.innerHTML = state.history.map((item) => `
    <div class="activity-item" data-open-tool="${item.toolId}">
      <span>${escapeHTML(item.icon)}</span><div><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.detail)}</small></div>
      <time>${relativeTime(item.time)}</time>
    </div>`).join("");
}

function navigate(toolId, updateHash = true) {
  if (!tools.some((tool) => tool.id === toolId)) toolId = "home";
  state.currentTool = toolId;
  $$(".tool-page").forEach((page) => page.classList.toggle("active", page.dataset.page === toolId));
  $$(".tool-nav a").forEach((link) => link.classList.toggle("active", link.dataset.tool === toolId));
  $("#current-tool-name").textContent = tools.find((tool) => tool.id === toolId).name;
  if (updateHash) history.replaceState(null, "", `#${toolId}`);
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-tool], [data-open-tool]");
  if (!target) return;
  event.preventDefault();
  navigate(target.dataset.tool || target.dataset.openTool);
});

window.addEventListener("hashchange", () => navigate(location.hash.slice(1), false));
$(".menu-button").addEventListener("click", () => $("#sidebar").classList.add("open"));
$(".sidebar-close").addEventListener("click", () => $("#sidebar").classList.remove("open"));

// Theme
const savedTheme = localStorage.getItem("devdeck-theme") || "dark";
document.documentElement.dataset.theme = savedTheme;
$("#theme-toggle").textContent = savedTheme === "dark" ? "☼" : "☾";
$("#theme-toggle").addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("devdeck-theme", theme);
  $("#theme-toggle").textContent = theme === "dark" ? "☼" : "☾";
});

// Command palette
const palette = $("#palette");
const paletteInput = $("#palette-input");
function renderPalette(query = "") {
  const normalized = query.toLowerCase().trim();
  const results = tools.filter((tool) => `${tool.name} ${tool.keywords}`.toLowerCase().includes(normalized));
  state.paletteIndex = Math.min(state.paletteIndex, Math.max(results.length - 1, 0));
  $("#palette-results").innerHTML = results.map((tool, index) => `
    <button class="palette-item ${index === state.paletteIndex ? "active" : ""}" data-palette-tool="${tool.id}">
      <i>${escapeHTML(tool.icon)}</i><span>${escapeHTML(tool.name)}</span><small>Open tool</small>
    </button>`).join("") || '<div class="empty-state">No matching tools</div>';
}
function openPalette() {
  palette.classList.add("open");
  palette.setAttribute("aria-hidden", "false");
  state.paletteIndex = 0;
  paletteInput.value = "";
  renderPalette();
  setTimeout(() => paletteInput.focus(), 30);
}
function closePalette() {
  palette.classList.remove("open");
  palette.setAttribute("aria-hidden", "true");
}
$$(".command-trigger, .command-trigger-inline").forEach((button) => button.addEventListener("click", openPalette));
palette.addEventListener("click", (event) => { if (event.target === palette) closePalette(); });
paletteInput.addEventListener("input", () => { state.paletteIndex = 0; renderPalette(paletteInput.value); });
paletteInput.addEventListener("keydown", (event) => {
  const items = $$(".palette-item");
  if (event.key === "ArrowDown") state.paletteIndex = Math.min(state.paletteIndex + 1, items.length - 1);
  if (event.key === "ArrowUp") state.paletteIndex = Math.max(state.paletteIndex - 1, 0);
  if (event.key === "Enter" && items[state.paletteIndex]) {
    navigate(items[state.paletteIndex].dataset.paletteTool);
    closePalette();
  }
  if (event.key === "Escape") closePalette();
  if (["ArrowDown", "ArrowUp"].includes(event.key)) {
    event.preventDefault();
    renderPalette(paletteInput.value);
    $$(".palette-item")[state.paletteIndex]?.scrollIntoView({ block: "nearest" });
  }
});
$("#palette-results").addEventListener("click", (event) => {
  const item = event.target.closest("[data-palette-tool]");
  if (item) { navigate(item.dataset.paletteTool); closePalette(); }
});

// JSON
function jsonAction(action = "format") {
  const input = $("#json-input").value;
  const error = $("#json-error");
  error.classList.remove("show");
  if (!input.trim()) return;
  try {
    let parsed = JSON.parse(input);
    if (action === "sort") {
      const sortObject = (value) => {
        if (Array.isArray(value)) return value.map(sortObject);
        if (value && typeof value === "object") return Object.keys(value).sort().reduce((result, key) => {
          result[key] = sortObject(value[key]); return result;
        }, {});
        return value;
      };
      parsed = sortObject(parsed);
    }
    $("#json-output").value = JSON.stringify(parsed, null, action === "minify" ? 0 : 2);
    $("#json-status").textContent = `Valid · ${Array.isArray(parsed) ? `${parsed.length} items` : `${Object.keys(parsed || {}).length} keys`}`;
    addHistory("json", `${action[0].toUpperCase() + action.slice(1)}ed ${input.length} characters`);
  } catch (exception) {
    $("#json-status").textContent = "Invalid JSON";
    error.textContent = exception.message;
    error.classList.add("show");
  }
}
$("#json-input").addEventListener("input", () => {
  $("#json-input-size").textContent = `${new Blob([$("#json-input").value]).size} bytes`;
});
$$("[data-json-action]").forEach((button) => button.addEventListener("click", () => {
  $$("[data-json-action]").forEach((item) => item.classList.toggle("active", item === button));
  jsonAction(button.dataset.jsonAction);
}));

// JWT
function decodeBase64URL(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  return decodeURIComponent(atob(normalized).split("").map((character) => `%${character.charCodeAt(0).toString(16).padStart(2, "0")}`).join(""));
}
$("#jwt-input").addEventListener("input", () => {
  const token = $("#jwt-input").value.trim();
  if (!token) return;
  try {
    const [header, payload] = token.split(".");
    const headerData = JSON.parse(decodeBase64URL(header));
    const payloadData = JSON.parse(decodeBase64URL(payload));
    $("#jwt-header").textContent = JSON.stringify(headerData, null, 2);
    $("#jwt-payload").textContent = JSON.stringify(payloadData, null, 2);
    const meta = [];
    if (headerData.alg) meta.push(["Algorithm", headerData.alg]);
    if (payloadData.iss) meta.push(["Issuer", payloadData.iss]);
    if (payloadData.iat) meta.push(["Issued", new Date(payloadData.iat * 1000).toLocaleString()]);
    if (payloadData.exp) meta.push(["Expires", `${new Date(payloadData.exp * 1000).toLocaleString()} · ${payloadData.exp * 1000 > Date.now() ? "Active" : "Expired"}`]);
    $("#jwt-meta").innerHTML = meta.map(([label, value]) => `<div class="meta-chip"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`).join("");
    addHistory("jwt", "Decoded token metadata");
  } catch {
    $("#jwt-header").textContent = "Invalid token header";
    $("#jwt-payload").textContent = "Invalid token payload";
    $("#jwt-meta").innerHTML = "";
  }
});

// Codec
$$("[data-codec]").forEach((button) => button.addEventListener("click", () => {
  state.codec = button.dataset.codec;
  $$("[data-codec]").forEach((item) => item.classList.toggle("active", item === button));
}));
$$("[data-direction]").forEach((button) => button.addEventListener("click", () => {
  state.direction = button.dataset.direction;
  $$("[data-direction]").forEach((item) => item.classList.toggle("active", item === button));
}));
function runCodec() {
  const value = $("#codec-input").value;
  const error = $("#codec-error");
  error.classList.remove("show");
  try {
    let result;
    if (state.codec === "url") result = state.direction === "encode" ? encodeURIComponent(value) : decodeURIComponent(value);
    else if (state.direction === "encode") result = btoa(unescape(encodeURIComponent(value)));
    else result = decodeURIComponent(escape(atob(value)));
    $("#codec-output").value = result;
    addHistory("base64", `${state.direction}d ${value.length} characters`);
  } catch (exception) {
    error.textContent = `Unable to ${state.direction}: ${exception.message}`;
    error.classList.add("show");
  }
}
$("#run-codec").addEventListener("click", runCodec);
$("#swap-codec").addEventListener("click", () => {
  [$("#codec-input").value, $("#codec-output").value] = [$("#codec-output").value, $("#codec-input").value];
  state.direction = state.direction === "encode" ? "decode" : "encode";
  $$("[data-direction]").forEach((item) => item.classList.toggle("active", item.dataset.direction === state.direction));
});

// Regex
function runRegex() {
  const pattern = $("#regex-pattern").value;
  const flags = $("#regex-flags").value;
  const text = $("#regex-text").value;
  const error = $("#regex-error");
  error.classList.remove("show");
  if (!pattern) return;
  const start = performance.now();
  try {
    const safeFlags = flags.includes("g") ? flags : `${flags}g`;
    const expression = new RegExp(pattern, safeFlags);
    const matches = [...text.matchAll(expression)].slice(0, 500);
    let highlighted = "";
    let cursor = 0;
    matches.forEach((match) => {
      highlighted += escapeHTML(text.slice(cursor, match.index));
      highlighted += `<mark>${escapeHTML(match[0] || " ")}</mark>`;
      cursor = match.index + match[0].length;
    });
    highlighted += escapeHTML(text.slice(cursor));
    $("#regex-highlight").innerHTML = highlighted || "No matches.";
    $("#match-count").textContent = `${matches.length} match${matches.length === 1 ? "" : "es"}`;
    $("#regex-time").textContent = `${(performance.now() - start).toFixed(2)} ms`;
    $("#match-list").innerHTML = matches.slice(0, 100).map((match, index) => `<div class="match-row"><span>#${index + 1}</span><code>${escapeHTML(match[0])}</code><span>index ${match.index}</span></div>`).join("");
    addHistory("regex", `Found ${matches.length} matches`);
  } catch (exception) {
    error.textContent = exception.message;
    error.classList.add("show");
  }
}
["regex-pattern", "regex-flags", "regex-text"].forEach((id) => $(`#${id}`).addEventListener("input", runRegex));

// Timestamp
function tick() { $("#live-timestamp").textContent = Math.floor(Date.now() / 1000); }
tick(); setInterval(tick, 1000);
$("#convert-unix").addEventListener("click", () => {
  const raw = Number($("#unix-input").value);
  if (!Number.isFinite(raw)) return;
  const date = new Date(raw < 1e12 ? raw * 1000 : raw);
  $("#unix-output").innerHTML = `<strong>${escapeHTML(date.toLocaleString())}</strong><br>UTC: ${escapeHTML(date.toUTCString())}<br>ISO: ${escapeHTML(date.toISOString())}`;
  addHistory("timestamp", "Converted Unix timestamp");
});
$("#convert-date").addEventListener("click", () => {
  const date = new Date($("#date-input").value);
  if (Number.isNaN(date.getTime())) return;
  $("#date-output").innerHTML = `<strong>${Math.floor(date.getTime() / 1000)}</strong> seconds<br>${date.getTime()} milliseconds<br>${escapeHTML(date.toISOString())}`;
  addHistory("timestamp", "Converted date to Unix time");
});

// UUID
function generateUUIDs() {
  const count = Math.min(100, Math.max(1, Number($("#uuid-count").value) || 1));
  const uppercase = $("#uuid-uppercase").checked;
  const hyphens = $("#uuid-hyphens").checked;
  const values = Array.from({ length: count }, () => crypto.randomUUID()).map((value) => {
    let result = hyphens ? value : value.replaceAll("-", "");
    return uppercase ? result.toUpperCase() : result;
  });
  $("#uuid-output").textContent = values.join("\n");
  addHistory("uuid", `Generated ${count} UUID${count === 1 ? "" : "s"}`);
}
$("#generate-uuid").addEventListener("click", generateUUIDs);
generateUUIDs();

// Hash
async function generateHash() {
  const input = new TextEncoder().encode($("#hash-input").value);
  const algorithm = $("#hash-algorithm").value;
  const digest = await crypto.subtle.digest(algorithm, input);
  $("#hash-output").textContent = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  addHistory("hash", `Generated ${algorithm} digest`);
}
$("#generate-hash").addEventListener("click", generateHash);

// Text lab
function words(value) {
  return value.trim().split(/\s+/).filter(Boolean);
}
function updateTextStats() {
  const value = $("#text-input").value;
  const wordCount = words(value).length;
  $("#stat-chars").textContent = value.length;
  $("#stat-words").textContent = wordCount;
  $("#stat-lines").textContent = value ? value.split("\n").length : 0;
  $("#stat-reading").textContent = `${Math.max(0, Math.ceil(wordCount / 220))} min`;
}
function toSeparated(value, separator) {
  return value.trim().replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[^a-zA-Z0-9]+/g, " ").trim().split(/\s+/).map((item) => item.toLowerCase()).join(separator);
}
$("#text-input").addEventListener("input", updateTextStats);
$$("[data-text-action]").forEach((button) => button.addEventListener("click", () => {
  const input = $("#text-input");
  const value = input.value;
  const action = button.dataset.textAction;
  if (action === "upper") input.value = value.toUpperCase();
  if (action === "lower") input.value = value.toLowerCase();
  if (action === "title") input.value = value.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
  if (action === "camel") {
    const separated = toSeparated(value, " ").split(" ");
    input.value = separated.map((item, index) => index ? item[0]?.toUpperCase() + item.slice(1) : item).join("");
  }
  if (action === "snake") input.value = toSeparated(value, "_");
  if (action === "kebab") input.value = toSeparated(value, "-");
  if (action === "trim") input.value = value.split("\n").map((line) => line.trim()).join("\n");
  if (action === "dedupe") input.value = [...new Set(value.split("\n"))].join("\n");
  updateTextStats();
  addHistory("text", `Applied ${button.textContent}`);
}));

// Diff using LCS
function createDiff(left, right) {
  const a = left.split("\n"), b = right.split("\n");
  const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    matrix[i][j] = a[i] === b[j] ? matrix[i + 1][j + 1] + 1 : Math.max(matrix[i + 1][j], matrix[i][j + 1]);
  }
  const result = []; let i = 0, j = 0, leftLine = 1, rightLine = 1;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) result.push({ type: "same", value: a[i++], left: leftLine++, right: rightLine++ }), j++;
    else if (j < b.length && (i === a.length || matrix[i][j + 1] >= matrix[i + 1][j])) result.push({ type: "added", value: b[j++], right: rightLine++ });
    else result.push({ type: "removed", value: a[i++], left: leftLine++ });
  }
  return result;
}
$("#run-diff").addEventListener("click", () => {
  const diff = createDiff($("#diff-left").value, $("#diff-right").value);
  const added = diff.filter((line) => line.type === "added").length;
  const removed = diff.filter((line) => line.type === "removed").length;
  $("#diff-summary").innerHTML = `<span class="diff-chip add">+${added} added</span><span class="diff-chip remove">−${removed} removed</span><span class="diff-chip">${diff.length - added - removed} unchanged</span>`;
  $("#diff-output").innerHTML = diff.map((line) => `<div class="diff-line ${line.type}"><span>${line.left || ""}</span><span>${line.right || ""}</span><code>${line.type === "added" ? "+ " : line.type === "removed" ? "− " : "  "}${escapeHTML(line.value)}</code></div>`).join("");
  addHistory("diff", `Compared ${diff.length} lines`);
});

// Samples
const samples = {
  json: '{"project":"DevDeck","version":1,"features":["format","validate","sort"],"settings":{"private":true,"theme":"dark"}}',
  regex: { pattern: "\\b[\\w.%+-]+@[\\w.-]+\\.[A-Za-z]{2,}\\b", text: "Contact alex@example.com or support@devdeck.tools for help.\nInvalid: user@localhost" }
};
$$("[data-sample]").forEach((button) => button.addEventListener("click", () => {
  if (button.dataset.sample === "json") { $("#json-input").value = samples.json; $("#json-input").dispatchEvent(new Event("input")); jsonAction(); }
  if (button.dataset.sample === "regex") { $("#regex-pattern").value = samples.regex.pattern; $("#regex-text").value = samples.regex.text; runRegex(); }
}));

// Generic copy and clear
$$("[data-copy-target]").forEach((button) => button.addEventListener("click", () => {
  const element = $(`#${button.dataset.copyTarget}`);
  copyText("value" in element ? element.value : element.textContent);
}));
$$("[data-copy-output]").forEach((button) => button.addEventListener("click", () => {
  const page = button.closest(".tool-page");
  const output = page.querySelector("textarea[readonly], pre");
  copyText(output?.value || output?.textContent);
}));
$$("[data-clear]").forEach((button) => button.addEventListener("click", () => {
  const page = button.closest(".tool-page");
  $$("textarea", page).forEach((area) => { area.value = ""; });
  toast("Editor cleared");
}));

// Snippets
function saveSnippets() {
  localStorage.setItem("devdeck-snippets", JSON.stringify(state.snippets));
  $("#snippet-count").textContent = state.snippets.length;
  renderSnippets();
}
function renderSnippets() {
  const query = $("#snippet-search").value.toLowerCase();
  const language = $("#snippet-filter").value;
  const filtered = state.snippets.filter((snippet) => (!language || snippet.language === language) && `${snippet.title} ${snippet.language} ${snippet.tags} ${snippet.content}`.toLowerCase().includes(query));
  const grid = $("#snippet-grid");
  grid.innerHTML = filtered.length ? filtered.map((snippet) => `
    <article class="snippet-card">
      <div class="snippet-card-head"><div><h3>${escapeHTML(snippet.title)}</h3><small>${escapeHTML(snippet.language || "Text")}</small></div></div>
      <pre>${escapeHTML(snippet.content)}</pre>
      <div class="snippet-tags">${snippet.tags.split(",").filter(Boolean).map((tag) => `<span>${escapeHTML(tag.trim())}</span>`).join("")}</div>
      <div class="snippet-actions"><button data-snippet-copy="${snippet.id}">Copy</button><button data-snippet-edit="${snippet.id}">Edit</button><button data-snippet-delete="${snippet.id}">Delete</button></div>
    </article>`).join("") : '<div class="empty-state"><span>▤</span><p>No snippets found. Save one you use often.</p></div>';
  const languages = [...new Set(state.snippets.map((snippet) => snippet.language).filter(Boolean))].sort();
  const current = $("#snippet-filter").value;
  $("#snippet-filter").innerHTML = '<option value="">All languages</option>' + languages.map((item) => `<option ${item === current ? "selected" : ""}>${escapeHTML(item)}</option>`).join("");
}
function openSnippetModal(snippet = {}) {
  $("#snippet-id").value = snippet.id || "";
  $("#snippet-title").value = snippet.title || "";
  $("#snippet-language").value = snippet.language || "";
  $("#snippet-tags").value = snippet.tags || "";
  $("#snippet-content").value = snippet.content || "";
  $("#snippet-modal-title").textContent = snippet.id ? "Edit snippet" : "New snippet";
  $("#snippet-modal").classList.add("open");
  $("#snippet-modal").setAttribute("aria-hidden", "false");
  setTimeout(() => $("#snippet-title").focus(), 30);
}
function closeSnippetModal() {
  $("#snippet-modal").classList.remove("open");
  $("#snippet-modal").setAttribute("aria-hidden", "true");
}
$("#new-snippet").addEventListener("click", () => openSnippetModal());
$$(".modal-close").forEach((button) => button.addEventListener("click", closeSnippetModal));
$("#snippet-modal").addEventListener("click", (event) => { if (event.target === $("#snippet-modal")) closeSnippetModal(); });
$("#snippet-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const id = $("#snippet-id").value || crypto.randomUUID();
  const snippet = { id, title: $("#snippet-title").value, language: $("#snippet-language").value, tags: $("#snippet-tags").value, content: $("#snippet-content").value, updated: Date.now() };
  const index = state.snippets.findIndex((item) => item.id === id);
  if (index >= 0) state.snippets[index] = snippet; else state.snippets.unshift(snippet);
  saveSnippets(); closeSnippetModal(); toast("Snippet saved");
});
$("#snippet-grid").addEventListener("click", (event) => {
  const copy = event.target.closest("[data-snippet-copy]");
  const edit = event.target.closest("[data-snippet-edit]");
  const remove = event.target.closest("[data-snippet-delete]");
  const id = copy?.dataset.snippetCopy || edit?.dataset.snippetEdit || remove?.dataset.snippetDelete;
  const snippet = state.snippets.find((item) => item.id === id);
  if (copy) copyText(snippet.content);
  if (edit) openSnippetModal(snippet);
  if (remove && confirm(`Delete "${snippet.title}"?`)) { state.snippets = state.snippets.filter((item) => item.id !== id); saveSnippets(); toast("Snippet deleted"); }
});
$("#snippet-search").addEventListener("input", renderSnippets);
$("#snippet-filter").addEventListener("change", renderSnippets);

// Import/export
$("#export-data").addEventListener("click", () => {
  const data = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), snippets: state.snippets, history: state.history }, null, 2);
  const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url; link.download = `devdeck-backup-${new Date().toISOString().slice(0, 10)}.json`; link.click();
  URL.revokeObjectURL(url); toast("Backup exported");
});
$("#import-data").addEventListener("change", async (event) => {
  try {
    const data = JSON.parse(await event.target.files[0].text());
    if (Array.isArray(data.snippets)) state.snippets = data.snippets;
    if (Array.isArray(data.history)) state.history = data.history;
    saveSnippets(); saveHistory(); toast("Backup imported");
  } catch { toast("Invalid backup file"); }
  event.target.value = "";
});
$("#clear-history").addEventListener("click", () => { state.history = []; saveHistory(); toast("History cleared"); });

// Keyboard shortcuts
document.addEventListener("keydown", (event) => {
  const command = event.ctrlKey || event.metaKey;
  if (command && event.key.toLowerCase() === "k") { event.preventDefault(); openPalette(); }
  if (event.key === "Escape") { closePalette(); closeSnippetModal(); }
  if (command && event.key === "Enter") {
    event.preventDefault();
    const actions = { json: () => jsonAction($("[data-json-action].active")?.dataset.jsonAction), base64: runCodec, regex: runRegex, uuid: generateUUIDs, hash: generateHash };
    actions[state.currentTool]?.();
  }
  if (command && event.shiftKey && event.key.toLowerCase() === "c") {
    const page = $(`.tool-page[data-page="${state.currentTool}"]`);
    const output = page?.querySelector("textarea[readonly], pre");
    if (output) { event.preventDefault(); copyText(output.value || output.textContent); }
  }
  if (command && event.shiftKey && event.key.toLowerCase() === "x") {
    const page = $(`.tool-page[data-page="${state.currentTool}"]`);
    if (page) { event.preventDefault(); $$("textarea", page).forEach((area) => { area.value = ""; }); toast("Current tool cleared"); }
  }
});

renderHistory();
saveSnippets();
navigate(location.hash.slice(1) || "home", false);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
