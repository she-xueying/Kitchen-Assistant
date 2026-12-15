import { chromium } from "file:///home/z/.npm-global/lib/node_modules/playwright/index.mjs";
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto("file:///tmp/render/kitchen.html", { waitUntil: "load" });
await page.waitForTimeout(400);
for (const dish of ["麻婆豆腐", "白菜猪肉饺子", "糖醋里脊"]) {
  await page.locator(".recipe-card").filter({ hasText: dish }).click();
  await page.waitForTimeout(300);
  const t = await page.locator(".detail-title").innerText();
  const steps = await page.locator(".step-item").count();
  const imgs = await page.locator(".step-item img.step-img").count();
  const ings = await page.locator(".ing-table tbody tr").count();
  const cat = await page.locator(".tag.cat-tag").innerText();
  const amount = (await page.locator(".ing-table").innerText()).includes("克") || (await page.locator(".ing-table").innerText()).includes("瓷勺");
  console.log(`${dish}: 标题OK=${t.includes(dish)} 分类=${cat} 步骤=${steps} 配图=${imgs} 食材行=${ings} 用量量化=${amount}`);
}
await page.locator(".recipe-card").filter({ hasText: "麻婆豆腐" }).click();
await page.waitForTimeout(300);
await page.locator(".step-item").first().scrollIntoViewIfNeeded();
await page.screenshot({ path: "/tmp/appspots/06-mapo.png" });
await browser.close();
