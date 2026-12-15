"use strict";
/* ─────────────────────────────────────────────────────────────
   厨房助手 · 离线单文件版（vanilla JS）
   V1.4：菜品管理——每道菜品可删除、可修改所属分类（本机生效、持久保存）
   V1.5（PRD V1.5 4.8 FR-07）：本地离线账户体系——
     · 注册（用户名 2-20 字符本机唯一 / 密码 6-20 位含字母数字 / 确认密码）
     · 登录（“用户名不存在 / 密码错误”分类提示，用户名保留不清空）
     · 登录态保持（重开软件自动登录直达主界面）
     · 退出登录（账户菜单，回到登录页）
     · 修改密码（旧密码校验 + 新密码同强度规则，换新盐）
     · 游客浏览（可看全部内置菜谱；添加菜品/菜品管理触发引导登录提示）
     · 多账户数据隔离（自定义菜谱按账户分键存储，内置菜谱全员一致）
     · 历史数据迁移（旧键未归属菜谱在首次登录后归属该账户）
   存储（PRD 3.3）：users / session / custom-recipes:用户名 / deleted-ids / category-overrides
   密码安全（PRD 五）：随机盐 + SHA-256 哈希，绝不明文保存/显示/输出
   ───────────────────────────────────────────────────────────── */

// ── 基础工具 ──
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}
// 图片引用解析：内置 img:KEY → IMG[key]；自定义为 dataURL；无图 → ""
function imgSrc(ref) {
  if (!ref) return "";
  if (IMG[ref]) return IMG[ref];
  if (String(ref).indexOf("data:") === 0) return ref;
  return "";
}
// 占位图（缺图/加载失败统一显示，等价 SmartImage.Placeholder）
function ph(cls) {
  return '<div class="img-placeholder ' + cls + '" role="img" aria-label="暂无图片">'
    + '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
    + '<circle cx="32" cy="26" r="16" stroke="#C9B7A6" stroke-width="3"/>'
    + '<circle cx="32" cy="26" r="8" stroke="#C9B7A6" stroke-width="2.5"/>'
    + '<path d="M8 52 L18 42 M56 52 L46 42" stroke="#C9B7A6" stroke-width="3" stroke-linecap="round"/>'
    + "</svg></div>";
}
// 智能图片（等价 SmartImage：无图→占位；加载失败→占位）
function smartImg(src, alt, cls, eager) {
  const s = imgSrc(src);
  if (!s) return ph(cls);
  return '<img src="' + s + '" alt="' + esc(alt) + '" class="' + cls + '"'
    + (eager ? "" : ' loading="lazy"') + ' data-smart="1">';
}
// 图片加载失败 → 替换为占位图（捕获阶段监听，等价 onError）
document.addEventListener("error", (e) => {
  const t = e.target;
  if (t && t.tagName === "IMG" && t.getAttribute("data-smart")) {
    const cls = t.className || "";
    t.outerHTML = ph(cls);
  }
}, true);

// ── localStorage 读写（损坏时回退 fallback，PRD 4.9） ──
function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) { return fallback; }
}
function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) { return false; }
}

// ═══════════ V1.5 账户体系（FR-07）═══════════
// ── SHA-256（纯 JS 实现：UTF-8 编码，file:// 与安卓 WebView 均可用）──
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
const rotr = (x, n) => (x >>> n) | (x << (32 - n));
function sha256Hex(str) {
  const msg = [];
  for (let i = 0; i < str.length; i++) {
    const c = str.codePointAt(i);
    if (c > 0xffff) i++;
    if (c < 0x80) msg.push(c);
    else if (c < 0x800) msg.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) msg.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else msg.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = msg.length * 8;
  const p = msg.concat([0x80]);
  while (p.length % 64 !== 56) p.push(0);
  p.push((bitLen / 0x100000000) >>> 24, ((bitLen / 0x100000000) >>> 16) & 255,
    ((bitLen / 0x100000000) >>> 8) & 255, (bitLen / 0x100000000) & 255,
    (bitLen >>> 24) & 255, (bitLen >>> 16) & 255, (bitLen >>> 8) & 255, bitLen & 255);
  const w = new Array(64);
  for (let off = 0; off < p.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = (p[off + 4 * i] << 24) | (p[off + 4 * i + 1] << 16) | (p[off + 4 * i + 2] << 8) | p[off + 4 * i + 3];
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + SHA256_K[i] + w[i]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
    h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
  }
  return h.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
// 随机盐（优先 CSPRNG，回退 Math.random）
function randHex(n) {
  try {
    if (window.crypto && window.crypto.getRandomValues) {
      const bytes = new Uint8Array(n);
      window.crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => (b < 16 ? "0" : "") + b.toString(16)).join("");
    }
  } catch (e) { /* 回退到 Math.random */ }
  let out = "";
  for (let i = 0; i < n; i++) {
    const b = Math.floor(Math.random() * 256);
    out += (b < 16 ? "0" : "") + b.toString(16);
  }
  return out;
}

// ── 账户存储键（PRD 3.3 存储设计） ──
const USERS_KEY = "kitchen-assistant:users";                       // 账户表
const SESSION_KEY = "kitchen-assistant:session";                   // 登录态
const LEGACY_CUSTOM_KEY = "kitchen-assistant:custom-recipes";      // V1.4 及游客时期历史菜谱（首次登录后迁移）
const DELETED_KEY = "kitchen-assistant:deleted-ids";                // 设备级：已删除内置菜谱 id
const CAT_OVERRIDE_KEY = "kitchen-assistant:category-overrides";   // 设备级：内置菜谱分类覆盖
const customKeyFor = (u) => "kitchen-assistant:custom-recipes:" + u; // 按账户分键

function loadUsers() {
  const a = loadJson(USERS_KEY, []);
  if (!Array.isArray(a)) return [];   // 账户表损坏 → 视为空表（注册时重建，PRD 4.9）
  return a.filter((u) => u && typeof u.username === "string" && typeof u.passHash === "string" && typeof u.salt === "string");
}
function saveUsers(list) { return writeJson(USERS_KEY, list); }

let sessionUser = null;   // 当前登录用户名；null = 游客/未登录
function isGuest() { return !sessionUser; }

// 当前登录账户的自定义菜谱（游客恒为空：历史菜谱待首次登录归属）
let customRecipes = [];
function reloadCustomRecipes() {
  let list = sessionUser ? loadJson(customKeyFor(sessionUser), []) : [];
  if (!Array.isArray(list)) list = [];
  customRecipes = list.map((r) => {
    if (r.category === "面食") return Object.assign({}, r, { category: "主食" });  // V1.4 分类更名迁移
    return r.category ? r : Object.assign({}, r, { category: "荤菜" });            // 历史无分类兜底
  });
}
function saveCustomRecipes(list) {
  if (!sessionUser) return false;   // 游客无个人存储（正常流程游客没有录入入口）
  return writeJson(customKeyFor(sessionUser), list);
}

