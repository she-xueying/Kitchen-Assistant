// verify_app.mjs — Playwright 功能验证：默认渲染/切换/自定义上传/持久化
import { chromium } from "file:///home/z/.npm-global/lib/node_modules/playwright/index.mjs";

const BASE = "http://127.0.0.1:3000";
const SHOTS = "/tmp/appshots";

const results = [];
const ok = (name) => { results.push(`PASS ${name}`); console.log(`PASS ${name}`); };
const fail = (name, extra = "") => { results.push(`FAIL ${name} ${extra}`); console.log(`FAIL ${name} ${extra}`); };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

try {
  // 1) 首屏：4 张内置卡片 + 默认选中红烧肉
  await page.goto(BASE, { waitUntil: "networkidle" });
  const cards = await page.locator(".recipe-card").count();
  cards === 4 ? ok(`内置菜谱卡片 4 张 (${cards})`) : fail("内置菜谱卡片数量", `got ${cards}`);
  const selectedName = await page.locator(".recipe-card.selected .recipe-card-name").innerText();
  selectedName.includes("红烧肉") ? ok("默认选中红烧肉") : fail("默认选中", selectedName);
  const heroVisible = await page.locator(".detail-hero").first().isVisible().catch(() => false);
  heroVisible ? ok("详情大图可见") : fail("详情大图不可见");
  const stepCount = await page.locator(".step-item").count();
  stepCount === 8 ? ok("红烧肉步骤 8 步") : fail("红烧肉步骤数", `got ${stepCount}`);
  const stepImgs = await page.locator(".step-img").count();
  ok(`步骤图元素 ${stepImgs}/8`);
  const ingRows = await page.locator(".ing-table tbody tr").count();
  ingRows === 11 ? ok("红烧肉食材 11 行") : fail("红烧肉食材行数", `got ${ingRows}`);
  await page.screenshot({ path: `${SHOTS}/01-default.png`, fullPage: false });

  // 食材表首屏在下方，滚动后截图
  await page.locator(".ing-table").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/02-ingredients.png` });

  // 2) FR-03 切换：麻辣烫（含类别列）
  await page.locator(".recipe-card", { hasText: "麻辣烫" }).click();
  await page.waitForTimeout(400);
  const title = await page.locator(".detail-title").innerText();
  title.includes("麻辣烫") ? ok("点击切换到麻辣烫详情") : fail("切换详情", title);
  const malatangSteps = await page.locator(".step-item").count();
  malatangSteps === 7 ? ok("麻辣烫步骤 7 步") : fail("麻辣烫步骤数", `got ${malatangSteps}`);
  const catHeader = await page.locator(".ing-table th").first().innerText();
  catHeader === "类别" ? ok("麻辣烫食材表含类别列") : fail("类别列", catHeader);
  const ingRows4 = await page.locator(".ing-table tbody tr").count();
  ingRows4 === 16 ? ok("麻辣烫食材 16 行") : fail("麻辣烫食材行数", `got ${ingRows4}`);
  // 调味料精确性抽查
  const bodyText = await page.locator(".ing-table").innerText();
  bodyText.includes("芝麻酱") && bodyText.includes("30 克") ? ok("芝麻酱用量 30 克") : fail("芝麻酱用量");
  bodyText.includes("适量") ? fail("食材表残留“适量”") : ok("无“适量”模糊用量");
  await page.locator(".ing-table").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/03-malatang.png` });
  await page.locator(".step-item").first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/04-steps.png` });

  // 3) FR-04：录入自定义菜谱
  await page.locator(".add-btn").click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${SHOTS}/05-form.png` });
  // 空表单校验
  await page.locator("button.btn-primary").click();
  await page.waitForTimeout(200);
  const errText = await page.locator(".form-error").innerText().catch(() => "");
  errText.includes("菜名") ? ok("空表单校验提示菜名必填") : fail("空表单校验", errText);
  // 填写
  await page.locator(".field .input").first().fill("测试拿手菜");
  await page.locator('select.select').first().selectOption("简单");
  await page.locator(".input").nth(1).fill("约 20 分钟");
  await page.locator(".ing-row .input.name").first().fill("测试主料");
  await page.locator(".ing-row .input.num").first().fill("200");
  const unitSel = page.locator(".ing-row .select.unit").first();
  await unitSel.selectOption("克");
  await page.locator(".ing-row .input.note").first().fill("切块");
  await page.locator(".ing-row .input.name").nth(1).fill("食盐");
  await page.locator(".ing-row .input.num").nth(1).fill("3");
  await page.locator(".ing-row .select.unit").nth(1).selectOption("克");
  await page.locator(".ing-row .input.note").nth(1).fill("调味");
  await page.locator(".textarea").first().fill("热锅下油，爆香后下主料翻炒至熟，加盐出锅。");
  await page.locator(".textarea").nth(1).fill("火候中火即可，勿炒糊。");
  await page.locator("button.btn-primary").click();
  await page.waitForTimeout(500);
  const cardsAfter = await page.locator(".recipe-card").count();
  cardsAfter === 5 ? ok("保存后列表新增第 5 张卡片") : fail("保存后卡片数", `got ${cardsAfter}`);
  const customBadge = await page.locator(".recipe-card.selected .badge-custom").innerText().catch(() => "");
  customBadge.includes("自定义") ? ok("自定义角标显示") : fail("自定义角标", customBadge);
  const detailTitle = await page.locator(".detail-title").innerText();
  detailTitle.includes("测试拿手菜") ? ok("保存后立即展示新菜详情") : fail("新菜详情", detailTitle);
  const customSteps = await page.locator(".step-item").count();
  customSteps === 1 ? ok("自定义菜步骤 1 步") : fail("自定义步骤数", `got ${customSteps}`);
  await page.screenshot({ path: `${SHOTS}/06-custom-detail.png` });

  // 4) AC-12 持久化：刷新后仍在
  await page.reload({ waitUntil: "networkidle" });
  const cardsReload = await page.locator(".recipe-card").count();
  cardsReload === 5 ? ok("刷新后自定义菜谱仍在（共 5 张）") : fail("刷新后卡片数", `got ${cardsReload}`);
  const hasCustom = await page.locator(".recipe-card", { hasText: "测试拿手菜" }).count();
  hasCustom === 1 ? ok("刷新后自定义菜谱内容未丢失") : fail("刷新后自定义菜谱丢失");
  // 点击自定义菜谱仍可查看
  await page.locator(".recipe-card", { hasText: "测试拿手菜" }).click();
  await page.waitForTimeout(300);
  const t2 = await page.locator(".detail-title").innerText();
  t2.includes("测试拿手菜") ? ok("点击自定义菜谱可查看详情") : fail("刷新后点击查看", t2);
  await page.screenshot({ path: `${SHOTS}/07-after-reload.png` });

  // 5) 小屏 1280 以下两栏仍可见
  await page.setViewportSize({ width: 1100, height: 720 });
  await page.waitForTimeout(300);
  const leftVisible = await page.locator(".left-panel").isVisible();
  const detailVisible = await page.locator(".detail-panel").isVisible();
  leftVisible && detailVisible ? ok("1100px 下两栏仍同时可见") : fail("窄屏两栏");
  await page.screenshot({ path: `${SHOTS}/08-narrow.png` });
} catch (e) {
  fail("运行时异常", String(e).slice(0, 200));
}

await browser.close();
console.log("-----");
const fails = results.filter((r) => r.startsWith("FAIL")).length;
console.log(`RESULT: ${results.length - fails}/${results.length} passed`);
process.exit(fails ? 1 : 0);
