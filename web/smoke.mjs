// Playwright smoke test: serve web/ with Vite, load Three.js + GSAP scene,
// fail on console/page errors, check canvas is non-blank, save screenshot,
// capture frames and encode a short clip with FFmpeg.
import { chromium } from "playwright";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

const STUDIO = "/workspace/3d-studio";
const URL = "http://127.0.0.1:5173/";
const vite = spawn("npx", ["vite", "--host", "127.0.0.1"], { cwd: STUDIO + "/web", stdio: "ignore" });
const errors = [];
try {
  for (let i = 0; i < 60; i++) { try { await fetch(URL); break; } catch { await new Promise(r => setTimeout(r, 500)); } }
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  await page.goto(URL, { waitUntil: "load" });
  await page.waitForFunction(() => window.__studio?.ready === true, null, { timeout: 20000 });
  await page.waitForTimeout(1000);

  const stats = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    const t = document.createElement("canvas"); t.width = c.width; t.height = c.height;
    const g = t.getContext("2d"); g.drawImage(c, 0, 0);
    const d = g.getImageData(0, 0, t.width, t.height).data; const set = new Set();
    for (let i = 0; i < d.length; i += 4 * 97) set.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    return { w: c.width, h: c.height, colors: set.size, webgl: !!c.getContext("webgl2") || !!c.getContext("webgl") };
  });
  await page.screenshot({ path: STUDIO + "/renders/studio_smoke_test.png" });

  // Frames -> clip
  const frames = STUDIO + "/renders/web_frames";
  rmSync(frames, { recursive: true, force: true }); mkdirSync(frames, { recursive: true });
  for (let i = 0; i < 48; i++) {
    await page.screenshot({ path: frames + "/f_" + String(i).padStart(3, "0") + ".png" });
    await page.waitForTimeout(1000 / 24);
  }
  await browser.close();
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "24", "-i", frames + "/f_%03d.png",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", STUDIO + "/renders/web_smoke_clip.mp4"]);
  rmSync(frames, { recursive: true, force: true });

  console.log("canvas", JSON.stringify(stats));
  if (stats.colors < 5) errors.push("canvas looks blank (" + stats.colors + " colors)");
  if (errors.length) { console.log("PLAYWRIGHT_SMOKE_FAIL\n" + errors.join("\n")); process.exitCode = 1; }
  else console.log("PLAYWRIGHT_SMOKE_OK: no console errors; screenshot + FFmpeg clip written");
} finally { vite.kill(); }