// 历史数据迁移（FR-07）：旧键未归属菜谱 → 首次登录账户认领，数据不丢失
function migrateLegacyData(user) {
  let legacy;
  try {
    const raw = window.localStorage.getItem(LEGACY_CUSTOM_KEY);
    if (!raw) return false;
    legacy = JSON.parse(raw);
  } catch (e) {
    try { window.localStorage.removeItem(LEGACY_CUSTOM_KEY); } catch (e2) {}
    return false;
  }
  if (!Array.isArray(legacy) || !legacy.length) {
    try { window.localStorage.removeItem(LEGACY_CUSTOM_KEY); } catch (e) {}
    return false;
  }
  const existing = loadJson(customKeyFor(user), []);
  if (Array.isArray(existing) && existing.length) return false;   // 该账户已有归属数据，不再重复认领
  const migrated = legacy.map((r) => {
    const c = Object.assign({}, r, { owner: user });
    if (c.category === "面食") c.category = "主食";
    if (!c.category) c.category = "荤菜";
    return c;
  });
  try {
    window.localStorage.setItem(customKeyFor(user), JSON.stringify(migrated));
    window.localStorage.removeItem(LEGACY_CUSTOM_KEY);
    return true;
  } catch (e) { return false; }
}

// ── 账户校验规则（PRD 4.8 FR-07） ──
const RULE_USERNAME = "用户名 2-20 字符（支持中文、字母、数字、下划线）";
const RULE_PASSWORD = "密码 6-20 位，需包含字母和数字";
const RULE_CONFIRM = "请再次输入相同的密码";
function validUsername(u) {
  if (!u) return "请输入用户名";
  const n = Array.from(u).length;
  if (n < 2 || n > 20) return "用户名须为 2-20 个字符";
  if (!/^[\u4e00-\u9fa5A-Za-z0-9_]+$/.test(u)) return "用户名仅支持中文、字母、数字、下划线";
  return "";
}
function validPassword(p) {
  if (!p) return "请输入密码";
  if (p.length < 6 || p.length > 20) return "密码须为 6-20 位";
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return "密码须同时包含字母和数字";
  return "";
}

// ── 账户登录/注册表单状态 ──
let authMode = "login";            // login | register
let authState = null;              // { username, password, confirmPw, topError }
let pwDlg = null;                 // 修改密码弹窗状态 { old, npw, npw2, topError }
let guideSource = null;            // 游客引导来源：add | manage
function newAuthState() { return { username: "", password: "", confirmPw: "", topError: "" }; }

// 字段错误定点渲染（不整页重渲染，输入焦点不丢）
function paintAuthErr(inputId, hintId, msg, rule) {
  const input = $("#" + inputId), hint = $("#" + hintId);
  if (!input || !hint) return;
  if (msg) {
    input.classList.add("err");
    hint.classList.add("err");
    hint.textContent = msg;
  } else {
    input.classList.remove("err");
    hint.classList.remove("err");
    hint.textContent = rule;
  }
}
// 实时校验（登录/注册页输入时逐字段提示，PRD 3.5）
function liveAuth() {
  const s = authState;
  const un = s.username.trim();
  paintAuthErr("auUser", "hint-username", un ? validUsername(un) : "", RULE_USERNAME);
  paintAuthErr("auPass", "hint-password", s.password ? validPassword(s.password) : "", RULE_PASSWORD);
  if (authMode === "register") {
    const eC = s.confirmPw && s.confirmPw !== s.password ? "两次输入的密码不一致" : "";
    paintAuthErr("auPass2", "hint-confirm", eC, RULE_CONFIRM);
  }
}
function livePwDlg() {
  const d = pwDlg;
  if (!d) return;
  paintAuthErr("pwOld", "hint-old", "", "当前账户的登录密码");
  paintAuthErr("pwNew", "hint-npw", d.npw ? validPassword(d.npw) : "", RULE_PASSWORD);
  const e2 = d.npw2 && d.npw2 !== d.npw ? "两次输入的新密码不一致" : "";
  paintAuthErr("pwNew2", "hint-npw2", e2, "请再次输入相同的新密码");
}

// ── 登录页 / 注册页（PRD 3.5 视觉规范） ──
function authLogoHtml() {
  return '<div class="auth-logo">'
    + '<svg viewBox="0 0 24 24" fill="#E8542F" aria-hidden="true"><path d="M12 2c1.5 3-1 4.5-1 7 0 1.7 1.3 3 3 3 .4 0 .8-.1 1.2-.2-.4 2.6-2.7 5.2-6.2 5.2A6.9 6.9 0 0 1 2 12c0-2.4 1.3-4.5 3.2-5.7-.1 1 .3 1.9 1 2.4C6.5 6.2 8.6 4 12 2z"/></svg>'
    + '</div><div class="auth-name">厨房助手</div>'
    + '<div class="auth-tag">家常菜谱 · 备料跟做 · 离线版</div>';
}
function pwInputHtml(id, label, hintId, rule, ph, autoComplete) {
  return '<div class="auth-field"><label class="auth-label" for="' + id + '">' + label + '</label>'
    + '<div class="auth-input-wrap">'
    + '<input id="' + id + '" type="password" class="auth-input" placeholder="' + ph + '" autocomplete="' + autoComplete + '" maxlength="20">'
    + '<button type="button" class="auth-eye" data-eye="' + id + '" title="显示 / 隐藏密码">显</button>'
    + '</div><div class="auth-hint" id="' + hintId + '">' + rule + '</div></div>';
}
function loginHtml() {
  return '<div class="auth-card">'
    + authLogoHtml()
    + '<div class="auth-field"><label class="auth-label" for="auUser">用户名</label>'
    + '<div class="auth-input-wrap"><input id="auUser" class="auth-input" value="' + esc(authState.username) + '" placeholder="请输入用户名" autocomplete="username" maxlength="20"></div>'
    + '<div class="auth-hint" id="hint-username">' + RULE_USERNAME + '</div></div>'
    + pwInputHtml("auPass", "密码", "hint-password", RULE_PASSWORD, "请输入密码", "current-password")
    + '<div class="auth-error" id="authTopError">' + esc(authState.topError) + '</div>'
    + '<button type="button" class="btn-auth" id="btnLogin">登 录</button>'
    + '<div class="auth-switch">新建账户，<span class="auth-link" id="goRegister">去注册</span></div>'
    + '</div>'
    + '<div class="guest-entry"><button type="button" class="guest-link" id="guestBtn">游客浏览</button></div>'
    + '<div class="auth-notice">账户与个人菜谱仅保存在本机（不联网、不上传）；换设备、卸载重装或清除浏览器数据后，账户与个人菜谱无法找回，重要菜谱请自行留底。</div>';
}
function registerHtml() {
  return '<div class="auth-card">'
    + '<div class="auth-back"><span class="auth-link" id="backLogin">← 返回登录</span></div>'
    + authLogoHtml()
    + '<div class="auth-field"><label class="auth-label" for="auUser">用户名</label>'
    + '<div class="auth-input-wrap"><input id="auUser" class="auth-input" value="' + esc(authState.username) + '" placeholder="请设置用户名" autocomplete="username" maxlength="20"></div>'
    + '<div class="auth-hint" id="hint-username">' + RULE_USERNAME + '</div></div>'
    + pwInputHtml("auPass", "密码", "hint-password", RULE_PASSWORD, "请设置密码", "new-password")
    + pwInputHtml("auPass2", "确认密码", "hint-confirm", RULE_CONFIRM, "请再次输入密码", "new-password")
    + '<div class="auth-error" id="authTopError">' + esc(authState.topError) + '</div>'
    + '<button type="button" class="btn-auth" id="btnRegister">注 册</button>'
    + '</div>'
    + '<div class="auth-notice">注册即在本机创建离线账户：不联网、不上传；清除浏览器数据或换设备后账户无法找回。</div>';
}
function renderAuthView() {
  const v = $("#authView");
  if (!v) return;
  v.innerHTML = authMode === "register" ? registerHtml() : loginHtml();
  const first = $("#auUser");
  if (first) first.focus();
}

