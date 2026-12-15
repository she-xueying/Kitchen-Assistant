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

  // 2) 核心功能：37 卡默认渲染 + 详情
  const cards = await page.locator(".recipe-card").count();
  cards === 37 ? ok("内置菜谱卡片 37 张") : fail("卡数", `got ${cards}`);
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
  await page.locator("#fCategory").selectOption("主食");
  await page.locator(".ing-row .input.name").first().fill("测试面粉");
  await page.locator(".ing-row .input.num").first().fill("300");
  await page.locator(".step-row .textarea").first().fill("和面、醒发、蒸熟。");
  await page.locator("#btnSave").tap();
  await page.waitForTimeout(300);
  const after = await page.locator(".recipe-card").count();
  after === 38 ? ok("手机端上传保存成功 (38 道)") : fail("上传保存", `got ${after}`);
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(400);
  const persist = await page.locator(".recipe-card").count();
  persist === 38 ? ok("重载后自定义菜谱持久 (38 道)") : fail("持久化", `got ${persist}`);

  // 5) V1.4：分类条含主食、无面食
  const cats = await page.locator(".cat-btn").allInnerTexts();
  cats.includes("主食") && !cats.includes("面食")
    ? ok("手机端分类条含主食且无面食") : fail("手机分类条", cats.join(","));

  // 6) V1.4：修改自定义菜分类 + 删除（触屏）
  await page.locator(".recipe-card").filter({ hasText: "手机测试菜" }).tap();
  await page.waitForTimeout(300);
  await page.locator("#manageCategory").selectOption("甜品");
  await page.locator("[data-apply-cat]").tap();
  await page.waitForTimeout(300);
  const mt = await page.locator(".tag.cat-tag").innerText();
  mt.includes("甜品") ? ok("手机端改分类成功") : fail("手机端改分类", mt);
  await page.locator("[data-del-recipe]").tap();
  await page.waitForTimeout(200);
  const armed = await page.locator("[data-del-confirm]").count();
  armed === 1 ? ok("手机端删除需二次确认") : fail("手机端二次确认", `got ${armed}`);
  await page.locator("[data-del-confirm]").tap();
  await page.waitForTimeout(300);
  const m1 = await page.locator(".recipe-card").count();
  m1 === 37 ? ok("手机端删除自定义菜 (37)") : fail("手机端删除", `got ${m1}`);
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(500);
  const m2 = await page.locator(".recipe-card").count();
  m2 === 37 ? ok("手机端删除持久 (37)") : fail("手机端删除持久", `got ${m2}`);

  // 7) V1.4：删除内置菜 + 恢复（触屏）
  await page.locator(".recipe-card").filter({ hasText: "红烧肉" }).tap();
  await page.waitForTimeout(300);
  await page.locator("[data-del-recipe]").tap();
  await page.waitForTimeout(200);
  await page.locator("[data-del-confirm]").tap();
  await page.waitForTimeout(300);
  const m3 = await page.locator(".recipe-card").count();
  m3 === 36 ? ok("手机端删除内置菜 (36)") : fail("手机端删内置", `got ${m3}`);
  await page.locator("[data-restore]").first().tap();
  await page.waitForTimeout(300);
  const m4 = await page.locator(".recipe-card").count();
  m4 === 37 ? ok("手机端恢复内置菜 (37)") : fail("手机端恢复", `got ${m4}`);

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
