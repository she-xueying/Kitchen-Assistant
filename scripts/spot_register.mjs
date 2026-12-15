import { chromium } from "file:///home/z/.npm-global/lib/node_modules/playwright/index.mjs";
const BASE = "http://127.0.0.1:8099/厨房助手.html";
const log = (...a) => console.log(...a);

// 场景 1：重复注册同一用户名
{
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await p.goto(BASE, { waitUntil: "load", timeout: 120000 });
  await p.click("#goRegister");
  await p.fill("#auUser", "测试用户A");
  await p.fill("#auPass", "ab12cd34");
  await p.fill("#auPass2", "ab12cd34");
  await p.click("#btnRegister");
  await p.waitForTimeout(400);
  log("首次注册进入主界面:", await p.locator("#appView").isVisible());
  await p.click("#accountChip");
  await p.click("#accountMenu button[data-act='logout']");
  await p.waitForTimeout(200);
  await p.click("#goRegister");
  await p.fill("#auUser", "测试用户A");
  await p.fill("#auPass", "ef56gh78");
  await p.fill("#auPass2", "ef56gh78");
  await p.click("#btnRegister");
  await p.waitForTimeout(300);
  log("重复注册提示:", await p.locator("#hint-username").innerText());
  log("仍在注册页:", await p.locator("#authView").isVisible());
  // 用首次注册的密码登录成功
  await p.click("#backLogin");
  await p.fill("#auUser", "测试用户A");
  await p.fill("#auPass", "ab12cd34");
  await p.click("#btnLogin");
  await p.waitForTimeout(400);
  log("原账户登录成功:", (await p.locator("#appView").isVisible()) && await p.locator(".account-name").innerText());
  await b.close();
}

// 场景 2：浏览器存储被禁用（模拟“阻止所有 Cookie”）
{
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("denied", "SecurityError"); } });
  });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "load", timeout: 120000 });
  await p.waitForTimeout(500);
  await p.click("#goRegister");
  await p.fill("#auUser", "存储禁用测试");
  await p.fill("#auPass", "ab12cd34");
  await p.fill("#auPass2", "ab12cd34");
  await p.click("#btnRegister");
  await p.waitForTimeout(300);
  log("存储禁用时注册提示:", await p.locator("#authTopError").innerText().catch(() => "(无)"));
  log("页面JS是否崩溃:", await p.evaluate(() => true));
  await b.close();
}
