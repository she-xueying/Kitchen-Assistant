// verify_offline.mjs — 离线单文件版功能验证（file:// 直接打开，等价 Web 版 verify_app.mjs）
import { chromium } from "file:///home/z/.npm-global/lib/node_modules/playwright/index.mjs";
import fs from "node:fs";

const BASE = "file:///tmp/render/kitchen.html";
const SHOTS = "/tmp/appshots";
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
const ok = (name) => { results.push(`PASS ${name}`); console.log(`PASS ${name}`); };
const fail = (name, extra = "") => { results.push(`FAIL ${name} ${extra}`); console.log(`FAIL ${name} ${extra}`); };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

try {
  // 1) 首屏：9 张内置卡片 + 默认选中红烧肉（FR-01/02）
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForTimeout(500);
  const cards = await page.locator(".recipe-card").count();
  cards === 9 ? ok(`内置菜谱卡片 9 张 (${cards})`) : fail("内置卡片数量", `got ${cards}`);
  const selName = await page.locator(".recipe-card.selected .recipe-card-name").innerText();
  selName.includes("红烧肉") ? ok("默认选中红烧肉") : fail("默认选中", selName);
  const hero = await page.locator(".detail-hero").first().isVisible().catch(() => false);
  hero ? ok("详情大图可见") : fail("详情大图不可见");
  const heroIsImg = await page.locator(".detail-hero img").count() > 0 || await page.locator("img.detail-hero").count() > 0;
  heroIsImg ? ok("详情大图为真实图片") : fail("详情大图为占位图");
  const stepCount = await page.locator(".step-item").count();
  stepCount === 8 ? ok("红烧肉步骤 8 步") : fail("红烧肉步骤数", `got ${stepCount}`);
  const stepImgs = await page.locator(".step-item img.step-img").count();
  stepImgs === 8 ? ok("8 个步骤均带配图") : fail("步骤配图数", `got ${stepImgs}`);
  const ingRows = await page.locator(".ing-table tbody tr").count();
  ingRows === 11 ? ok("红烧肉食材 11 行") : fail("红烧肉食材行数", `got ${ingRows}`);
  await page.screenshot({ path: `${SHOTS}/01-default.png` });

  // 2) FR-05 分类切换：素菜 → 地三鲜
  await page.locator(".cat-btn").filter({ hasText: "素菜" }).click();
  await page.waitForTimeout(300);
  const catCards = await page.locator(".recipe-card").count();
  catCards === 1 ? ok("素菜分类下 1 道菜") : fail("素菜分类卡数", `got ${catCards}`);
  const title1 = await page.locator(".detail-title").innerText();
  title1.includes("地三鲜") ? ok("分类切换后详情为地三鲜") : fail("分类切换详情", title1);
  const dSteps = await page.locator(".step-item").count();
  dSteps === 6 ? ok("地三鲜步骤 6 步") : fail("地三鲜步骤数", `got ${dSteps}`);
  await page.screenshot({ path: `${SHOTS}/02-category.png` });
  await page.locator(".step-item").first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/03-steps.png` });

  // 切回全部
  await page.locator(".cat-btn").filter({ hasText: "全部" }).click();
  await page.waitForTimeout(200);

  // 3) FR-04：录入自定义菜谱
  await page.locator(".add-btn").click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${SHOTS}/04-form.png` });
  await page.locator("#btnSave").click();
  await page.waitForTimeout(200);
  const errText = await page.locator(".form-error").innerText().catch(() => "");
  errText.includes("菜名") ? ok("空表单校验提示菜名必填") : fail("空表单校验", errText);
  await page.locator("#fName").fill("测试拿手菜");
  await page.locator("#fCategory").selectOption("素菜");
  await page.locator("#fCookTime").fill("约 20 分钟");
  await page.locator(".ing-row .input.name").first().fill("测试主料");
  await page.locator(".ing-row .input.num").first().fill("200");
  await page.locator(".ing-row .select.unit").first().selectOption("克");
  await page.locator(".ing-row .input.note").first().fill("切块");
  await page.locator(".ing-row .input.name").nth(1).fill("食盐");
  await page.locator(".ing-row .input.num").nth(1).fill("3");
  await page.locator(".ing-row .select.unit").nth(1).selectOption("克");
  await page.locator(".step-row .textarea").first().fill("热锅下油，爆香后下主料翻炒至熟，加盐出锅。");
  await page.locator("#btnSave").click();
  await page.waitForTimeout(300);
  const t2 = await page.locator(".detail-title").innerText();
  t2.includes("测试拿手菜") && t2.includes("自定义") ? ok("保存后进入自定义菜谱详情") : fail("保存后详情", t2);
  const totalCards = await page.locator(".recipe-card").count();
  totalCards === 10 ? ok("保存后列表共 10 道 (9+1)") : fail("保存后卡数", `got ${totalCards}`);
  const catTag = await page.locator(".tag.cat-tag").innerText();
  catTag.includes("素菜") ? ok("自定义菜谱归入所选分类") : fail("分类标签", catTag);
  const cIng = await page.locator(".ing-table tbody tr").count();
  cIng === 2 ? ok("自定义菜谱食材 2 行") : fail("自定义食材行数", `got ${cIng}`);
  await page.screenshot({ path: `${SHOTS}/05-custom.png` });

  // 4) 持久化：刷新后自定义菜谱仍在（localStorage）
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(400);
  const after = await page.locator(".recipe-card").count();
  after === 10 ? ok("刷新后自定义菜谱持久保留 (10 道)") : fail("持久化", `got ${after}`);
  const stillThere = await page.locator(".recipe-card").filter({ hasText: "测试拿手菜" }).count();
  stillThere === 1 ? ok("刷新后自定义菜可点击查看") : fail("刷新后自定义菜缺失");

  // 5) 点击自定义菜谱 → 正常显示食材与步骤（FR-04 点击查看）
  await page.locator(".recipe-card").filter({ hasText: "测试拿手菜" }).click();
  await page.waitForTimeout(200);
  const t3 = await page.locator(".detail-title").innerText();
  t3.includes("测试拿手菜") ? ok("点击自定义菜谱显示详情") : fail("点击自定义菜谱", t3);
  const s3 = await page.locator(".step-item").count();
  s3 === 1 ? ok("自定义菜谱 1 个步骤") : fail("自定义步骤数", `got ${s3}`);

  fs.writeFileSync("/tmp/appshots/results.txt", results.join("\n"));
  const fails = results.filter((r) => r.startsWith("FAIL")).length;
  console.log(`\n==== ${results.length - fails} PASS / ${fails} FAIL ====`);
  process.exit(fails ? 1 : 0);
} catch (e) {
  console.error("ERROR:", e && e.message);
  process.exit(1);
} finally {
  await browser.close();
}
