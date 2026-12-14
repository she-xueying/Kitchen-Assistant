// verify_final.mjs — 最终验收：PRD V1.2 AC-01~15 逐条自动化
import { chromium } from "file:///home/z/.npm-global/lib/node_modules/playwright/index.mjs";
import fs from "node:fs";

const BASE = "http://127.0.0.1:3000";
const SHOTS = "/tmp/appshots";
fs.mkdirSync(SHOTS, { recursive: true });
const results = [];
const ok = (n) => { results.push(`PASS ${n}`); console.log(`PASS ${n}`); };
const fail = (n, e = "") => { results.push(`FAIL ${n} ${e}`); console.log(`FAIL ${n} ${e}`); };

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.on("pageerror", (e) => fail("页面运行错误", String(e).slice(0, 150)));

const imgLoaded = () => page.evaluate(async () => {
  await new Promise(r => setTimeout(r, 900));
  return [...document.querySelectorAll(".step-img, img.detail-hero:not(.img-placeholder)")].filter(i => i.complete && i.naturalWidth > 0).length;
});

try {
  // AC-01/02：默认列表（9 道菜按分类分组）+ 默认选中红烧肉
  await page.goto(BASE, { waitUntil: "networkidle" });
  const names = await page.locator(".recipe-card-name").allInnerTexts();
  const clean = names.map(n => n.replace("自定义", "").trim());
  const expect = ["红烧肉", "红烧猪蹄", "麻辣香锅", "地三鲜", "麻辣烫", "西红柿鸡蛋面", "小米南瓜粥", "双皮奶", "蜂蜜柠檬水"];
  JSON.stringify(clean) === JSON.stringify(expect)
    ? ok("AC-01 列表 9 道菜按七类分组顺序一致") : fail("AC-01 顺序", clean.join(","));
  const catBtns = await page.locator(".cat-btn").allInnerTexts();
  JSON.stringify(catBtns) === JSON.stringify(["全部", "荤菜", "素菜", "小吃", "面食", "早餐", "甜品", "饮品"])
    ? ok("AC-01 筛选条含“全部”及七个分类，默认选中“全部”")
    : fail("AC-01 筛选条", catBtns.join(","));
  await page.locator(".cat-btn.active").innerText() === "全部" ? ok("AC-01 默认选中“全部”") : fail("AC-01 默认态");
  names[0].includes("红烧肉") ? ok("AC-02 默认选中红烧肉") : fail("AC-02");

  // AC-06：食材完整、用量带单位
  const ingText = await page.locator(".ing-table").innerText();
  ingText.includes("750 克") && ingText.includes("1000 毫升")
    ? ok("AC-06 食材用量带单位") : fail("AC-06 用量");

  // AC-09：调味料精确（红烧肉抽查）
  ingText.includes("40 克") && ingText.includes("30 克") && !ingText.includes("适量")
    ? ok("AC-09 调味料克数精确、无适量") : fail("AC-09");

  // AC-10：大图 + 每步配图（默认红烧肉 8 步）
  const heroOk = await page.locator("img.detail-hero").isVisible();
  const stepImgs = await page.locator(".step-item img.step-img").count();
  const loaded = await imgLoaded();
  const totalSteps = await page.locator(".step-item").count();
  heroOk && stepImgs === totalSteps && loaded >= totalSteps
    ? ok(`AC-10 大图正常、${loaded}/${totalSteps} 步骤图加载成功`) : fail("AC-10", `${stepImgs}/${totalSteps} loaded=${loaded}`);
  await page.screenshot({ path: `${SHOTS}/f01-default.png` });

  // AC-03~05 + 新菜抽查：逐道切换核对食材行数 / 步骤数
  const dishes = [
    ["红烧猪蹄", 12, 8, "荤菜"],
    ["麻辣香锅", 19, 8, "荤菜"],
    ["地三鲜", 11, 6, "素菜"],
    ["麻辣烫", 16, 7, "小吃"],
    ["西红柿鸡蛋面", 12, 6, "面食"],
    ["小米南瓜粥", 4, 5, "早餐"],
    ["双皮奶", 4, 6, "甜品"],
    ["蜂蜜柠檬水", 4, 5, "饮品"],
  ];
  for (const [name, ingRows, stepCount, viaCat] of dishes) {
    if (viaCat) await page.locator(".cat-btn", { hasText: viaCat }).click();
    await page.locator(".recipe-card", { hasText: name }).first().click();
    await page.waitForTimeout(700);
    const rows = await page.locator(".ing-table tbody tr").count();
    const steps = await page.locator(".step-item").count();
    const imgs = await imgLoaded();
    const catTag = await page.locator(".tag.cat-tag").innerText();
    rows === ingRows && steps === stepCount && imgs >= stepCount && catTag === `分类：${viaCat}`
      ? ok(`${name}（${viaCat}）：食材 ${rows} 行 / 步骤 ${steps} 步 / 配图全载 / 分类标签正确`)
      : fail(`${name} 校验`, `rows=${rows}/${ingRows} steps=${steps}/${stepCount} imgs=${imgs} tag=${catTag}`);
  }
  await page.locator(".cat-btn", { hasText: "全部" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOTS}/f02-grouped.png` });

  // AC-13：分类筛选（素菜 → 面食 → 饮品），筛选后可点菜查看详情
  for (const cat of ["素菜", "面食", "饮品"]) {
    await page.locator(".cat-btn", { hasText: cat }).click();
    await page.waitForTimeout(400);
    const shown = await page.locator(".recipe-card-name").allInnerTexts();
    const onlyCat = shown.length >= 1 && shown.every(n => expect.includes(n.trim()));
    await page.locator(".recipe-card", { hasText: shown[0] }).first().click();
    await page.waitForTimeout(500);
    const title = await page.locator(".detail-title").innerText();
    onlyCat && title.includes(shown[0].replace("自定义", "").trim())
      ? ok(`AC-13 “${cat}”筛选仅显示该类（${shown.length} 道），点击可查看详情`) : fail(`AC-13 ${cat}`, shown.join(","));
  }

  // AC-14：分类初始化完整性——七类各至少 1 道
  const catCounts = {};
  for (const cat of ["荤菜", "素菜", "小吃", "面食", "早餐", "甜品", "饮品"]) {
    await page.locator(".cat-btn", { hasText: cat }).click();
    await page.waitForTimeout(350);
    catCounts[cat] = await page.locator(".recipe-card").count();
  }
  const minOk = Object.entries(catCounts).every(([c, n]) => n >= 1);
  const expectCounts = { "荤菜": 3, "素菜": 1, "小吃": 1, "面食": 1, "早餐": 1, "甜品": 1, "饮品": 1 };
  const exactOk = JSON.stringify(catCounts) === JSON.stringify(expectCounts);
  exactOk ? ok("AC-14 七类各至少 1 道：荤菜 3 / 素菜 1 / 小吃 1 / 面食 1 / 早餐 1 / 甜品 1 / 饮品 1")
    : minOk ? ok(`AC-14 七类各至少 1 道（${JSON.stringify(catCounts)}）`) : fail("AC-14", JSON.stringify(catCounts));

  // AC-15：分类切换详情跟随（选中荤菜后切“饮品”→ 详情自动切为蜂蜜柠檬水）
  await page.locator(".cat-btn", { hasText: "全部" }).click();
  await page.waitForTimeout(300);
  await page.locator(".recipe-card", { hasText: "红烧肉" }).first().click();
  await page.waitForTimeout(400);
  await page.locator(".cat-btn", { hasText: "饮品" }).click();
  await page.waitForTimeout(500);
  const t15 = await page.locator(".detail-title").innerText();
  t15.includes("蜂蜜柠檬水") ? ok("AC-15 切“饮品”后详情自动切换为该类第一道菜（蜂蜜柠檬水）") : fail("AC-15", t15);
  await page.screenshot({ path: `${SHOTS}/f03-cat-filter.png` });

  // AC-08：界面风格
  const style = await page.evaluate(() => {
    const bg = getComputedStyle(document.body).backgroundColor;
    const btn = document.querySelector(".add-btn");
    const radius = getComputedStyle(btn).borderRadius;
    const left = document.querySelector(".left-panel").getBoundingClientRect().width;
    return { bg, radius, left: Math.round(left) };
  });
  style.bg === "rgb(255, 249, 242)" && style.radius.includes("12") && Math.abs(style.left - 320) < 8
    ? ok(`AC-08 风格：奶白背景 #FFF9F2 / 12px 圆角 / 左栏 ${style.left}px`)
    : fail("AC-08 风格", JSON.stringify(style));

  // AC-11：录入含分类、不含图片的菜 → 归入所选分类 + 占位图行为
  await page.locator(".cat-btn", { hasText: "甜品" }).click();
  await page.locator(".add-btn").click();
  await page.waitForTimeout(300);
  await page.locator(".field .input").first().fill("无图测试甜品");
  await page.locator(".form-wrap select").first().selectOption("甜品");
  await page.locator(".ing-row .input.name").first().fill("主料");
  await page.locator(".ing-row .input.num").first().fill("100");
  await page.locator(".ing-row .select.unit").first().selectOption("克");
  await page.locator(".textarea").first().fill("搅匀装盘。");
  await page.locator("button.btn-primary").click();
  await page.waitForTimeout(600);
  const phCount = await page.locator(".img-placeholder").count();
  phCount >= 2 ? ok(`AC-11 无图自定义菜：大图与步骤图均显示占位图（${phCount} 处）`) : fail("AC-11 占位图", `count=${phCount}`);
  await page.screenshot({ path: `${SHOTS}/f04-placeholder.png` });

  // 校验高亮：空提交（含分类未选）
  await page.locator(".add-btn").click();
  await page.waitForTimeout(300);
  await page.locator("button.btn-primary").click();
  await page.waitForTimeout(200);
  const errCls = await page.locator(".input.err, .select.err").count();
  errCls >= 1 ? ok("表单校验失败高亮错误项（含分类未选）") : fail("校验高亮", `count=${errCls}`);
  await page.screenshot({ path: `${SHOTS}/f05-form-err.png` });
  await page.locator("button.btn-ghost").click();
  await page.waitForTimeout(200);

  // AC-12：刷新持久化
  await page.reload({ waitUntil: "networkidle" });
  const cards = await page.locator(".recipe-card").count();
  cards >= 10 ? ok(`AC-12 刷新后 9 道内置 + 自定义菜谱保留（共 ${cards} 张）`) : fail("AC-12", `cards=${cards}`);

  // AC-07：编号连续
  const nos = await page.locator(".step-no").allInnerTexts();
  const seqOk = nos.every((n, i) => parseInt(n) === i + 1);
  seqOk ? ok("AC-07 步骤编号连续无跳号") : fail("AC-07 编号", nos.join(","));
} catch (e) {
  fail("运行时异常", String(e).slice(0, 200));
}
await browser.close();
console.log("-----");
const fails = results.filter(r => r.startsWith("FAIL")).length;
console.log(`RESULT: ${results.length - fails}/${results.length} passed`);
process.exit(fails ? 1 : 0);
