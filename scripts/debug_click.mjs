// debug_click.mjs — 诊断：JS 是否加载/水合、点击是否生效
import { chromium } from "file:///home/z/.npm-global/lib/node_modules/playwright/index.mjs";

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.on("pageerror", (e) => console.log("[pageerror]", String(e).slice(0, 300)));
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log(`[console.${m.type()}]`, m.text().slice(0, 300)); });
page.on("requestfailed", (r) => console.log("[reqfail]", r.url().slice(0, 120), r.failure()?.errorText));

await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

// React 是否接管 DOM（react 事件委托会在 root 上挂 __reactContainer）
const hyd = await page.evaluate(() => {
  const root = document.querySelector("main.app-shell")?.parentElement || document.body.firstElementChild;
  const keys = root ? Object.keys(root).filter(k => k.startsWith("__react")) : [];
  return { keys, buttons: document.querySelectorAll(".cat-btn").length, cards: document.querySelectorAll(".recipe-card").length };
});
console.log("hydration keys:", hyd.keys, "| cat-btn:", hyd.buttons, "| cards:", hyd.cards);

// 原生 DOM 点击“素菜”分类按钮
await page.evaluate(() => {
  const btns = [...document.querySelectorAll(".cat-btn")];
  const b = btns.find(x => x.textContent.includes("素菜"));
  b?.click();
});
await page.waitForTimeout(600);
const names = await page.locator(".recipe-card-name").allInnerTexts();
console.log("after native click 素菜 -> cards:", names.join(","));

// Playwright 点击对比
const btn = page.locator(".cat-btn", { hasText: "小吃" });
try {
  await btn.click({ timeout: 5000 });
  await page.waitForTimeout(600);
  const names2 = await page.locator(".recipe-card-name").allInnerTexts();
  console.log("after playwright click 小吃 -> cards:", names2.join(","));
} catch (e) {
  console.log("playwright click FAILED:", String(e).slice(0, 200));
}
await browser.close();
