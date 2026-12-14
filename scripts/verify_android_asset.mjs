// verify_android_asset.mjs — 验证 APK 内置 assets/index.html 在手机视口下的功能与布局
import { chromium } from "file:///home/z/.npm-global/lib/node_modules/playwright/index.mjs";

const BASE = "file:///home/z/my-project/scripts/android_app/assets/index.html";
const SHOTS = "/tmp/appshots";
const results = [];
const ok = (n) => { results.push(`PASS ${n}`); console.log(`PASS ${n}`); };
const fail = (n, e = "") => { results.push(`FAIL ${n} ${e}`); console.log(`FAIL ${n} ${e}`); };

const browser = await chromium.launch();
// 典型安卓手机视口（像素密度换算为 CSS 390x844）
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true, hasTouch: true, deviceScaleFactor: 3,
});
const page = await ctx.newPage();

try {
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForTimeout(500);

  // 1) 布局：上下分栏（手机媒体查询生效）
  const dir = await page.evaluate(() => getComputedStyle(document.querySelector(".app-shell")).flexDirection);
  dir === "column" ? ok("手机视口为上下分栏布局") : fail("布局方向", dir);
  const catVisible = await page.locator(".cat-btn").first().isVisible();
  catVisible ? ok("分类筛选条可见") : fail("分类条不可见");

  // 2) 核心功能：9 卡默认渲染 + 详情
  const cards = await page.locator(".recipe-card").count();
  cards === 9 ? ok("内置菜谱卡片 9 张") : fail("卡数", `got ${cards}`);
  const hero = await page.locator(".detail-hero").first().isVisible();
  hero ? ok("详情大图可见") : fail("详情大图不可见");
  const steps = await page.locator(".step-item").count();
  steps === 8 ? ok("红烧肉 8 步") : fail("步骤数", `got ${steps}`);

  // 3) 分类切换
  await page.locator(".cat-btn").filter({ hasText: "甜品" }).click();
  await page.waitForTimeout(300);
  const t = await page.locator(".detail-title").innerText();
  t.includes("双皮奶") ? ok("分类切换到双皮奶") : fail("分类切换", t);
  await page.locator(".cat-btn").filter({ hasText: "全部" }).click();
  await page.waitForTimeout(200);

  // 4) FR-04 上传 + 持久化（手机触屏下仍可用）
  await page.locator(".add-btn").tap();
  await page.waitForTimeout(300);
  await page.locator("#fName").fill("手机测试菜");
  await page.locator("#fCategory").selectOption("面食");
  await page.locator(".ing-row .input.name").first().fill("测试面粉");
  await page.locator(".ing-row .input.num").first().fill("300");
  await page.locator(".step-row .textarea").first().fill("和面、醒发、蒸熟。");
  await page.locator("#btnSave").tap();
  await page.waitForTimeout(300);
  const after = await page.locator(".recipe-card").count();
  after === 10 ? ok("手机端上传保存成功 (10 道)") : fail("上传保存", `got ${after}`);
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(400);
  const persist = await page.locator(".recipe-card").count();
  persist === 10 ? ok("重载后自定义菜谱持久 (10 道)") : fail("持久化", `got ${persist}`);

  await page.screenshot({ path: `${SHOTS}/android-mobile.png` });

  const fails = results.filter((r) => r.startsWith("FAIL")).length;
  console.log(`==== ${results.length - fails} PASS / ${fails} FAIL ====`);
  process.exit(fails ? 1 : 0);
} catch (e) {
  console.error("ERROR:", e && e.message);
  process.exit(1);
} finally {
  await browser.close();
}
