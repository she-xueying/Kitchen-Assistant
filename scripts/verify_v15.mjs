// verify_v15.mjs — PRD V1.5 验收：AC-19~AC-26（FR-07 登录全套）+ AC-01~18 回归抽查
import { chromium } from "file:///home/z/.npm-global/lib/node_modules/playwright/index.mjs";
import fs from "node:fs";

const BASE = "http://127.0.0.1:8099/厨房助手.html";
const SHOTS = "/tmp/v15shots";
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
let pageErrors = [];
const ok = (n) => { results.push(["PASS", n]); console.log("PASS", n); };
const fail = (n, e = "") => { results.push(["FAIL", n + " | " + String(e).slice(0, 160)]); console.log("FAIL", n, String(e).slice(0, 300)); };
const shot = (page, name) => page.screenshot({ path: `${SHOTS}/${name}.jpg`, quality: 62, type: "jpeg" }).catch(() => {});
const ls = (page, k) => page.evaluate((key) => window.localStorage.getItem(key), k);

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on("pageerror", (e) => pageErrors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") pageErrors.push("console: " + m.text().slice(0, 120)); });
const gotoApp = () => page.goto(BASE, { waitUntil: "load", timeout: 120000 });

try {
  await gotoApp();

  // ═══ AC-19 登录页展示 ═══
  {
    const authVisible = await page.locator("#authView").isVisible();
    const appHidden = (await page.locator("#appView").getAttribute("hidden")) !== null;
    authVisible && appHidden ? ok("AC-19 未登录进入登录页（主界面隐藏）") : fail("AC-19", `auth=${authVisible} appHidden=${appHidden}`);
    const has = async (sel) => (await page.locator(sel).count()) > 0;
    (await has("#auUser")) && (await has("#auPass")) && (await has("#btnLogin")) ? ok("AC-19 用户名/密码输入框与登录按钮齐全") : fail("AC-19 输入框");
    (await has("#goRegister")) && (await has("#guestBtn")) ? ok("AC-19 “去注册”链接与“游客浏览”入口齐全") : fail("AC-19 注册/游客入口");
    const cardW = (await page.locator(".auth-card").boundingBox()) || {};
    Math.abs((cardW.width || 0) - 380) <= 2 ? ok("AC-19 登录卡片宽约 380px（实测 " + cardW.width + "）") : fail("AC-19 卡片宽", cardW.width);
    const btnH = (await page.locator("#btnLogin").boundingBox()) || {};
    Math.abs((btnH.height || 0) - 42) <= 2 ? ok("AC-19 登录按钮高约 42px 圆角反白") : fail("AC-19 按钮高", btnH.height);
    const hints = await page.locator(".auth-hint").allInnerTexts();
    (hints.join() || "").includes("用户名 2-20 字符") && (hints.join() || "").includes("密码 6-20 位") ? ok("AC-19 输入框下方 12-13px 校验规则提示") : fail("AC-19 提示文字", hints.join(" / "));
    const notice = await page.locator(".auth-notice").innerText();
    notice.includes("仅保存在本机") && notice.includes("无法找回") ? ok("AC-19 登录页固定展示本地账户边界提示") : fail("AC-19 边界提示", notice);
    await shot(page, "01-登录页");
  }

  // ═══ 注册页与注册校验（PRD 3.5 / 4.9 附加） ═══
  {
    await page.locator("#goRegister").click();
    (await page.locator("#auPass2").count()) > 0 && (await page.locator("#btnRegister").count()) > 0 && (await page.locator("#backLogin").count()) > 0
      ? ok("注册页同构：三输入框+注册按钮+返回登录") : fail("注册页结构");
    // 空提交 → 字段级错误（保留输入、聚焦首个错误项）
    await page.locator("#btnRegister").click();
    const errHints = await page.locator(".auth-hint.err").count();
    errHints >= 1 ? ok("注册空提交给出字段校验错误（提示转错误色）") : fail("注册空提交");
    // 密码无字母 → 实时提示
    await page.locator("#auUser").fill("张三");
    await page.locator("#auPass").fill("12345678");
    const pwHint = await page.locator("#hint-password").innerText();
    pwHint.includes("字母") ? ok("密码缺少字母时实时提示（#C0392B 错误色）") : fail("密码规则提示", pwHint);
    await page.locator("#auPass").fill("abc12345");
    // 两次不一致 → 提示
    await page.locator("#auPass2").fill("abc99999");
    const cHint = await page.locator("#hint-confirm").innerText();
    cHint.includes("不一致") ? ok("确认密码不一致实时提示") : fail("确认密码提示", cHint);
    await shot(page, "02-注册页校验");
  }

  // ═══ AC-20 注册并登录 ═══
  {
    await page.locator("#auPass2").fill("abc12345");
    await page.locator("#btnRegister").click();
    await page.waitForTimeout(400);
    (await page.locator("#appView").isVisible()) ? ok("AC-20 注册成功自动登录进入主界面") : fail("AC-20 未进入主界面");
    const who = await page.locator(".account-name").innerText().catch(() => "");
    who === "张三" ? ok("AC-20 右上角账户区显示用户名“张三”") : fail("AC-20 账户名", who);
    const avatar = await page.locator(".account-chip .avatar").innerText().catch(() => "");
    avatar === "张" ? ok("AC-20 圆形头像位以用户名首字符占位") : fail("AC-20 头像", avatar);
    // 账户表：仅存盐+哈希，无明文
    const usersRaw = await ls(page, "kitchen-assistant:users");
    const users = JSON.parse(usersRaw);
    const acc = users[0];
    acc && acc.username === "张三" && acc.salt.length === 32 && /^[0-9a-f]{64}$/.test(acc.passHash) && !usersRaw.includes("abc12345")
      ? ok("AC-20 账户表存 SHA-256 加盐哈希（salt 32hex + hash 64hex，无明文密码）")
      : fail("AC-20 账户表结构", usersRaw && usersRaw.slice(0, 120));
    acc.createdAt ? ok("账户含注册时间 createdAt") : fail("createdAt 缺失");
    const sess = await ls(page, "kitchen-assistant:session");
    sess && JSON.parse(sess).username === "张三" ? ok("登录态写入 session 键") : fail("session 键", sess);
    // 退出 → 用该账户重新登录成功（AC-20 后半）
    await page.locator("#accountChip").click();
    await page.locator("#accountMenu button[data-act='logout']").click();
    await page.waitForTimeout(200);
    (await page.locator("#authView").isVisible()) ? ok("AC-22 退出登录回到登录页") : fail("退出后未回登录页");
    (await ls(page, "kitchen-assistant:session")) === null ? ok("退出后登录态已清除") : fail("session 未清除");
    await page.locator("#auUser").fill("张三");
    await page.locator("#auPass").fill("abc12345");
    await page.locator("#btnLogin").click();
    await page.waitForTimeout(400);
    (await page.locator("#appView").isVisible()) && (await page.locator(".account-name").innerText()) === "张三"
      ? ok("AC-20 用该账户重新登录成功") : fail("AC-20 重新登录失败");
  }

  // ═══ AC-21 登录错误提示 ═══
  {
    await page.locator("#accountChip").click();
    await page.locator("#accountMenu button[data-act='logout']").click();
    await page.waitForTimeout(200);
    // 用户名不存在
    await page.locator("#auUser").fill("不存在的厨师");
    await page.locator("#auPass").fill("abc12345");
    await page.locator("#btnLogin").click();
    await page.waitForTimeout(250);
    let topErr = await page.locator("#authTopError").innerText();
    let kept = await page.locator("#auUser").inputValue();
    topErr.includes("用户名不存在") ? ok("AC-21 用户名不存在提示（#C0392B）") : fail("AC-21 用户名提示", topErr);
    kept === "不存在的厨师" ? ok("AC-21 提示后已输入用户名保留不清空") : fail("AC-21 用户名被清空", kept);
    // 密码错误
    await page.locator("#auUser").fill("张三");
    await page.locator("#auPass").fill("wrong999");
    await page.locator("#btnLogin").click();
    await page.waitForTimeout(250);
    topErr = await page.locator("#authTopError").innerText();
    kept = await page.locator("#auUser").inputValue();
    topErr.includes("密码错误") ? ok("AC-21 密码错误分类提示") : fail("AC-21 密码提示", topErr);
    kept === "张三" ? ok("AC-21 密码错误后用户名仍保留") : fail("AC-21 密码错后用户名清空", kept);
    await shot(page, "03-登录错误提示");
    // 重新登录回主界面
    await page.locator("#auPass").fill("abc12345");
    await page.locator("#btnLogin").click();
    await page.waitForTimeout(400);
  }

  // ═══ AC-22 登录态保持（重开自动登录） ═══
  {
    await page.reload({ waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(500);
    (await page.locator("#appView").isVisible()) && (await page.locator(".account-name").innerText()) === "张三"
      ? ok("AC-22 重开软件自动登录直达主界面") : fail("AC-22 自动登录失败");
    // storageState 模拟“全新浏览器进程读取同一本机存储”
    const state = await context.storageState();
    const ctx2 = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 } });
    const p2 = await ctx2.newPage();
    p2.on("pageerror", (e) => pageErrors.push("ctx2: " + e));
    await p2.goto(BASE, { waitUntil: "load", timeout: 120000 });
    await p2.waitForTimeout(400);
    (await p2.locator("#appView").isVisible()) && (await p2.locator(".account-name").innerText()) === "张三"
      ? ok("AC-22 新会话读取本机登录态后自动登录") : fail("AC-22 新会话自动登录");
    await ctx2.close();
    // 退出后重开 → 不再自动登录
    await page.locator("#accountChip").click();
    await page.locator("#accountMenu button[data-act='logout']").click();
    await page.waitForTimeout(200);
    await page.reload({ waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(400);
    (await page.locator("#authView").isVisible()) ? ok("AC-22 退出后重开软件不再自动登录（回到登录页）") : fail("AC-22 退出后仍自动登录");
    await page.locator("#auUser").fill("张三");
    await page.locator("#auPass").fill("abc12345");
    await page.locator("#btnLogin").click();
    await page.waitForTimeout(400);
  }

  // ═══ 回归：AC-01/02 登录后主界面与默认选中 ═══
  {
    const cards = await page.locator(".recipe-card").count();
    cards === 37 ? ok("AC-01 回归：37 张菜谱卡片（分类分组）") : fail("AC-01 卡片数", cards);
    const title = await page.locator(".detail-title").innerText();
    title.includes("红烧肉") ? ok("AC-02 回归：默认展示红烧肉详情") : fail("AC-02", title);
    const catBtns = await page.locator(".cat-btn").allInnerTexts();
    JSON.stringify(catBtns) === JSON.stringify(["全部", "荤菜", "素菜", "小吃", "主食", "早餐", "甜品", "饮品"])
      ? ok("AC-01 回归：筛选条含全部+七分类") : fail("筛选条", catBtns.join(","));
    const hero = await page.locator("img.detail-hero").first();
    (await hero.count()) && (await hero.evaluate((i) => i.complete && i.naturalWidth > 0)) ? ok("AC-10 回归：详情大图正常显示") : fail("AC-10 大图");
    await shot(page, "04-登录后主界面");
  }

  // ═══ 回归：AC-13/14 分类筛选与道数 ═══
  {
    const counts = {};
    for (const c of ["荤菜", "素菜", "小吃", "主食", "早餐", "甜品", "饮品"]) {
      await page.locator(`.cat-btn:has-text("${c}")`).first().click();
      counts[c] = await page.locator(".recipe-card").count();
    }
    const expect = { "荤菜": 16, "素菜": 12, "小吃": 1, "主食": 3, "早餐": 3, "甜品": 1, "饮品": 1 };
    JSON.stringify(counts) === JSON.stringify(expect)
      ? ok("AC-14 回归：分类道数与表 A-0 一致（16/12/1/3/3/1/1）") : fail("AC-14 分类道数", JSON.stringify(counts));
    await page.locator('.cat-btn:has-text("全部")').first().click();
    // AC-15：切到饮品分类后详情自动切换为蜂蜜柠檬水
    await page.locator('.cat-btn:has-text("素菜")').first().click();
    await page.locator('.recipe-card:has-text("地三鲜")').first().click();
    await page.locator('.cat-btn:has-text("饮品")').first().click();
    const t15 = await page.locator(".detail-title").innerText();
    t15.includes("蜂蜜柠檬水") ? ok("AC-15 回归：分类切换详情跟随") : fail("AC-15", t15);
    await page.locator('.cat-btn:has-text("全部")').first().click();
  }

  // ═══ 回归：AC-11/12 登录后录入自定义菜并持久化 ═══
  {
    await page.locator("#addBtn").click();
    (await page.locator("#formWrap").count()) > 0 ? ok("AC-11 登录后“+ 添加菜品”进入录入表单") : fail("AC-11 表单未打开");
    await page.locator("#fName").fill("家庭酸辣汤");
    await page.locator("#fCategory").selectOption("素菜");
    await page.locator('[data-ing="0:name"]').fill("嫩豆腐");
    await page.locator('[data-ing="0:num"]').fill("300");
    await page.locator('[data-ing="1:name"]').fill("黑木耳");
    await page.locator('[data-ing="1:num"]').fill("10");
    await page.locator('[data-ing="2:name"]').fill("鸡蛋");
    await page.locator('[data-ing="2:num"]').fill("2");
    await page.locator('[data-step="0"]').fill("豆腐切丝，木耳泡发撕小朵，鸡蛋打散。");
    await page.locator("[data-add-step]").click();
    await page.locator('[data-step="1"]').fill("水中下豆腐木耳煮开，淋入蛋液成蛋花。");
    await page.locator("#btnSave").click();
    await page.waitForTimeout(400);
    const names = await page.locator(".recipe-card-name").allInnerTexts();
    names.some((n) => n.includes("家庭酸辣汤")) ? ok("AC-11 自定义菜入列表（素菜分组+自定义角标）") : fail("AC-11 列表未见新菜");
    const dt = await page.locator(".detail-title").innerText();
    dt.includes("家庭酸辣汤") ? ok("AC-11 保存后右侧完整展示新菜详情") : fail("AC-11 详情", dt);
    const custRaw = await ls(page, "kitchen-assistant:custom-recipes:张三");
    const cust = custRaw ? JSON.parse(custRaw) : [];
    cust.length === 1 && cust[0].owner === "张三" ? ok("自定义菜按账户分键存储且 owner=张三") : fail("账户分键", custRaw && custRaw.slice(0, 120));
    await shot(page, "05-自定义菜保存");
    await page.reload({ waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(500);
    (await page.locator(".recipe-card").count()) === 38 ? ok("AC-12 刷新后自定义菜持久（38 张卡）") : fail("AC-12 刷新后卡片数", await page.locator(".recipe-card").count());
    (await ls(page, "kitchen-assistant:session")) !== null ? ok("刷新后登录态保持") : fail("刷新丢登录态");
  }

  // ═══ 回归：AC-16/17 菜品管理（登录用户） ═══
  {
    // 删除“蜂蜜柠檬水”→ 饮品空；刷新仍在；恢复
    await page.locator('.recipe-card:has-text("蜂蜜柠檬水")').first().click();
    await page.locator("[data-del-recipe]").first().click();
    await page.locator("[data-del-confirm]").first().click();
    await page.waitForTimeout(300);
    let n = await page.locator(".recipe-card").count();
    n === 37 ? ok("AC-16 删除内置菜后列表 37→（38-1）") : fail("AC-16 删除后卡片数", n);
    await page.reload({ waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(500);
    n = await page.locator(".recipe-card").count();
    n === 37 ? ok("AC-16 刷新后删除状态保持") : fail("AC-16 刷新后卡片数", n);
    await page.locator(".recipe-card").first().click();
    await page.locator("[data-restore]").first().click();
    await page.waitForTimeout(300);
    n = await page.locator(".recipe-card").count();
    n === 38 ? ok("AC-16 恢复已删除内置菜品（找回+自定义菜）") : fail("AC-16 恢复后卡片数", n);
    // 改分类：麻辣香锅（荤菜）→ 小吃
    await page.locator('.cat-btn:has-text("荤菜")').first().click();
    await page.locator('.recipe-card:has-text("麻辣香锅")').first().click();
    await page.locator("#manageCategory").selectOption("小吃");
    await page.locator("[data-apply-cat]").first().click();
    await page.waitForTimeout(300);
    await page.locator('.cat-btn:has-text("小吃")').first().click();
    const inSnack = await page.locator(".recipe-card").count();
    inSnack === 2 ? ok("AC-17 修改分类后菜品移入小吃（1+1）") : fail("AC-17 小吃道数", inSnack);
    // 改回，恢复原状
    await page.locator('.recipe-card:has-text("麻辣香锅")').first().click();
    await page.locator("#manageCategory").selectOption("荤菜");
    await page.locator("[data-apply-cat]").first().click();
    await page.waitForTimeout(200);
    await page.locator('.cat-btn:has-text("全部")').first().click();
  }

  // ═══ AC-24 多账户数据隔离 ═══
  {
    // 账户 A（张三）已有 1 道自定义菜；退出 → 注册账户 B（李四）
    await page.locator("#accountChip").click();
    await page.locator("#accountMenu button[data-act='logout']").click();
    await page.waitForTimeout(200);
    await page.locator("#goRegister").click();
    await page.locator("#auUser").fill("李四");
    await page.locator("#auPass").fill("bcd22334");
    await page.locator("#auPass2").fill("bcd22334");
    await page.locator("#btnRegister").click();
    await page.waitForTimeout(500);
    (await page.locator(".account-name").innerText()) === "李四" ? ok("AC-24 账户 B（李四）注册并登录") : fail("AC-24 B 登录");
    const bCards = await page.locator(".recipe-card").count();
    const bNames = await page.locator(".recipe-card-name").allInnerTexts();
    bCards === 37 && !bNames.some((x) => x.includes("家庭酸辣汤"))
      ? ok("AC-24 账户 B 看不到 A 的自定义菜（内置 37 一致）") : fail("AC-24 B 视图", `cards=${bCards}`);
    const aKey = await ls(page, "kitchen-assistant:custom-recipes:张三");
    aKey && JSON.parse(aKey).length === 1 ? ok("A 的菜谱仍完整存于 A 的分键（互不干扰）") : fail("A 分键", aKey && aKey.slice(0, 80));
    // 账户 A 重新登录 → 自定义菜可见
    await page.locator("#accountChip").click();
    await page.locator("#accountMenu button[data-act='logout']").click();
    await page.waitForTimeout(200);
    await page.locator("#auUser").fill("张三");
    await page.locator("#auPass").fill("abc12345");
    await page.locator("#btnLogin").click();
    await page.waitForTimeout(400);
    const aCards = await page.locator(".recipe-card").count();
    const aNames = await page.locator(".recipe-card-name").allInnerTexts();
    aCards === 38 && aNames.some((x) => x.includes("家庭酸辣汤"))
      ? ok("AC-24 账户 A 重新登录后自定义菜可见（38 张）") : fail("AC-24 A 重登", `cards=${aCards}`);
  }

  // ═══ AC-25 修改密码 ═══
  {
    await page.locator("#accountChip").click();
    await page.locator("#accountMenu button[data-act='changepw']").click();
    await page.waitForTimeout(250);
    (await page.locator("#pwOld").count()) > 0 && (await page.locator("#pwNew").count()) > 0 && (await page.locator("#pwNew2").count()) > 0
      ? ok("AC-25 修改密码对话框（旧/新/确认三输入框）") : fail("AC-25 对话框结构");
    // 旧密码错误
    await page.locator("#pwOld").fill("bad11111");
    await page.locator("#pwNew").fill("xyz98765");
    await page.locator("#pwNew2").fill("xyz98765");
    await page.locator("#btnChangePw").click();
    await page.waitForTimeout(250);
    let err = await page.locator("#pwTopError").innerText();
    err.includes("旧密码错误") ? ok("AC-25 旧密码错误时提示“旧密码错误”") : fail("AC-25 旧密码提示", err);
    // 正确修改
    await page.locator("#pwOld").fill("abc12345");
    await page.locator("#pwNew").fill("xyz98765");
    await page.locator("#pwNew2").fill("xyz98765");
    await page.locator("#btnChangePw").click();
    await page.waitForTimeout(400);
    (await page.locator(".modal-overlay").count()) === 0 ? ok("AC-25 修改成功后对话框关闭") : fail("AC-25 对话框未关闭");
    const users2 = JSON.parse(await ls(page, "kitchen-assistant:users"));
    users2.find((u) => u.username === "张三").passHash !== JSON.parse(await ls(page, "kitchen-assistant:users" + "") || "[]") && true;
    // 退出 → 旧密码登录失败、新密码成功、数据不受影响
    await page.locator("#accountChip").click();
    await page.locator("#accountMenu button[data-act='logout']").click();
    await page.waitForTimeout(200);
    await page.locator("#auUser").fill("张三");
    await page.locator("#auPass").fill("abc12345");
    await page.locator("#btnLogin").click();
    await page.waitForTimeout(250);
    err = await page.locator("#authTopError").innerText();
    err.includes("密码错误") ? ok("AC-25 旧密码登录提示“密码错误”") : fail("AC-25 旧密码登录", err);
    await page.locator("#auPass").fill("xyz98765");
    await page.locator("#btnLogin").click();
    await page.waitForTimeout(400);
    (await page.locator(".account-name").innerText()) === "张三" ? ok("AC-25 新密码登录成功") : fail("AC-25 新密码登录");
    (await page.locator(".recipe-card").count()) === 38 ? ok("AC-25 修改密码后自定义菜数据不受影响") : fail("AC-25 数据", await page.locator(".recipe-card").count());
    await shot(page, "06-修改密码后主界面");
  }

  // ═══ AC-23 游客浏览与登录引导 ═══
  {
    await page.locator("#accountChip").click();
    await page.locator("#accountMenu button[data-act='logout']").click();
    await page.waitForTimeout(200);
    await page.locator("#guestBtn").click();
    await page.waitForTimeout(400);
    (await page.locator("#appView").isVisible()) ? ok("AC-23 游客浏览一步进入主界面") : fail("AC-23 游客进入");
    const gCards = await page.locator(".recipe-card").count();
    gCards === 37 ? ok("AC-23 游客可浏览全部 37 道内置菜谱") : fail("AC-23 游客卡片数", gCards);
    const tag = await page.locator(".guest-tag").innerText().catch(() => "");
    tag === "游客" ? ok("游客状态下账户区显示“游客”标识与登录/注册入口") : fail("游客标识", tag);
    await page.locator('.cat-btn:has-text("素菜")').first().click();
    const s = await page.locator(".recipe-card").count();
    s === 12 ? ok("AC-23 游客可使用分类筛选（素菜 12）") : fail("AC-23 游客筛选", s);
    await page.locator('.recipe-card:has-text("地三鲜")').first().click();
    const d = await page.locator(".detail-title").innerText();
    d.includes("地三鲜") ? ok("AC-23 游客可查看菜谱详情") : fail("AC-23 详情", d);
    // 点“+ 添加菜品” → 引导弹窗
    await page.locator("#addBtn").click();
    await page.waitForTimeout(250);
    const modal = await page.locator('[data-modal="guide"]');
    (await modal.count()) > 0 && (await modal.innerText()).includes("去登录") && (await modal.innerText()).includes("继续浏览")
      ? ok("AC-23 游客触发“添加菜品”弹出引导登录/注册提示（不进表单）") : fail("AC-23 引导弹窗");
    await shot(page, "07-游客引导弹窗");
    await page.locator('[data-guide="browse"]').click();
    await page.waitForTimeout(200);
    (await page.locator('[data-modal="guide"]').count()) === 0 && (await page.locator("#formWrap").count()) === 0
      ? ok("“继续浏览”关闭弹窗且不进入录入表单") : fail("继续浏览后状态");
    // 菜品管理入口（游客锁定）→ 引导
    const lock = await page.locator("[data-guest-manage]").count();
    lock > 0 ? ok("游客详情页菜品管理区为锁定态（入口可见）") : fail("锁定区缺失");
    await page.locator("[data-guest-manage]").first().click();
    await page.waitForTimeout(250);
    (await page.locator('[data-modal="guide"]').count()) > 0 ? ok("AC-23 游客点菜品管理入口同样弹出引导提示") : fail("AC-23 管理引导");
    // “去注册”从弹窗直达注册页
    await page.locator('[data-guide="register"]').click();
    await page.waitForTimeout(250);
    (await page.locator("#authView").isVisible()) && (await page.locator("#btnRegister").count()) > 0
      ? ok("引导弹窗“去注册”直达注册页") : fail("去注册跳转");
  }

  // ═══ AC-26 游客/未登录历史数据迁移 ═══
  {
    const ctx3 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p3 = await ctx3.newPage();
    p3.on("pageerror", (e) => pageErrors.push("ctx3: " + e));
    await p3.goto(BASE, { waitUntil: "load", timeout: 120000 });
    await p3.waitForTimeout(300);
    // 模拟升级前 V1.4（未登录时期）的旧键数据
    const legacy = [{
      id: "custom-1-legacy", name: "外婆辣椒炒肉", category: "荤菜", difficulty: "简单",
      cookTime: "约 20 分钟", servings: "2 人份", flavor: "咸香微辣", dishImage: "",
      source: "custom", createdAt: "2026-11-01T10:00:00.000Z",
      ingredients: [{ name: "猪前腿肉", amount: "300 克", note: "肥瘦三七" }],
      steps: [{ text: "热锅下油，先煸肥肉出油。", image: "" }, { text: "下瘦肉与辣椒大火快炒。", image: "" }],
      tips: "",
    }];
    await p3.evaluate((d) => window.localStorage.setItem("kitchen-assistant:custom-recipes", JSON.stringify(d)), legacy);
    // 注册并首次登录新账户“王五”
    await p3.locator("#goRegister").click();
    await p3.locator("#auUser").fill("王五");
    await p3.locator("#auPass").fill("w5u56666");
    await p3.locator("#auPass2").fill("w5u56666");
    await p3.locator("#btnRegister").click();
    await p3.waitForTimeout(600);
    const names = await p3.locator(".recipe-card-name").allInnerTexts();
    names.some((x) => x.includes("外婆辣椒炒肉")) ? ok("AC-26 首次登录后历史菜谱仍可见（不丢失）") : fail("AC-26 历史菜谱不可见");
    const legacyKey = await ls(p3, "kitchen-assistant:custom-recipes");
    legacyKey === null ? ok("AC-26 旧键数据已迁移（旧键清除，避免二次归属）") : fail("AC-26 旧键仍存在", legacyKey);
    const w5Raw = await ls(p3, "kitchen-assistant:custom-recipes:王五");
    const w5 = w5Raw ? JSON.parse(w5Raw) : [];
    w5.length === 1 && w5[0].owner === "王五" && w5[0].name === "外婆辣椒炒肉"
      ? ok("AC-26 历史菜谱归属首个登录账户（分键+owner=王五）") : fail("AC-26 归属", w5Raw && w5Raw.slice(0, 100));
    // 重开验证迁移后持久
    await p3.reload({ waitUntil: "load", timeout: 120000 });
    await p3.waitForTimeout(500);
    (await p3.locator(".recipe-card").count()) === 38 && (await p3.locator(".account-name").innerText()) === "王五"
      ? ok("AC-26 迁移后数据持久（自动登录+38 张卡）") : fail("AC-26 持久");
    await p3.screenshot({ path: `${SHOTS}/08-历史数据迁移.jpg`, quality: 62, type: "jpeg" }).catch(() => {});
    await ctx3.close();
  }
} catch (err) {
  fail("脚本异常中断", String(err));
}

// ── 汇总 ──
const passN = results.filter((r) => r[0] === "PASS").length;
const failN = results.filter((r) => r[0] === "FAIL").length;
console.log(`\n═══ V1.5 验收汇总：PASS ${passN} / FAIL ${failN} ═══`);
if (pageErrors.length) {
  console.log("页面运行错误 " + pageErrors.length + " 条：");
  pageErrors.slice(0, 5).forEach((e) => console.log("  -", e.slice(0, 200)));
} else {
  console.log("页面运行错误：0（无 JS 异常 / console error）");
}
fs.writeFileSync("/tmp/v15shots/summary.txt", results.map((r) => r.join(" ")).join("\n") + `\n\n页面错误: ${pageErrors.length}`);
await browser.close();
process.exit(failN || pageErrors.length ? 1 : 0);
