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
  // 1) 首屏：37 张内置卡片 + 默认选中红烧肉（FR-01/02）
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForTimeout(500);
  const cards = await page.locator(".recipe-card").count();
  cards === 37 ? ok(`内置菜谱卡片 37 张 (${cards})`) : fail("内置卡片数量", `got ${cards}`);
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

  // 2) FR-05 分类切换：饮品（1 道）→ 蜂蜜柠檬水
  await page.locator(".cat-btn").filter({ hasText: "饮品" }).click();
  await page.waitForTimeout(300);
  const catCards = await page.locator(".recipe-card").count();
  catCards === 1 ? ok("饮品分类下 1 道菜") : fail("饮品分类卡数", `got ${catCards}`);
  const title1 = await page.locator(".detail-title").innerText();
  title1.includes("蜂蜜柠檬水") ? ok("分类切换后详情为蜂蜜柠檬水") : fail("分类切换详情", title1);
  const dSteps = await page.locator(".step-item").count();
  dSteps === 5 ? ok("蜂蜜柠檬水步骤 5 步") : fail("饮品步骤数", `got ${dSteps}`);
  await page.screenshot({ path: `${SHOTS}/02-category.png` });
  await page.locator(".step-item").first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/03-steps.png` });

  // 切回全部
  await page.locator(".cat-btn").filter({ hasText: "全部" }).click();
  await page.waitForTimeout(200);

  // 新增菜品抽查：素菜分类下应含新增酸辣土豆丝
  await page.locator(".cat-btn").filter({ hasText: "素菜" }).click();
  await page.waitForTimeout(300);
  const hasNew = await page.locator(".recipe-card").filter({ hasText: "酸辣土豆丝" }).count();
  hasNew === 1 ? ok("素菜分类含新增菜品酸辣土豆丝") : fail("新增菜品未显示", `got ${hasNew}`);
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
  totalCards === 38 ? ok("保存后列表共 38 道 (37+1)") : fail("保存后卡数", `got ${totalCards}`);
  const catTag = await page.locator(".tag.cat-tag").innerText();
  catTag.includes("素菜") ? ok("自定义菜谱归入所选分类") : fail("分类标签", catTag);
  const cIng = await page.locator(".ing-table tbody tr").count();
  cIng === 2 ? ok("自定义菜谱食材 2 行") : fail("自定义食材行数", `got ${cIng}`);
  await page.screenshot({ path: `${SHOTS}/05-custom.png` });

  // 4) 持久化：刷新后自定义菜谱仍在（localStorage）
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(400);
  const after = await page.locator(".recipe-card").count();
  after === 38 ? ok("刷新后自定义菜谱持久保留 (38 道)") : fail("持久化", `got ${after}`);
  const stillThere = await page.locator(".recipe-card").filter({ hasText: "测试拿手菜" }).count();
  stillThere === 1 ? ok("刷新后自定义菜可点击查看") : fail("刷新后自定义菜缺失");

  // 5) 点击自定义菜谱 → 正常显示食材与步骤（FR-04 点击查看）
  await page.locator(".recipe-card").filter({ hasText: "测试拿手菜" }).click();
  await page.waitForTimeout(200);
  const t3 = await page.locator(".detail-title").innerText();
  t3.includes("测试拿手菜") ? ok("点击自定义菜谱显示详情") : fail("点击自定义菜谱", t3);
  const s3 = await page.locator(".step-item").count();
  s3 === 1 ? ok("自定义菜谱 1 个步骤") : fail("自定义步骤数", `got ${s3}`);

  // 6) V1.4 分类更名：分类条应为“主食”且无“面食”
  const catTexts = await page.locator(".cat-btn").allInnerTexts();
  JSON.stringify(catTexts) === JSON.stringify(["全部", "荤菜", "素菜", "小吃", "主食", "早餐", "甜品", "饮品"])
    ? ok("分类条为七大分类（含主食、无面食）") : fail("分类条内容", catTexts.join(","));
  await page.locator(".cat-btn").filter({ hasText: "主食" }).click();
  await page.waitForTimeout(300);
  const zCards = await page.locator(".recipe-card").count();
  zCards === 3 ? ok("主食分类下 3 道（面+两种饺子）") : fail("主食分类卡数", `got ${zCards}`);
  const zNames = await page.locator(".recipe-card-name").allInnerTexts();
  zNames.join(",").includes("饺子") && zNames.join(",").includes("西红柿鸡蛋面")
    ? ok("主食分类含西红柿鸡蛋面与两种饺子") : fail("主食分类内容", zNames.join(","));
  await page.locator(".cat-btn").filter({ hasText: "全部" }).click();
  await page.waitForTimeout(200);

  // 7) V1.4 修改分类（自定义菜）：素菜 → 早餐
  await page.locator(".recipe-card").filter({ hasText: "测试拿手菜" }).click();
  await page.waitForTimeout(200);
  await page.locator("#manageCategory").selectOption("早餐");
  await page.locator("[data-apply-cat]").click();
  await page.waitForTimeout(300);
  let ct = await page.locator(".tag.cat-tag").innerText();
  ct.includes("早餐") ? ok("自定义菜分类改为早餐") : fail("自定义改分类", ct);
  await page.locator(".cat-btn").filter({ hasText: "早餐" }).click();
  await page.waitForTimeout(200);
  const bf = await page.locator(".recipe-card").filter({ hasText: "测试拿手菜" }).count();
  bf === 1 ? ok("改后自定义菜出现在早餐分类") : fail("早餐分类可见性", `got ${bf}`);
  await page.locator(".cat-btn").filter({ hasText: "全部" }).click();
  await page.waitForTimeout(200);

  // 8) V1.4 修改分类（内置菜）：红烧肉 → 素菜，刷新持久，再改回
  await page.locator(".recipe-card").filter({ hasText: "红烧肉" }).click();
  await page.waitForTimeout(200);
  await page.locator("#manageCategory").selectOption("素菜");
  await page.locator("[data-apply-cat]").click();
  await page.waitForTimeout(300);
  let ht = await page.locator(".tag.cat-tag").innerText();
  ht.includes("素菜") ? ok("红烧肉分类改为素菜") : fail("内置改分类", ht);
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(500);
  ht = await page.locator(".tag.cat-tag").innerText();
  ht.includes("素菜") ? ok("刷新后分类修改持久（红烧肉仍为素菜）") : fail("改分类持久化", ht);
  await page.locator("#manageCategory").selectOption("荤菜");
  await page.locator("[data-apply-cat]").click();
  await page.waitForTimeout(300);
  ht = await page.locator(".tag.cat-tag").innerText();
  ht.includes("荤菜") ? ok("红烧肉改回荤菜（覆盖清除）") : fail("改回荤菜", ht);

  // 9) V1.4 删除自定义菜（二次确认 + 持久化）
  await page.locator(".recipe-card").filter({ hasText: "测试拿手菜" }).click();
  await page.waitForTimeout(200);
  await page.locator("[data-del-recipe]").click();
  await page.waitForTimeout(200);
  const armed = await page.locator("[data-del-confirm]").count();
  armed === 1 ? ok("删除需二次确认（出现确认按钮）") : fail("二次确认", `got ${armed}`);
  await page.locator("[data-del-cancel]").click();
  await page.waitForTimeout(200);
  let cnt = await page.locator(".recipe-card").count();
  cnt === 38 ? ok("取消删除后菜品保留 (38)") : fail("取消删除", `got ${cnt}`);
  await page.locator("[data-del-recipe]").click();
  await page.waitForTimeout(150);
  await page.locator("[data-del-confirm]").click();
  await page.waitForTimeout(300);
  cnt = await page.locator(".recipe-card").count();
  cnt === 37 ? ok("删除自定义菜后 37 道") : fail("删除后卡数", `got ${cnt}`);
  const gone = await page.locator(".recipe-card").filter({ hasText: "测试拿手菜" }).count();
  gone === 0 ? ok("自定义菜已从列表移除") : fail("自定义菜未移除");
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(500);
  cnt = await page.locator(".recipe-card").count();
  cnt === 37 ? ok("刷新后删除持久 (37)") : fail("删除持久化", `got ${cnt}`);

  // 10) V1.4 删除内置菜（蜂蜜柠檬水）+ 恢复
  await page.locator(".recipe-card").filter({ hasText: "蜂蜜柠檬水" }).click();
  await page.waitForTimeout(200);
  await page.locator("[data-del-recipe]").click();
  await page.waitForTimeout(150);
  await page.locator("[data-del-confirm]").click();
  await page.waitForTimeout(300);
  cnt = await page.locator(".recipe-card").count();
  cnt === 36 ? ok("删除内置菜后 36 道") : fail("删内置后卡数", `got ${cnt}`);
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(500);
  cnt = await page.locator(".recipe-card").count();
  cnt === 36 ? ok("刷新后内置删除持久 (36)") : fail("内置删除持久", `got ${cnt}`);
  const rc = await page.locator("[data-restore]").count();
  rc >= 1 ? ok("出现恢复已删菜品按钮") : fail("恢复按钮", `got ${rc}`);
  await page.locator("[data-restore]").first().click();
  await page.waitForTimeout(300);
  cnt = await page.locator(".recipe-card").count();
  cnt === 37 ? ok("恢复后回到 37 道") : fail("恢复后卡数", `got ${cnt}`);
  const backName = await page.locator(".recipe-card").filter({ hasText: "蜂蜜柠檬水" }).count();
  backName === 1 ? ok("蜂蜜柠檬水已找回") : fail("找回失败", `got ${backName}`);
  await page.screenshot({ path: `${SHOTS}/06-manage.png` });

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
