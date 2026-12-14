"use strict";
/* ─────────────────────────────────────────────────────────────
   厨房助手 · 离线单文件版（vanilla JS）
   移植自 Next.js 项目（app/page.jsx + components/* + lib/*），
   功能与 Web 版一致：FR-01~05（浏览/详情/切换/自定义上传/分类）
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

// ── 本地存储（与 Web 版同 key、同结构；刷新/重开不丢失） ──
const STORAGE_KEY = "kitchen-assistant:custom-recipes";
function loadCustomRecipes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (e) { return []; }
}
function saveCustomRecipes(list) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch (e) { return false; }
}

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
let customRecipes = [];
let selectedId = BUILTIN_RECIPES[0].id;
let mode = "detail";            // detail | add
let activeCategory = "全部";    // FR-05：全部 + 七个分类
let storageWarning = false;     // 写入失败提示
let formState = null;           // 添加菜品表单状态

function allRecipes() { return BUILTIN_RECIPES.concat(customRecipes); }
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
  if (!r) { panel.innerHTML = '<div class="tips-box">暂无菜谱</div>'; return; }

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
    + '<div class="section-title">烹饪步骤（共 ' + (r.steps || []).length + " 步）</div>" + steps
    + (r.tips ? '<div class="section-title">小贴士</div><div class="tips-box"><b>小贴士：</b>' + esc(r.tips) + "</div>" : "");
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
    + '<div class="storage-note">菜品保存在本机浏览器中：刷新、重开浏览器不会丢失；清除浏览器数据会连同删除自定义菜谱。</div>'
    + "</div>";
}

// ── 表单校验（与 Web 版一致：菜名/分类/步骤必填，用量缺失高亮） ──
function validateForm() {
  const f = formState, errs = [];
  f.errName = false; f.errCategory = false; f.errIngAmounts = []; f.errSteps = false;
  if (!f.name.trim()) { errs.push("请填写菜名"); f.errName = true; }
  if (!f.category) { errs.push("请选择菜品分类（荤菜 / 素菜 / 小吃 / 面食 / 早餐 / 甜品 / 饮品）"); f.errCategory = true; }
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
  if (cat !== "全部") {
    const inCat = allRecipes().find((r) => r.category === cat);
    if (inCat && (selectedRecipe() || {}).category !== cat) selectedId = inCat.id;
  }
  renderCatBar(); renderList(); renderDetail();
}
function handleSelect(id) {
  selectedId = id; mode = "detail";
  renderList(); renderDetail();
}
function handleAddRecipe(recipe) {
  customRecipes = customRecipes.concat([recipe]);
  const ok = saveCustomRecipes(customRecipes);
  storageWarning = !ok;
  selectedId = recipe.id; mode = "detail";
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

document.addEventListener("click", (e) => {
  const el = e.target;
  const catBtn = el.closest ? el.closest(".cat-btn") : null;
  if (catBtn) { handleCategoryChange(catBtn.dataset.cat); return; }
  const cardEl = el.closest ? el.closest(".recipe-card") : null;
  if (cardEl) { handleSelect(cardEl.dataset.id); return; }
  const addBtn = el.closest ? el.closest(".add-btn") : null;
  if (addBtn) {
    if (!formState) formState = newFormState(customRecipes.length);
    mode = "add";
    renderList(); renderDetail();
    return;
  }
  if (!formState) return;
  const hero = el.closest ? el.closest("#heroUpload") : null;
  if (hero) { const hf = $("#heroFile"); if (hf) hf.click(); return; }
  const th = el.closest ? el.closest("[data-stepimg]") : null;
  if (th) { formState.steps[+th.dataset.stepimg].image = ""; renderDetail(); return; }
  const di = el.closest ? el.closest("[data-del-ing]") : null;
  if (di) { formState.ings.splice(+di.dataset.delIng, 1); renderDetail(); return; }
  const ds = el.closest ? el.closest("[data-del-step]") : null;
  if (ds) { formState.steps.splice(+ds.dataset.delStep, 1); renderDetail(); return; }
  const ai = el.closest ? el.closest("[data-add-ing]") : null;
  if (ai) { formState.ings.push(emptyIng()); renderDetail(); return; }
  const as = el.closest ? el.closest("[data-add-step]") : null;
  if (as) { formState.steps.push({ text: "", image: "" }); renderDetail(); return; }
  const save = el.closest ? el.closest("#btnSave") : null;
  if (save) { submitForm(); return; }
  const cancel = el.closest ? el.closest("#btnCancel") : null;
  if (cancel) { formState = null; mode = "detail"; renderList(); renderDetail(); return; }
});

// 表单输入委托：仅更新状态，不重渲染（避免输入焦点丢失）
document.addEventListener("input", (e) => {
  if (!formState) return;
  const t = e.target, d = t.dataset || {};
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

// ── 初始化（历史遗留无分类的自定义菜谱默认归入荤菜） ──
(function init() {
  const stored = loadCustomRecipes();
  if (stored.length) {
    customRecipes = stored.map((r) => (r.category ? r : Object.assign({}, r, { category: "荤菜" })));
  }
  renderCatBar(); renderList(); renderDetail();
})();
