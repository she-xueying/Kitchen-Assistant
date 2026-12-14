// verify_final.mjs — 最终验收：PRD AC-01~12 逐条自动化
import { chromium } from "file:///home/z/.npm-global/lib/node_modules/playwright/index.mjs";

const BASE = "http://127.0.0.1:3000";
const SHOTS = "/tmp/appshots";
const results = [];
const ok = (n) => { results.push(`PASS ${n}`); console.log(`PASS ${n}`); };
const fail = (n, e = "") => { results.push(`FAIL ${n} ${e}`); console.log(`FAIL ${n} ${e}`); };

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.on("pageerror", (e) => fail("页面运行错误", String(e).slice(0, 150)));

try {
  // AC-01/02：默认列表 + 默认选中红烧肉
  await page.goto(BASE, { waitUntil: "networkidle" });
  const names = await page.locator(".recipe-card-name").allInnerTexts();
  const expect = ["红烧肉", "红烧猪蹄", "麻辣香锅", "麻辣烫"];
  JSON.stringify(names.map(n => n.replace("自定义", "").trim())) === JSON.stringify(expect)
    ? ok("AC-01 列表 4 道菜顺序一致") : fail("AC-01 顺序", names.join(","));
  names[0].includes("红烧肉") ? ok("AC-02 默认选中红烧肉") : fail("AC-02");
  // AC-06：食材完整、用量带单位
  const ingText = await page.locator(".ing-table").innerText();
  const hasUnit = ingText.includes("750 克") && ingText.includes("1000 毫升");
  hasUnit ? ok("AC-06 食材用量带单位") : fail("AC-06 用量");
  // AC-09：调味料精确
  ingText.includes("30 克") && ingText.includes("40 克") && !ingText.includes("适量")
    ? ok("AC-09 调味料克数精确、无适量") : fail("AC-09");
  // AC-10：大图 + 每步配图
  const heroOk = await page.locator(".detail-hero").isVisible();
  const stepImgs = await page.locator(".step-item img.step-img").count();
  const stepImgsLoaded = await page.evaluate(async () => {
    await new Promise(r => setTimeout(r, 1200));
    return [...document.querySelectorAll(".step-img")].filter(i => i.complete && i.naturalWidth > 0).length;
  });
  const totalSteps = await page.locator(".step-item").count();
  heroOk && stepImgs === totalSteps && stepImgsLoaded === totalSteps
    ? ok(`AC-10 大图正常、${totalSteps}/${totalSteps} 步骤图加载成功`) : fail("AC-10", `${stepImgs}/${totalSteps} loaded=${stepImgsLoaded}`);
  await page.screenshot({ path: `${SHOTS}/f01-default.png` });
  await page.locator(".step-item").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/f02-steps.png` });

  // AC-03~05：逐道切换
  for (const [name, ingRows, stepCount] of [["红烧猪蹄", 12, 8], ["麻辣香锅", 19, 8], ["麻辣烫", 16, 7]]) {
    await page.locator(".recipe-card", { hasText: name }).click();
    await page.waitForTimeout(600);
    const rows = await page.locator(".ing-table tbody tr").count();
    const steps = await page.locator(".step-item").count();
    const imgsLoaded = await page.evaluate(async () => {
      await new Promise(r => setTimeout(r, 800));
      return [...document.querySelectorAll(".step-img")].filter(i => i.complete && i.naturalWidth > 0).length;
    });
    rows === ingRows && steps === stepCount && imgsLoaded === stepCount
      ? ok(`AC-0${name === "红烧猪蹄" ? 3 : name === "麻辣香锅" ? 4 : 5} ${name}：食材 ${rows} 行 / 步骤 ${steps} 步 / 配图全载`)
      : fail(`${name} 校验`, `rows=${rows}/${ingRows} steps=${steps}/${stepCount} imgs=${imgsLoaded}`);
  }
  await page.locator(".recipe-card", { hasText: "麻辣香锅" }).click();
  await page.waitForTimeout(600);
  await page.locator(".step-item").first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/f03-xiangguo-steps.png` });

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

  // AC-11：录入不含图片的菜 → 占位图行为（PRD：缺失显示占位图不留空白）
  await page.locator(".add-btn").click();
  await page.waitForTimeout(300);
  await page.locator(".field .input").first().fill("无图测试菜");
  await page.locator(".ing-row .input.name").first().fill("主料");
  await page.locator(".ing-row .input.num").first().fill("100");
  await page.locator(".ing-row .select.unit").first().selectOption("克");
  await page.locator(".textarea").first().fill("炒熟出锅。");
  await page.locator("button.btn-primary").click();
  await page.waitForTimeout(600);
  const phCount = await page.locator(".img-placeholder").count();
  phCount >= 2 ? ok(`AC-11 无图自定义菜：大图与步骤图均显示占位图（${phCount} 处）`) : fail("AC-11 占位图", `count=${phCount}`);
  await page.screenshot({ path: `${SHOTS}/f04-placeholder.png` });

  // 校验高亮：空提交
  await page.locator(".add-btn").click();
  await page.waitForTimeout(300);
  await page.locator("button.btn-primary").click();
  await page.waitForTimeout(200);
  const errCls = await page.locator(".input.err").count();
  errCls >= 1 ? ok("表单校验失败高亮错误项") : fail("校验高亮", `count=${errCls}`);
  await page.screenshot({ path: `${SHOTS}/f05-form-err.png` });
  await page.locator("button.btn-ghost").click();
  await page.waitForTimeout(200);

  // AC-12：刷新持久化（清掉无图测试菜以外先前的旧数据全部保留）
  await page.reload({ waitUntil: "networkidle" });
  const cards = await page.locator(".recipe-card").count();
  cards >= 5 ? ok(`AC-12 刷新后自定义菜谱保留（共 ${cards} 张）`) : fail("AC-12", `cards=${cards}`);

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
