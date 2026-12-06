/**
 * Real-browser keyboard checks: drives headless Chrome through the DevTools Protocol, presses real keys
 * on the built Storybook stories (light and dark themes) and checks focus and ARIA state.
 *
 * Usage: npm run storybook:build && npm run test:keyboard
 * Needs a local Chrome/Chromium (set CHROME_BIN to override the executable). No extra dependencies.
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";

const ROOT = resolve(process.argv[2] ?? "storybook-static");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([.][.][/\\])+/, "");
  try {
    const body = await readFile(join(ROOT, path.endsWith("/") ? `${path}index.html` : path));
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const BASE = `http://127.0.0.1:${server.address().port}/iframe.html?viewMode=story&id=`;

const PORT = 9333;
const chrome = spawn(process.env.CHROME_BIN ?? "google-chrome", [
  "--headless=new", "--no-sandbox", "--disable-gpu", `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "cdp-"))}`, "--window-size=1000,700", "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expr) => (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;

const KEYS = {
  Tab: [9, "Tab"], Enter: [13, "Enter", "\r"], Escape: [27, "Escape"], " ": [32, "Space", " "],
  ArrowLeft: [37, "ArrowLeft"], ArrowUp: [38, "ArrowUp"], ArrowRight: [39, "ArrowRight"], ArrowDown: [40, "ArrowDown"],
  Home: [36, "Home"], End: [35, "End"], PageUp: [33, "PageUp"], PageDown: [34, "PageDown"],
};
async function press(key, { shift = false } = {}) {
  const [code, codeName, text] = KEYS[key] ?? [key.toUpperCase().charCodeAt(0), `Key${key.toUpperCase()}`, key];
  const modifiers = shift ? 8 : 0;
  await send("Input.dispatchKeyEvent", { type: "keyDown", key, code: codeName, windowsVirtualKeyCode: code, modifiers, text });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key, code: codeName, windowsVirtualKeyCode: code, modifiers });
  await sleep(120);
}
async function type(text) { for (const ch of text) await send("Input.dispatchKeyEvent", { type: "char", text: ch }); await sleep(150); }
async function open(story, theme = "light") {
  await send("Page.navigate", { url: `${BASE}${story}&globals=theme:${theme}` });
  for (let i = 0; i < 50; i++) { await sleep(150); if (await evaluate(`!!document.querySelector('#storybook-root > *')`)) break; }
  await sleep(300);
}
const focus = async (sel) => { const ok = await evaluate(`(() => { const el = document.querySelector('#storybook-root').querySelector(${JSON.stringify(sel)}); el && el.focus(); return !!el; })()`); if (!ok) throw new Error('not found: ' + sel); await sleep(80); return ok; };
const active = (prop = "textContent") => evaluate(`(() => { const a = document.activeElement; if (!a || a === document.body) return "<body>"; return ${JSON.stringify(prop)} === "textContent" ? a.textContent.trim().slice(0, 60) : a.getAttribute(${JSON.stringify(prop)}); })()`);
const q = (expr) => evaluate(expr);

const results = [];
const check = (name, cond, detail) => { results.push({ name, ok: !!cond, detail }); };

await send("Page.enable"); await send("Runtime.enable");

for (const theme of ["light", "dark"]) {
  const T = (n) => `[${theme}] ${n}`;

  // Tabs: arrows move + select (automatic), Home/End, disabled tab skipped
  await open("molecules-tabs--playground", theme);
  await focus('[role="tab"][aria-selected="true"]');
  await press("ArrowRight");
  check(T("Tabs ArrowRight selects next"), (await active()) === "Rooms" && (await active("aria-selected")) === "true", await active());
  await press("End");
  check(T("Tabs End skips disabled last tab"), (await active()) === "Policies", await active());
  await press("Home");
  check(T("Tabs Home"), (await active()) === "Overview", await active());

  // Accordion: Enter toggles, ArrowDown moves between headers
  await open("molecules-accordion--playground", theme);
  await focus(".ds-accordion button");
  await press("Enter");
  check(T("Accordion Enter expands"), (await active("aria-expanded")) === "true");
  await press("ArrowDown");
  check(T("Accordion ArrowDown next header"), (await active()).startsWith("When will"), await active());

  // RadioGroup: arrows move checked radio (native)
  await open("atoms-radio--group", theme);
  await focus('input[type="radio"]:checked');
  await press("ArrowDown");
  check(T("RadioGroup ArrowDown checks next"), await q(`document.activeElement.checked && document.activeElement.closest('label').textContent.trim()==='Suite'`), await active("value"));

  // SegmentedControl: roving radios
  await open("molecules-segmented-control--playground", theme);
  await focus('[role="radio"][aria-checked="true"]');
  await press("ArrowRight");
  check(T("SegmentedControl ArrowRight selects"), (await active("aria-checked")) === "true" && (await active()) === "Month", await active());

  // Rating
  await open("molecules-rating--playground", theme);
  await focus('[role="radio"][tabindex="0"]');
  const before = await active("aria-label");
  await press("ArrowRight");
  check(T("Rating ArrowRight increases"), (await active("aria-label")) !== before && (await active("aria-checked")) === "true", `${before} -> ${await active("aria-label")}`);

  // NumberStepper
  await open("molecules-number-stepper--playground", theme);
  await focus('[role="spinbutton"]');
  await press("ArrowUp");
  check(T("NumberStepper ArrowUp"), (await active("aria-valuenow")) === "3", await active("aria-valuenow"));

  // DropdownMenu: Enter opens, ArrowDown moves, Escape closes and refocuses trigger
  await open("molecules-dropdown-menu--playground", theme);
  await focus("button");
  await press("Enter");
  check(T("DropdownMenu opens with focus on a menuitem"), (await active("role")) === "menuitem", await active());
  await press("ArrowDown");
  const second = await active();
  check(T("DropdownMenu ArrowDown"), (await active("role")) === "menuitem", second);
  await press("Escape");
  check(T("DropdownMenu Escape returns focus to trigger"), (await q(`!document.querySelector('[role="menu"]')`)) && (await active("aria-haspopup")) !== null, await active());

  // Popover: Enter opens and moves focus into the panel; Escape returns focus
  await open("molecules-popover--with-form", theme);
  await focus("button");
  await press("Enter");
  check(T("Popover Enter moves focus into panel"), await q(`!!document.activeElement.closest('[role="dialog"]')`), await active());
  await press("Escape");
  check(T("Popover Escape returns focus to trigger"), (await active()) === "Rename", await active());

  // Modal: opens with focus inside, Tab is trapped, Escape closes and returns focus
  await open("organisms-modal--playground", theme);
  await focus("button");
  await press("Enter");
  check(T("Modal opens with focus inside dialog"), await q(`!!document.activeElement.closest('[role="dialog"]')`), await active());
  for (let i = 0; i < 6; i++) await press("Tab");
  check(T("Modal Tab stays trapped"), await q(`!!document.activeElement.closest('[role="dialog"]')`), await active());
  await press("Escape");
  check(T("Modal Escape closes and restores focus"), (await q(`!document.querySelector('[role="dialog"]')`)) && (await active()) === "Open modal", await active());

  // Combobox: type filters, ArrowDown + Enter selects
  await open("organisms-combobox--playground", theme);
  await focus('[role="combobox"]');
  await type("lis");
  await press("ArrowDown");
  await press("Enter");
  check(T("Combobox type + Enter selects"), (await q(`document.querySelector('[role="combobox"]').value`)) === "Lisbon", await q(`document.querySelector('[role="combobox"]').value`));

  // Calendar grid: arrows move focus between days
  await open("organisms-date-picker--standalone-calendar", theme);
  await focus('[role="gridcell"] [tabindex="0"], [role="grid"] [tabindex="0"]');
  const d0 = await active();
  await press("ArrowRight");
  const d1 = await active();
  await press("ArrowDown");
  const d2 = await active();
  check(T("Calendar arrows move by day and week"), Number(d1) === Number(d0) + 1 && Number(d2) === Number(d1) + 7, `${d0} -> ${d1} -> ${d2}`);

  // CommandPalette: filter + Enter runs, closes
  await open("organisms-command-palette--initially-open", theme);
  check(T("CommandPalette input focused on open"), (await active("role")) === "combobox", await active("role"));
  await type("save");
  await press("Enter");
  check(T("CommandPalette Enter runs and closes"), await q(`!document.querySelector('[role="dialog"]')`));

  // Slider: arrows on the carousel region
  await open("organisms-slider--playground", theme);
  await focus('[aria-roledescription="carousel"]');
  await press("ArrowRight");
  check(T("Slider ArrowRight next slide"), await q(`[...document.querySelectorAll('[aria-roledescription="slide"]')].find(s=>!s.hasAttribute('aria-hidden'))?.getAttribute('aria-label')==='2 of 7'`));
  await press("End");
  check(T("Slider End last slide"), await q(`[...document.querySelectorAll('[aria-roledescription="slide"]')].find(s=>!s.hasAttribute('aria-hidden'))?.getAttribute('aria-label')==='7 of 7'`));

  // Wizard: Tab reaches Next, Enter advances
  await open("organisms-wizard--playground", theme);
  await evaluate(`[...document.querySelectorAll("#storybook-root button")].find(b=>b.textContent.trim()==="Next").focus()`);
  await press("Enter");
  check(T("Wizard Enter on Next advances"), await q(`document.querySelector('[aria-current="step"]')?.textContent.includes('Profile')`));

  // Focus ring visible on keyboard focus (real :focus-visible)
  await open("atoms-button--variants", theme);
  await focus("button");
  await press("Tab");
  const outline = await q(`getComputedStyle(document.activeElement).outlineStyle`);
  check(T("Button focus-visible outline on Tab"), outline && outline !== "none", outline);
}

ws.close(); chrome.kill(); server.close();
const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.ok ? "" : `  (${JSON.stringify(r.detail)})`}`);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