// ── 登录 / 注册动作 ──
function handleLogin() {
  const s = authState;
  s.username = ($("#auUser") || { value: s.username }).value;
  s.password = ($("#auPass") || { value: "" }).value;
  const un = s.username.trim();
  const eu = validUsername(un);
  const ep = s.password ? validPassword(s.password) : "";
  if (eu || ep) {
    s.topError = "";
    paintAuthErr("auUser", "hint-username", eu, RULE_USERNAME);
    paintAuthErr("auPass", "hint-password", ep || (s.password ? validPassword(s.password) : "请输入密码"), RULE_PASSWORD);
    if (!ep && !s.password) paintAuthErr("auPass", "hint-password", "请输入密码", RULE_PASSWORD);
    focusFirstAuthError();
    return;
  }
  const users = loadUsers();
  const acc = users.find((u) => u.username === un);
  if (!acc) {                                     // 分类提示：用户名不存在（用户名保留）
    s.username = un; s.password = ""; s.topError = "用户名不存在";
    renderAuthView();
    const i = $("#auPass"); if (i) i.focus();
    return;
  }
  if (sha256Hex(acc.salt + s.password) !== acc.passHash) {  // 分类提示：密码错误
    s.username = un; s.password = ""; s.topError = "密码错误";
    renderAuthView();
    const i = $("#auPass"); if (i) i.focus();
    return;
  }
  completeLogin(un);
}
function handleRegister() {
  const s = authState;
  s.username = ($("#auUser") || { value: s.username }).value;
  s.password = ($("#auPass") || { value: "" }).value;
  s.confirmPw = ($("#auPass2") || { value: "" }).value;
  const un = s.username.trim();
  const eu = validUsername(un);
  const ep = validPassword(s.password);
  const ec = s.confirmPw === s.password ? "" : (s.confirmPw ? "两次输入的密码不一致" : "请再次输入密码");
  if (eu || ep || ec) {
    s.topError = "";
    paintAuthErr("auUser", "hint-username", eu, RULE_USERNAME);
    paintAuthErr("auPass", "hint-password", ep, RULE_PASSWORD);
    paintAuthErr("auPass2", "hint-confirm", ec, RULE_CONFIRM);
    focusFirstAuthError();
    return;
  }
  const users = loadUsers();
  if (users.some((u) => u.username === un)) {
    s.topError = "";
    paintAuthErr("auUser", "hint-username", "用户名已存在", RULE_USERNAME);
    focusFirstAuthError();
    return;
  }
  const salt = randHex(16);
  const account = {
    username: un,
    salt: salt,
    passHash: sha256Hex(salt + s.password),
    createdAt: new Date().toISOString(),
  };
  if (!saveUsers(users.concat([account]))) {
    s.topError = "注册失败：本机存储不可用（可能是浏览器隐私模式），请调整后重试";
    renderAuthView();
    return;
  }
  completeLogin(un);   // 注册成功 → 自动登录进入主界面（PRD 4.8）
}
function focusFirstAuthError() {
  const order = authMode === "register" ? ["auUser", "auPass", "auPass2"] : ["auUser", "auPass"];
  for (const id of order) {
    const el = $("#" + id);
    if (el && el.classList.contains("err")) { el.focus(); return; }
  }
}

// ── 登录完成 / 游客浏览 / 退出登录 ──
function resetAppState() {
  customRecipesLoaded();   // 确保 customRecipes 已按账户加载
  mode = "detail";
  activeCategory = "全部";
  deleteArmed = false;
  formState = null;
  storageWarning = false;
  selectedId = BUILTIN_RECIPES[0].id;
  if (!allRecipes().find((r) => r.id === selectedId)) {
    const first = allRecipes()[0];
    selectedId = first ? first.id : "";
  }
}
function customRecipesLoaded() { reloadCustomRecipes(); }
function completeLogin(u) {
  migrateLegacyData(u);   // 首次登录认领游客时期/V1.4 历史菜谱
  sessionUser = u;
  writeJson(SESSION_KEY, { username: u, at: new Date().toISOString() });   // 登录态保持
  guideSource = null; pwDlg = null; renderModal();
  resetAppState();
  showAppView();
}
function enterGuest() {
  sessionUser = null;
  resetAppState();        // 游客：customRecipes 恒为空
  showAppView();
}
function handleLogout() {
  try { window.localStorage.removeItem(SESSION_KEY); } catch (e) {}
  sessionUser = null;
  pwDlg = null; guideSource = null; renderModal();
  clearToast();
  showAuthView("login");   // 退出 → 回到登录页，重开不再自动登录
}
function showAuthView(mode) {
  authMode = mode || "login";
  authState = newAuthState();
  clearToast();   // 切换视图时清除残留轻提示
  const av = $("#authView"), ap = $("#appView");
  if (av) av.hidden = false;
  if (ap) ap.hidden = true;
  renderAuthView();
}
function showAppView() {
  const av = $("#authView"), ap = $("#appView");
  if (av) av.hidden = true;
  if (ap) ap.hidden = false;
  renderAll();
}

