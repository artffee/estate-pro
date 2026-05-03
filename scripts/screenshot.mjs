import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const OUT_DIR = fileURLToPath(new URL("../screenshots/", import.meta.url));
if (!existsSync(OUT_DIR)) await mkdir(OUT_DIR, { recursive: true });
const out = (name) => path.join(OUT_DIR, name);

// Try to find an installed Chrome on Windows; fall back to bundled chromium download.
const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`,
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
];
let executablePath;
for (const p of candidates) {
  if (p && existsSync(p)) {
    executablePath = p;
    break;
  }
}
if (!executablePath) {
  console.log("No system Chrome found; downloading sparticuz chromium…");
  executablePath = await chromium.executablePath();
}
console.log("Using browser:", executablePath);

const browser = await puppeteer.launch({
  headless: "new",
  executablePath,
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--hide-scrollbars"],
  defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 1 },
});

try {
  const page = await browser.newPage();
  page.on("pageerror", (err) => console.log("[pageerror]", err.message));

  console.log("→ http://localhost:3000");
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle0", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1500)); // settle fonts + lazy images

  // Full page
  await page.screenshot({
    path: out("01-full-page.png"),
    fullPage: true,
  });
  console.log("✓ 01-full-page.png");

  // Above-the-fold
  await page.screenshot({
    path: out("02-hero.png"),
    fullPage: false,
  });
  console.log("✓ 02-hero.png");

  // Section snapshots
  const sections = [
    { id: "features", file: "03-features.png" },
    { id: "showcase", file: "04-showcase.png" },
    { id: "pipeline", file: "05-pipeline.png" },
    { id: "pricing", file: "06-pricing.png" },
    { id: "faq", file: "07-faq.png" },
  ];
  for (const s of sections) {
    const ok = await page.evaluate((id) => {
      const el = document.getElementById(id);
      if (!el) return false;
      el.scrollIntoView({ behavior: "instant", block: "start" });
      window.scrollBy(0, -64); // account for sticky nav
      return true;
    }, s.id);
    if (!ok) {
      console.log(`! #${s.id} not found`);
      continue;
    }
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: out(s.file), fullPage: false });
    console.log(`✓ ${s.file}`);
  }

  // Mobile
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({
    path: out("08-mobile.png"),
    fullPage: true,
  });
  console.log("✓ 08-mobile.png");
} finally {
  await browser.close();
}
console.log("\nAll screenshots saved to /screenshots/");
