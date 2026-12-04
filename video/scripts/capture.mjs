// Records the site footage for the launch video, one shot after another, and converts it for Remotion.
// Usage: start the site preview from the repo root (npm run build && npx vite preview --port 4173 --strictPort),
// then run `npm run capture` here (or `npm run video:capture` from the repo root). Optional argument: base URL.
// Output: public/capture.mp4 (1920×1080, 30 fps), plus out/capture/raw.webm and one still per shot for checking.
import { chromium } from "@playwright/test"; // resolved from the site's node_modules
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.argv[2] ?? "http://localhost:4173";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "out", "capture");
const W = 1920;
const H = 1080;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: 1, // recordVideo encodes at `size`; a 2x scale only slows the capture
  colorScheme: "dark", // the site has one dark theme only
  reducedMotion: "no-preference", // the site gates motion behind this query
  recordVideo: { dir: OUT, size: { width: W, height: H } },
});

// Keep analytics out of the capture; this does not change the site.
await context.route(/googletagmanager\.com|google-analytics\.com/, (r) => r.abort());

// Headless Chromium draws no pointer, so add a soft dot that follows the mouse.
await context.addInitScript(() => {
  addEventListener("DOMContentLoaded", () => {
    const dot = document.createElement("div");
    dot.setAttribute("aria-hidden", "true");
    Object.assign(dot.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: "22px",
      height: "22px",
      margin: "-11px 0 0 -11px",
      borderRadius: "50%",
      background: "rgba(255,255,255,.92)",
      boxShadow: "0 2px 10px rgba(0,0,0,.45)",
      pointerEvents: "none",
      zIndex: "2147483647",
      transition: "transform 120ms ease",
      transform: "translate(-100px,-100px)",
    });
    document.body.appendChild(dot);
    let x = -100;
    let y = -100;
    addEventListener("mousemove", (e) => {
      x = e.clientX;
      y = e.clientY;
      dot.style.transform = `translate(${x}px,${y}px)`;
    });
    addEventListener("mousedown", () => (dot.style.transform = `translate(${x}px,${y}px) scale(.7)`));
    addEventListener("mouseup", () => (dot.style.transform = `translate(${x}px,${y}px)`));
  });
});

const page = await context.newPage();
const t0 = Date.now();
const log = (shot) => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(6)}s  ${shot}`);
const wait = (ms) => page.waitForTimeout(ms);
let mouse = { x: W / 2, y: H / 2 };

async function moveTo(locator, steps = 28) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error(`No box for ${locator}`);
  const to = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(to.x, to.y, { steps });
  mouse = to;
}
async function click(locator) {
  await moveTo(locator);
  await wait(250);
  await page.mouse.down();
  await page.mouse.up();
}
// Scroll at a steady speed (px per second), frame by frame, so the motion reads as smooth.
async function scrollBy(px, pxPerSec = 80) {
  await page.evaluate(
    ([dist, speed]) =>
      new Promise((done) => {
        const start = scrollY;
        const ms = (Math.abs(dist) / speed) * 1000;
        const s = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - s) / ms);
          scrollTo(0, start + dist * k);
          k < 1 ? requestAnimationFrame(step) : done();
        };
        requestAnimationFrame(step);
      }),
    [px, pxPerSec],
  );
}
async function go(hash) {
  await page.goto(`${BASE}/${hash}`, { waitUntil: "networkidle" });
  await page.mouse.move(mouse.x, mouse.y);
}
const still = (name) => page.screenshot({ path: join(OUT, `${name}.png`) });

// 0:00–0:05 — Hook on the Start hero.
log("01 hook · Start");
await go("#/");
await wait(800);
await still("01-start");
await wait(4200);

// 0:05–0:12 — Roles via the top nav.
log("02 nav → Roles");
await click(page.getByRole("navigation").getByRole("link", { name: "Roles", exact: true }).first());
await page.waitForURL(/#\/roles/);
await wait(900);
const tabs = page.getByRole("tablist", { name: "Role archetypes" }).getByRole("tab");
await tabs.first().scrollIntoViewIfNeeded();
await scrollBy(-120, 400); // leave room above the picker
await moveTo(tabs.first());
await still("02-roles");
await wait(2500);

// 0:12–0:20 — Step through the three roles.
log("03 roles · tabs");
const roleCount = await tabs.count();
for (let i = 0; i < roleCount; i++) {
  await click(tabs.nth(i));
  await wait(1800);
}
await still("03-roles-tabs");

// 0:20–0:32 — Plan, Track A month view, slow scroll.
log("04 nav → Plan");
await click(page.getByRole("navigation").getByRole("link", { name: "Plan", exact: true }).first());
await page.waitForURL(/#\/plan/);
await wait(1200);
await still("04-plan");
// Hover Track B, then choose Track A (working designer).
await moveTo(page.getByText("I'm starting out", { exact: true }));
await wait(1000);
await click(page.getByText("I'm a working designer", { exact: true }));
await wait(1500);
// If the pick needs a role first, fall back to the Track A month view.
if (!(await page.getByText(/Key topics to cover/).count())) await go("#/plan/a/pde/m1");
await wait(600);
await still("04b-plan-track-a");
await scrollBy(600, 80);

// 0:32–0:44 — Tick one topic; the ticked count and the month bar update.
log("05 plan · tick topic");
const topics = page.getByText(/Key topics to cover/).first();
await topics.scrollIntoViewIfNeeded();
await scrollBy(-160, 400);
const topic = page.locator("label:has(input[type=checkbox])").first();
await click(topic);
await wait(1200);
await still("05-ticked");
const monthTabs = page.locator("[role=tablist]").first();
if (await monthTabs.count()) await moveTo(monthTabs, 20);
await wait(2500);

// 0:44–0:54 — Library, Frontend roadmap.
log("06 Library · frontend");
await click(page.getByRole("navigation").getByRole("link", { name: "Library", exact: true }).first());
await page.waitForURL(/#\/library/);
await go("#/library/roadmaps/frontend");
await wait(1500);
await still("06-library");
await scrollBy(500, 90);
await wait(1500);

// 0:54–1:04 — My progress, open the share card.
log("07 My progress · share");
await go("#/progress");
await wait(1200);
const share = page.getByRole("button", { name: /Share my progress/ });
if (await share.count()) {
  await click(share.first());
  await wait(1500);
}
await still("07-progress");
await wait(3500);

// 1:04–1:12 — Back to the Start hero for the close.
log("08 close · Start");
await go("#/");
await wait(800);
await still("08-close");
await wait(5000);
log("end");

await context.close();
await browser.close();

const video = readdirSync(OUT).find((f) => f.endsWith(".webm"));
if (video) renameSync(join(OUT, video), join(OUT, "raw.webm"));
// Constant 30 fps with frequent keyframes, so Remotion can seek it precisely.
const mp4 = join(ROOT, "public", "capture.mp4");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(OUT, "raw.webm"), "-r", "30", "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p", "-g", "15", "-an", mp4]);
console.log(`Saved ${mp4}`);