// ── 主界面右上角账户区（PRD 3.5） ──
function renderTopbar() {
  const bar = $("#topbar");
  if (!bar) return;
  if (sessionUser) {
    const first = Array.from(sessionUser)[0] || "客";
    bar.innerHTML = '<div class="account-area">'
      + '<button type="button" class="account-chip" id="accountChip" aria-haspopup="menu" aria-expanded="false">'
      + '<span class="avatar">' + esc(first) + '</span>'
      + '<span class="account-name">' + esc(sessionUser) + '</span>'
      + '<span class="account-caret">▾</span></button>'
      + '<div class="account-menu" id="accountMenu" hidden>'
      + '<button type="button" data-act="changepw">修改密码</button>'
      + '<button type="button" data-act="logout">退出登录</button>'
      + '</div></div>';
  } else {
    bar.innerHTML = '<div class="guest-actions">'
      + '<span class="avatar guest">客</span><span class="guest-tag">游客</span>'
      + '<button type="button" class="link-btn" data-guest-login="1">登录</button>'
      + '<button type="button" class="link-btn primary" data-guest-register="1">注册</button>'
      + '</div>';
  }
}
function openChangePw() {
  pwDlg = { old: "", npw: "", npw2: "", topError: "" };
  renderModal();
}
// 游客触发个人功能 → 打开引导登录/注册弹窗（PRD 4.8：去登录 / 去注册 / 继续浏览）
function openGuide(source) {
  guideSource = source;
  renderModal();
}
function renderModal() {
  const root = $("#modalRoot");
  if (!root) return;
  if (pwDlg) { root.innerHTML = pwDialogHtml(); const f = $("#pwOld"); if (f) f.focus(); return; }
  if (guideSource) { root.innerHTML = guideHtml(); return; }
  root.innerHTML = "";
}
function guideHtml() {
  const fn = guideSource === "add" ? "「+ 添加菜品」" : "「菜品管理」";
  return '<div class="modal-overlay" data-modal="guide"><div class="modal-card">'
    + '<div class="modal-title">登录后使用个人功能</div>'
    + '<div class="modal-text">游客可浏览全部内置菜谱与分类筛选、查看详情；' + fn + '属于个人功能，需要登录账户后使用。账户与个人菜谱仅保存在本机，不联网、不上传。</div>'
    + '<div class="modal-actions">'
    + '<button type="button" class="btn-modal primary" data-guide="login">去登录</button>'
    + '<button type="button" class="btn-modal ghost" data-guide="register">去注册</button>'
    + '<button type="button" class="btn-modal ghost" data-guide="browse">继续浏览</button>'
    + '</div></div></div>';
}
function pwDialogHtml() {
  return '<div class="modal-overlay" data-modal="pw"><div class="modal-card">'
    + '<div class="modal-title">修改密码</div>'
    + '<div class="auth-field"><label class="auth-label" for="pwOld">旧密码</label>'
    + '<div class="auth-input-wrap">'
    + '<input id="pwOld" type="password" class="auth-input" placeholder="请输入当前密码" maxlength="20" autocomplete="current-password">'
    + '<button type="button" class="auth-eye" data-eye="pwOld" title="显示 / 隐藏密码">显</button>'
    + '</div><div class="auth-hint" id="hint-old">当前账户的登录密码</div></div>'
    + pwInputHtml("pwNew", "新密码", "hint-npw", RULE_PASSWORD, "请输入新密码", "new-password")
    + pwInputHtml("pwNew2", "确认新密码", "hint-npw2", "请再次输入相同的新密码", "请再次输入新密码", "new-password")
    + '<div class="auth-error" id="pwTopError">' + esc(pwDlg.topError) + '</div>'
    + '<div class="modal-actions">'
    + '<button type="button" class="btn-modal primary" id="btnChangePw">确认修改</button>'
    + '<button type="button" class="btn-modal ghost" id="btnCancelPw">取消</button>'
    + '</div></div></div>';
}
function handleGuide(act) {
  guideSource = null;
  renderModal();
  if (act === "login") showAuthView("login");
  else if (act === "register") showAuthView("register");
  // browse：继续留在主界面浏览
}
function handleChangePassword() {
  const d = pwDlg;
  if (!d) return;
  d.old = ($("#pwOld") || { value: d.old }).value;
  d.npw = ($("#pwNew") || { value: d.npw }).value;
  d.npw2 = ($("#pwNew2") || { value: d.npw2 }).value;
  const eo = d.old ? "" : "请输入旧密码";
  const en = validPassword(d.npw);
  const ec = d.npw2 === d.npw ? "" : (d.npw2 ? "两次输入的新密码不一致" : "请再次输入新密码");
  if (eo || en || ec) {
    d.topError = "";
    paintAuthErr("pwOld", "hint-old", eo, "当前账户的登录密码");
    paintAuthErr("pwNew", "hint-npw", en, RULE_PASSWORD);
    paintAuthErr("pwNew2", "hint-npw2", ec, "请再次输入相同的新密码");
    if (eo) { const i = $("#pwOld"); if (i) i.focus(); }
    else if (en) { const i = $("#pwNew"); if (i) i.focus(); }
    else { const i = $("#pwNew2"); if (i) i.focus(); }
    return;
  }
  const users = loadUsers();
  const acc = users.find((u) => u.username === sessionUser);
  if (!acc) {
    d.topError = "账户数据异常，请退出登录后重新登录再试";
    renderModal();
    return;
  }
  if (sha256Hex(acc.salt + d.old) !== acc.passHash) {
    d.topError = "旧密码错误";
    renderModal();   // 旧密码框清空聚焦
    return;
  }
  const salt = randHex(16);   // 换新盐，旧哈希即刻失效
  acc.salt = salt;
  acc.passHash = sha256Hex(salt + d.npw);
  if (!saveUsers(users)) {
    d.topError = "保存失败：本机存储不可用，密码未修改";
    renderModal();
    return;
  }
  pwDlg = null;
  renderModal();
  showToast("密码已修改，下次登录请使用新密码");
}
function toggleEye(eyeBtn) {
  const input = document.getElementById(eyeBtn.getAttribute("data-eye"));
  if (!input) return;
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  eyeBtn.textContent = show ? "隐" : "显";
}
let toastTimer = null;
function clearToast() {
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  const t = $("#appToast");
  if (t && t.parentNode) t.parentNode.removeChild(t);
}
function showToast(msg) {
  let t = $("#appToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "appToast";
    t.className = "toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (t && t.parentNode) t.parentNode.removeChild(t);
    toastTimer = null;
  }, 2800);
}

// ── V1.4 菜品管理：设备级设置（对所有账户与游客生效） ──
let deletedIds = loadJson(DELETED_KEY, []);
if (!Array.isArray(deletedIds)) deletedIds = [];
let catOverrides = loadJson(CAT_OVERRIDE_KEY, {});
if (!catOverrides || Array.isArray(catOverrides) || typeof catOverrides !== "object") catOverrides = {};
function saveDeletedIds() { return writeJson(DELETED_KEY, deletedIds); }
function saveCatOverrides() { return writeJson(CAT_OVERRIDE_KEY, catOverrides); }

// ── 图片压缩 / 校验（FR-04，与 Web 版 lib/storage.js 一致） ──
const AMOUNT_UNITS = ["克", "毫升", "瓷勺", "茶勺", "个", "片", "颗", "朵", "根", "段", "只", "袋"];
const DIFFICULTIES = ["简单", "中等", "较难"];

function validateImageFile(file) {
  if (!file) return null;
  const okType = ["image/jpeg", "image/png", "image/webp"].indexOf(file.type) >= 0;
  if (!okType) return "仅支持 JPG / PNG / WebP 格式图片";
  if (file.size > 5 * 1024 * 1024) return "图片超过 5MB，将自动压缩后保存";
  return null;
}
async function compressImage(file, maxPx, quality) {
  maxPx = maxPx || 800; quality = quality || 0.8;
  const bitmap = await new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("图片读取失败")); };
    img.src = url;
  });
  const w = bitmap.naturalWidth, h = bitmap.naturalHeight;
  const scale = Math.min(1, maxPx / Math.max(w, h));
  const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
  const canvas = document.createElement("canvas");
  canvas.width = cw; canvas.height = ch;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FFF9F2";
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(bitmap, 0, 0, cw, ch);
  return canvas.toDataURL("image/jpeg", quality);
}

// ── 应用状态（等价 app/page.jsx） ──
let selectedId = BUILTIN_RECIPES[0].id;
let mode = "detail";            // detail | add
let activeCategory = "全部";    // FR-05：全部 + 七个分类
let storageWarning = false;     // 写入失败提示
let formState = null;           // 添加菜品表单状态
let deleteArmed = false;        // V1.4：删除二次确认状态

// 内置菜谱按“已删除 + 分类覆盖”生成有效列表，列表/筛选/详情全部走此出口
function effectiveBuiltins() {
  const hidden = {};
  for (const id of deletedIds) hidden[id] = 1;
  const out = [];
  for (const r of BUILTIN_RECIPES) {
    if (hidden[r.id]) continue;
    const ov = catOverrides[r.id];
    out.push(ov && ov !== r.category ? Object.assign({}, r, { category: ov }) : r);
  }
  return out;
}
function allRecipes() { return effectiveBuiltins().concat(customRecipes); }
function selectedRecipe() {
  return allRecipes().find((r) => r.id === selectedId) || allRecipes()[0] || null;
}

// ── 左栏：分类筛选条 + 菜谱列表 ──
function renderCatBar() {
  $("#catBar").innerHTML = ["全部"].concat(CATEGORIES).map((c) =>
    '<button type="button" class="cat-btn' + (c === activeCategory ? " active" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>"
  ).join("");
}
function recipeCardHtml(r) {
  const selected = mode !== "add" && r.id === selectedId;
  return '<div class="recipe-card' + (selected ? " selected" : "") + '" data-id="' + esc(r.id) + '" role="button" aria-pressed="' + !!selected + '">'
    + smartImg(r.dishImage, r.name, "recipe-thumb")
    + '<div class="recipe-card-info"><div class="recipe-card-name">' + esc(r.name)
    + (r.source === "custom" ? '<span class="badge-custom">自定义</span>' : "")
    + '</div><div class="recipe-card-meta"><span>难度 ' + esc(r.difficulty || "中等") + "</span><span>" + esc(r.cookTime || "") + "</span></div></div></div>";
}
function renderList() {
  const all = allRecipes();
  let html = "";
  if (activeCategory === "全部") {
    for (const g of CATEGORIES) {
      const items = all.filter((r) => r.category === g);
      if (!items.length) continue;
      html += '<div class="cat-group"><div class="cat-group-title"><span>' + esc(g) + "</span><span>" + items.length + " 道</span></div>"
        + items.map(recipeCardHtml).join("") + "</div>";
    }
    html = html || '<div class="cat-empty">该分类暂无菜谱</div>';
  } else {
    const shown = all.filter((r) => r.category === activeCategory);
    html = shown.length ? shown.map(recipeCardHtml).join("") : '<div class="cat-empty">该分类暂无菜谱</div>';
  }
  $("#recipeList").innerHTML = html;
}

// ── 右栏：菜谱详情（FR-02） ──
function renderDetail() {
  const panel = $("#detailPanel");
  panel.scrollTop = 0; // 切换菜谱/视图时详情回到顶部
  if (mode === "add") { renderForm(); return; }
  const r = selectedRecipe();
  if (!r) {
    panel.innerHTML = '<div class="tips-box">暂无菜谱</div>'
      + (deletedIds.length && sessionUser
        ? '<div class="section-title" style="margin-top:18px">菜品管理</div><div class="manage-box">'
          + '<button type="button" class="btn-ghost-mini" data-restore="1">恢复已删除的内置菜品（' + deletedIds.length + " 道）</button>"
          + '<div class="manage-note">内置菜品删除后可通过此按钮找回；自定义菜品删除后无法恢复。</div></div>'
        : "");
    return;
  }

  const hasCat = (r.ingredients || []).some((i) => i.category);
  const tags =
    (r.category ? '<span class="tag cat-tag">分类：' + esc(r.category) + "</span>" : "")
    + '<span class="tag">难度：' + esc(r.difficulty || "中等") + "</span>"
    + '<span class="tag">时长：' + esc(r.cookTime || "时长自定") + "</span>"
    + '<span class="tag">份量：' + esc(r.servings || "份量自定") + "</span>";
  const ingRows = (r.ingredients || []).map((ing) =>
    "<tr>" + (hasCat ? '<td class="muted">' + esc(ing.category || "—") + "</td>" : "")
    + "<td>" + esc(ing.name) + '</td><td class="amount">' + esc(ing.amount) + "</td>"
    + '<td class="' + (ing.note ? "" : "muted") + '">' + esc(ing.note || "—") + "</td></tr>"
  ).join("");
  const steps = (r.steps || []).map((s, i) =>
    '<div class="step-item"><div class="step-no">' + (i + 1) + "</div>"
    + smartImg(s.image, "第 " + (i + 1) + " 步配图", "step-img")
    + '<div class="step-text">' + esc(s.text) + "</div></div>"
  ).join("");
  const warn = storageWarning
    ? '<div class="form-warn" style="margin-bottom:14px">上次保存未能写入本地存储（可能是浏览器隐私模式），本次会话内可正常使用，刷新后可能无法保留。</div>'
    : "";

  panel.innerHTML = warn
    + smartImg(r.dishImage, r.name + " 成品图", "detail-hero", true)
    + '<div class="detail-head"><div class="detail-title">' + esc(r.name)
    + (r.source === "custom" ? '<span class="badge-custom">自定义</span>' : "") + "</div>"
    + '<div class="detail-flavor">' + esc(r.flavor || "家常口味") + "</div>"
    + '<div class="tag-row">' + tags + "</div></div>"
    + '<div class="section-title">食材清单</div>'
    + '<table class="ing-table"><thead><tr>' + (hasCat ? "<th>类别</th>" : "")
    + "<th>食材名称</th><th>用量</th><th>备注</th></tr></thead><tbody>" + ingRows + "</tbody></table>"
    + '<div class="section-title">烹饪步骤（共 ' + (r.steps || []).length + ' 步）</div>' + steps
    + (r.tips ? '<div class="section-title">小贴士</div><div class="tips-box"><b>小贴士：</b>' + esc(r.tips) + "</div>" : "")
    + manageHtml(r);
}

// ── 菜品管理区（V1.4 登录后可用；V1.5 游客锁定 + 引导登录） ──
function manageHtml(r) {
  if (!sessionUser) {
    // 游客：菜品管理不可用，点击弹出引导登录/注册提示（PRD 4.8 / AC-23）
    return '<div class="section-title">菜品管理</div>'
      + '<div class="manage-box disabled" data-guest-manage="1" role="button" tabindex="0" title="登录后可用">'
      + '<div class="manage-lock">游客状态下「菜品管理」不可用：登录后可修改所属分类、删除菜品、找回已删除的内置菜品。点此登录。</div></div>';
  }
  const cur = r.category || CATEGORIES[0];
  const select = '<select class="select" id="manageCategory" aria-label="修改菜品分类">'
    + CATEGORIES.map((c) => '<option value="' + esc(c) + '"' + (c === cur ? " selected" : "") + ">" + esc(c) + "</option>").join("")
    + "</select>";
  const delRow = deleteArmed
    ? '<button type="button" class="btn-danger" data-del-confirm="1">确认删除「' + esc(r.name) + '」</button>'
      + '<button type="button" class="btn-ghost-mini" data-del-cancel="1">不删了</button>'
      + '<div class="manage-warn">删除后该菜品将从菜谱列表移除并保存在本机' + (r.source === "custom" ? "；自定义菜品删除后无法恢复" : "") + "。</div>"
    : '<button type="button" class="btn-danger" data-del-recipe="1">删除该菜品</button>';
  const restoreRow = deletedIds.length
    ? '<button type="button" class="btn-ghost-mini" data-restore="1">恢复已删除的内置菜品（' + deletedIds.length + " 道）</button>"
    : "";
  return '<div class="section-title">菜品管理</div>'
    + '<div class="manage-box">'
    + '<div class="manage-row"><span class="manage-label">所属分类</span>' + select
    + '<button type="button" class="btn-mini" data-apply-cat="1">修改分类</button></div>'
    + '<div class="manage-row">' + delRow + "</div>"
    + (restoreRow ? '<div class="manage-row">' + restoreRow + "</div>" : "")
    + '<div class="manage-note">分类修改与删除仅对本机生效，保存在浏览器本地存储中，刷新或重开软件后仍然保持；内置菜品删除后可点上方按钮找回，自定义菜品删除后无法恢复。</div>'
    + "</div>";
}

// ── 右栏：添加菜品表单（FR-04） ──
const emptyIng = () => ({ name: "", num: "", unit: "克", note: "" });
function newFormState(existingCount) {
  return {
    existingCount: existingCount,
    name: "", category: "", difficulty: "中等",
    cookTime: "", servings: "", flavor: "", tips: "",
    dishImage: "",
    ings: [emptyIng(), emptyIng(), emptyIng()],
    steps: [{ text: "", image: "" }],
    errors: [], warn: "",
    errName: false, errCategory: false, errIngAmounts: [], errSteps: false,
  };
}
function ingRowHtml(g, i) {
  return '<div class="ing-row">'
    + '<input class="input name" data-ing="' + i + ':name" value="' + esc(g.name) + '" placeholder="食材名称" maxlength="30">'
    + '<div class="amount-wrap">'
    + '<input class="input num' + (formState.errIngAmounts.indexOf(i) >= 0 ? " err" : "") + '" data-ing="' + i + ':num" value="' + esc(g.num) + '" placeholder="用量数字" inputmode="decimal" maxlength="10">'
    + '<select class="select unit" data-ing="' + i + ':unit">'
    + AMOUNT_UNITS.map((u) => '<option' + (u === g.unit ? " selected" : "") + ">" + u + "</option>").join("")
    + "</select></div>"
    + '<input class="input note" data-ing="' + i + ':note" value="' + esc(g.note) + '" placeholder="备注（可空）" maxlength="40">'
    + '<div class="row-tools"><button type="button" class="icon-btn" data-del-ing="' + i + '" title="删除该行">×</button></div>'
    + "</div>";
}
function stepRowHtml(s, i) {
  const imgPart = s.image
    ? '<img class="step-img-thumb" src="' + esc(s.image) + '" alt="步骤图预览" data-stepimg="' + i + '" title="点击移除图片">'
    : '<label class="step-img-upload" title="上传步骤图（选填）"><span>步骤图</span><span style="font-size:11px">选填</span>'
      + '<input type="file" accept="image/jpeg,image/png,image/webp" hidden data-file="' + i + '"></label>';
  return '<div class="step-row">'
    + '<textarea class="textarea' + (formState.errSteps ? " err" : "") + '" style="flex:1" data-step="' + i + '" placeholder="第 ' + (i + 1) + ' 步做法描述（如火候、时长、用量）" maxlength="300">' + esc(s.text) + "</textarea>"
    + imgPart
    + '<div class="row-tools"><button type="button" class="icon-btn" data-del-step="' + i + '" title="删除该步">×</button></div>'
    + "</div>";
}
function renderForm() {
  const f = formState;
  $("#detailPanel").innerHTML =
    '<div class="form-wrap" id="formWrap">'
    + '<div class="form-title">添加菜品</div>'
    + '<div class="form-sub">录入你的拿手菜：保存后与内置菜谱一样，点击即可查看食材与步骤。</div>'
    + '<div class="field"><label class="field-label">菜品成品图（选填，未上传时显示占位图）</label>'
    + '<div class="hero-upload" id="heroUpload" role="button">'
    + (f.dishImage ? '<img src="' + esc(f.dishImage) + '" alt="成品图预览">' : "<span>点击上传成品图<br>JPG / PNG / WebP</span>")
    + "</div>"
    + '<input type="file" accept="image/jpeg,image/png,image/webp" hidden id="heroFile">'
    + "</div>"
    + '<div class="field"><label class="field-label">菜名<span class="req">*</span></label>'
    + '<input class="input' + (f.errName ? " err" : "") + '" id="fName" value="' + esc(f.name) + '" placeholder="如：外婆牌辣椒炒肉" maxlength="30"></div>'
    + '<div class="field"><label class="field-label">菜品分类<span class="req">*</span>（保存后将归入该分类展示）</label>'
    + '<select class="select' + (f.errCategory ? " err" : "") + '" id="fCategory">'
    + '<option value="" disabled' + (f.category ? "" : " selected") + '>请选择分类</option>'
    + CATEGORIES.map((c) => '<option value="' + esc(c) + '"' + (c === f.category ? " selected" : "") + ">" + esc(c) + "</option>").join("")
    + "</select></div>"
    + '<div class="row-2"><div class="field"><label class="field-label">难度</label>'
    + '<select class="select" id="fDifficulty">' + DIFFICULTIES.map((d) => '<option' + (d === f.difficulty ? " selected" : "") + ">" + d + "</option>").join("") + "</select></div>"
    + '<div class="field"><label class="field-label">烹饪时长</label>'
    + '<input class="input" id="fCookTime" value="' + esc(f.cookTime) + '" placeholder="如：约 25 分钟" maxlength="20"></div></div>'
    + '<div class="row-2"><div class="field"><label class="field-label">份量</label>'
    + '<input class="input" id="fServings" value="' + esc(f.servings) + '" placeholder="如：2 人份" maxlength="20"></div>'
    + '<div class="field"><label class="field-label">口味描述</label>'
    + '<input class="input" id="fFlavor" value="' + esc(f.flavor) + '" placeholder="如：咸香下饭" maxlength="20"></div></div>'
    + '<div class="field"><label class="field-label">食材清单<span class="req">*</span>（调味料请精确到克数或勺数）</label>'
    + f.ings.map(ingRowHtml).join("")
    + '<button type="button" class="mini-add" data-add-ing="1">+ 增加一行食材</button></div>'
    + '<div class="field"><label class="field-label">烹饪步骤<span class="req">*</span>（每步可附一张步骤图）</label>'
    + f.steps.map(stepRowHtml).join("")
    + '<button type="button" class="mini-add" data-add-step="1">+ 增加一步</button></div>'
    + '<div class="field"><label class="field-label">小贴士（选填）</label>'
    + '<textarea class="textarea" id="fTips" placeholder="火候提醒、替代食材等" maxlength="200">' + esc(f.tips) + "</textarea></div>"
    + (f.errors.length ? '<div class="form-error">' + f.errors.map((e) => "<div>· " + esc(e) + "</div>").join("") + "</div>" : "")
    + (f.warn ? '<div class="form-warn">' + esc(f.warn) + "</div>" : "")
    + '<div class="form-actions"><button type="button" class="btn-primary" id="btnSave">保存并查看</button>'
    + '<button type="button" class="btn-ghost" id="btnCancel">取消</button></div>'
    + '<div class="storage-note">菜品保存在账户 ' + esc(sessionUser || "") + ' 名下（本机浏览器）：刷新、重开浏览器不会丢失；清除浏览器数据会连同删除自定义菜谱。</div>'
    + "</div>";
}

// ── 表单校验（与 Web 版一致：菜名/分类/步骤必填，用量缺失高亮） ──
function validateForm() {
  const f = formState, errs = [];
  f.errName = false; f.errCategory = false; f.errIngAmounts = []; f.errSteps = false;
  if (!f.name.trim()) { errs.push("请填写菜名"); f.errName = true; }
  if (!f.category) { errs.push("请选择菜品分类（荤菜 / 素菜 / 小吃 / 主食 / 早餐 / 甜品 / 饮品）"); f.errCategory = true; }
  if (!f.steps.length || f.steps.every((s) => !s.text.trim())) { errs.push("请至少填写 1 条烹饪步骤"); f.errSteps = true; }
  f.ings.forEach((g, i) => {
    if (g.name.trim() && !g.num.trim()) {
      errs.push('食材“' + g.name + "”的用量未填写，请补全克数或勺数");
      f.errIngAmounts.push(i);
    }
  });
  if (f.ings.some((g) => !g.name.trim() && (g.num.trim() || g.note.trim()))) {
    errs.push("有食材行只填了用量/备注，请补全食材名称或删除该行");
  }
  f.errors = errs;
  return errs;
}
function submitForm() {
  const f = formState;
  const errs = validateForm();
  if (errs.length) { renderDetail(); return; }
  const recipe = {
    id: "custom-" + (customRecipes.length + 1) + "-" + Date.now().toString(36),
    name: f.name.trim(),
    category: f.category,
    difficulty: f.difficulty,
    cookTime: f.cookTime.trim() || "时长自定",
    servings: f.servings.trim() || "份量自定",
    flavor: f.flavor.trim() || "私家口味",
    dishImage: f.dishImage,
    source: "custom",
    owner: sessionUser,           // V1.5：归属当前账户（PRD 表 3-2）
    createdAt: new Date().toISOString(),
    ingredients: f.ings.filter((g) => g.name.trim()).map((g) => ({
      name: g.name.trim(),
      amount: g.num.trim() + " " + g.unit,
      note: g.note.trim(),
    })),
    steps: f.steps.filter((s) => s.text.trim()).map((s) => ({ text: s.text.trim(), image: s.image })),
    tips: f.tips.trim(),
  };
  formState = null;
  handleAddRecipe(recipe);
}

// ── 交互（全局事件委托） ──
function handleCategoryChange(cat) {
  activeCategory = cat;
  deleteArmed = false;
  if (cat !== "全部") {
    const inCat = allRecipes().find((r) => r.category === cat);
    if (inCat && (selectedRecipe() || {}).category !== cat) selectedId = inCat.id;
  }
  renderCatBar(); renderList(); renderDetail();
}
function handleSelect(id) {
  selectedId = id; mode = "detail";
  deleteArmed = false;
  renderList(); renderDetail();
}
function handleAddRecipe(recipe) {
  deleteArmed = false;
  customRecipes = customRecipes.concat([recipe]);
  const ok = saveCustomRecipes(customRecipes);
  storageWarning = !ok;
  selectedId = recipe.id; mode = "detail";
  renderCatBar(); renderList(); renderDetail();
}

// ── V1.4 菜品管理动作 ──
// 修改分类：内置→覆盖表；自定义→直接改本地记录
function handleApplyCategory(id, cat) {
  if (!cat) return;
  const r = allRecipes().find((x) => x.id === id);
  if (!r) return;
  if (r.category !== cat) {
    if (r.source === "custom") {
      const c = customRecipes.find((x) => x.id === id);
      if (c) c.category = cat;
      storageWarning = !saveCustomRecipes(customRecipes);
    } else {
      const orig = (BUILTIN_RECIPES.find((b) => b.id === id) || {}).category;
      if (cat === orig) delete catOverrides[id];
      else catOverrides[id] = cat;
      storageWarning = !saveCatOverrides();
    }
  }
  deleteArmed = false;
  renderCatBar(); renderList(); renderDetail();
}
// 删除菜品：内置→隐藏并记入删除表；自定义→从本地存储移除
function handleDeleteRecipe(id) {
  const list = allRecipes();
  const idx = list.findIndex((x) => x.id === id);
  if (idx < 0) return;
  const r = list[idx];
  if (r.source === "custom") {
    customRecipes = customRecipes.filter((c) => c.id !== id);
    storageWarning = !saveCustomRecipes(customRecipes);
  } else {
    deletedIds = deletedIds.concat([id]);
    storageWarning = !saveDeletedIds();
  }
  deleteArmed = false;
  let next = list[idx + 1] || list[idx - 1] || null;
  if (activeCategory !== "全部" && next) {
    const inCat = allRecipes().find((x) => x.category === activeCategory);
    if (inCat) next = inCat;
  }
  selectedId = next ? next.id : "";
  renderCatBar(); renderList(); renderDetail();
}
// 恢复全部已删除的内置菜品
function handleRestoreBuiltins() {
  if (!deletedIds.length) return;
  deletedIds = [];
  storageWarning = !saveDeletedIds();
  deleteArmed = false;
  if (!allRecipes().find((x) => x.id === selectedId)) {
    const first = allRecipes()[0];
    selectedId = first ? first.id : "";
  }
  renderCatBar(); renderList(); renderDetail();
}

async function handleHeroFile(file, input) {
  if (!file) return;
  const err = validateImageFile(file);
  formState.warn = err || "";
  try {
    formState.dishImage = await compressImage(file, 900, 0.82);
    formState.errors = [];
  } catch (e) { formState.errors = ["图片读取失败，请换一张重试"]; }
  if (input) input.value = "";
  renderDetail();
}
async function handleStepFile(i, file, input) {
  if (!file) return;
  const err = validateImageFile(file);
  formState.warn = err || "";
  try {
    formState.steps[i].image = await compressImage(file, 640, 0.78);
    formState.errors = [];
  } catch (e) { formState.errors = ["图片读取失败，请换一张重试"]; }
  if (input) input.value = "";
  renderDetail();
}

function renderAll() {
  renderTopbar();
  renderCatBar();
  renderList();
  renderDetail();
}

document.addEventListener("click", (e) => {
  const el = e.target;
  if (!el || !el.closest) return;

  // ── V1.5 弹窗内交互（引导 / 修改密码） ──
  const modalRoot = $("#modalRoot");
  if (modalRoot && modalRoot.contains(el)) {
    const guide = el.closest("[data-guide]");
    if (guide) { handleGuide(guide.getAttribute("data-guide")); return; }
    if (el.closest("#btnChangePw")) { handleChangePassword(); return; }
    if (el.closest("#btnCancelPw")) { pwDlg = null; renderModal(); return; }
    const eye = el.closest(".auth-eye");
    if (eye) { toggleEye(eye); return; }
    if (el.classList.contains("modal-overlay")) {   // 点遮罩关闭
      pwDlg = null; guideSource = null; renderModal();
      return;
    }
    return;
  }

  // ── V1.5 账户区：菜单开闭与动作 ──
  const menu = $("#accountMenu");
  if (menu && !menu.hidden && !el.closest(".account-area")) menu.hidden = true;
  const actBtn = el.closest("#accountMenu button");
  if (actBtn) {
    if (menu) menu.hidden = true;
    const act = actBtn.getAttribute("data-act");
    if (act === "changepw") openChangePw();
    else if (act === "logout") handleLogout();
    return;
  }
  const chip = el.closest("#accountChip");
  if (chip) {
    const m = $("#accountMenu");
    if (m) m.hidden = !m.hidden;
    return;
  }
  if (el.closest("[data-guest-login]")) { showAuthView("login"); return; }
  if (el.closest("[data-guest-register]")) { showAuthView("register"); return; }

  // ── V1.5 登录/注册页内交互 ──
  if (!$("#authView").hidden) {
    const eye = el.closest(".auth-eye");
    if (eye) { toggleEye(eye); return; }
    if (el.closest("#btnLogin")) { handleLogin(); return; }
    if (el.closest("#btnRegister")) { handleRegister(); return; }
    if (el.closest("#goRegister")) { authMode = "register"; renderAuthView(); return; }
    if (el.closest("#backLogin")) { authMode = "login"; renderAuthView(); return; }
    if (el.closest("#guestBtn")) { enterGuest(); return; }
    return;
  }

  // ── V1.5 游客拦截：菜品管理区点击 → 引导登录 ──
  if (el.closest("[data-guest-manage]")) { openGuide("manage"); return; }

  // ── 菜谱浏览交互（游客可用） ──
  const catBtn = el.closest(".cat-btn");
  if (catBtn) { handleCategoryChange(catBtn.dataset.cat); return; }
  const cardEl = el.closest(".recipe-card");
  if (cardEl) { handleSelect(cardEl.dataset.id); return; }
  const addBtn = el.closest(".add-btn");
  if (addBtn) {
    if (!sessionUser) { openGuide("add"); return; }   // 游客点“+ 添加菜品”→ 引导登录（不进表单）
    if (!formState) formState = newFormState(customRecipes.length);
    mode = "add";
    renderList(); renderDetail();
    return;
  }
  // V1.4 菜品管理（详情页）：改分类 / 删除（二次确认）/ 找回
  const armDel = el.closest("[data-del-recipe]");
  if (armDel) { deleteArmed = true; renderDetail(); return; }
  const cancelDel = el.closest("[data-del-cancel]");
  if (cancelDel) { deleteArmed = false; renderDetail(); return; }
  const confirmDel = el.closest("[data-del-confirm]");
  if (confirmDel) { handleDeleteRecipe(selectedId); return; }
  const applyCat = el.closest("[data-apply-cat]");
  if (applyCat) {
    const sel = $("#manageCategory");
    handleApplyCategory(selectedId, sel ? sel.value : "");
    return;
  }
  const restoreBtn = el.closest("[data-restore]");
  if (restoreBtn) { handleRestoreBuiltins(); return; }
  if (!formState) return;
  const hero = el.closest("#heroUpload");
  if (hero) { const hf = $("#heroFile"); if (hf) hf.click(); return; }
  const th = el.closest("[data-stepimg]");
  if (th) { formState.steps[+th.dataset.stepimg].image = ""; renderDetail(); return; }
  const di = el.closest("[data-del-ing]");
  if (di) { formState.ings.splice(+di.dataset.delIng, 1); renderDetail(); return; }
  const ds = el.closest("[data-del-step]");
  if (ds) { formState.steps.splice(+ds.dataset.delStep, 1); renderDetail(); return; }
  const ai = el.closest("[data-add-ing]");
  if (ai) { formState.ings.push(emptyIng()); renderDetail(); return; }
  const as = el.closest("[data-add-step]");
  if (as) { formState.steps.push({ text: "", image: "" }); renderDetail(); return; }
  const save = el.closest("#btnSave");
  if (save) { submitForm(); return; }
  const cancel = el.closest("#btnCancel");
  if (cancel) { formState = null; mode = "detail"; renderList(); renderDetail(); return; }
});

// 输入委托：登录/注册/修改密码实时校验 + 菜谱表单仅更新状态（不重渲染，避免输入焦点丢失）
document.addEventListener("input", (e) => {
  const t = e.target;
  const id = t.id || "";
  if (authState && !$("#authView").hidden) {
    if (id === "auUser") { authState.username = t.value; liveAuth(); return; }
    if (id === "auPass") { authState.password = t.value; liveAuth(); return; }
    if (id === "auPass2") { authState.confirmPw = t.value; liveAuth(); return; }
  }
  if (pwDlg) {
    if (id === "pwOld") { pwDlg.old = t.value; livePwDlg(); return; }
    if (id === "pwNew") { pwDlg.npw = t.value; livePwDlg(); return; }
    if (id === "pwNew2") { pwDlg.npw2 = t.value; livePwDlg(); return; }
  }
  if (!formState) return;
  const d = t.dataset || {};
  if (t.id === "fName") formState.name = t.value;
  else if (t.id === "fCookTime") formState.cookTime = t.value;
  else if (t.id === "fServings") formState.servings = t.value;
  else if (t.id === "fFlavor") formState.flavor = t.value;
  else if (t.id === "fTips") formState.tips = t.value;
  else if (d.ing) {
    const parts = d.ing.split(":"); const i = +parts[0], k = parts[1];
    if (formState.ings[i]) formState.ings[i][k] = t.value;
  } else if (d.step !== undefined) {
    const i = +d.step;
    if (formState.steps[i]) formState.steps[i].text = t.value;
  }
});
document.addEventListener("change", (e) => {
  const t = e.target, d = t.dataset || {};
  if (t.id === "heroFile") { handleHeroFile(t.files && t.files[0], t); return; }
  if (d.file !== undefined) { if (formState) handleStepFile(+d.file, t.files && t.files[0], t); return; }
  if (!formState) return;
  if (t.id === "fCategory") { formState.category = t.value; return; }
  if (t.id === "fDifficulty") { formState.difficulty = t.value; return; }
  if (d.ing) {
    const parts = d.ing.split(":"); const i = +parts[0], k = parts[1];
    if (formState.ings[i] && k === "unit") formState.ings[i].unit = t.value;
  }
});

// 键盘：Enter 提交（登录/注册/修改密码），Esc 关闭弹窗与菜单
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (pwDlg) { pwDlg = null; renderModal(); return; }
    if (guideSource) { guideSource = null; renderModal(); return; }
    const m = $("#accountMenu");
    if (m && !m.hidden) m.hidden = true;
    return;
  }
  if (e.key !== "Enter") return;
  const t = e.target;
  if (!t || !t.id) return;
  const authVisible = $("#authView") && !$("#authView").hidden;
  if (authVisible) {
    if (authMode === "login" && (t.id === "auUser" || t.id === "auPass")) { e.preventDefault(); handleLogin(); }
    else if (authMode === "register" && (t.id === "auUser" || t.id === "auPass" || t.id === "auPass2")) { e.preventDefault(); handleRegister(); }
    return;
  }
  if (pwDlg && (t.id === "pwOld" || t.id === "pwNew" || t.id === "pwNew2")) {
    e.preventDefault();
    handleChangePassword();
  }
});

// ── 初始化：登录态保持（PRD 4.8 / AC-22） ──
(function init() {
  // 会话有效（账户表中有该用户）→ 自动登录直达主界面；损坏/无会话 → 登录页
  const su = loadJson(SESSION_KEY, null);
  const suName = (su && typeof su.username === "string" && su.username) || "";
  if (suName && loadUsers().some((u) => u.username === suName)) {
    sessionUser = suName;
    reloadCustomRecipes();
    guideSource = null; pwDlg = null;
    resetAppState();
    showAppView();
  } else {
    if (su) { try { window.localStorage.removeItem(SESSION_KEY); } catch (e) {} }   // 登录态损坏 → 清除
    showAuthView("login");
  }
})();
