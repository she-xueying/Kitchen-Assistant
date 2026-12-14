// components/AddRecipeForm.jsx — FR-04 自定义菜谱录入表单（右侧面板内展开，非弹窗）
"use client";

import { useRef, useState } from "react";
import { compressImage, validateImageFile, AMOUNT_UNITS } from "../lib/storage";
import { CATEGORIES } from "../lib/recipes";

const DIFFICULTIES = ["简单", "中等", "较难"];

const emptyIngredient = () => ({ name: "", num: "", unit: "克", note: "" });

export default function AddRecipeForm({ existingCount, onCancel, onSave }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("中等");
  const [cookTime, setCookTime] = useState("");
  const [servings, setServings] = useState("");
  const [flavor, setFlavor] = useState("");
  const [tips, setTips] = useState("");
  const [dishImage, setDishImage] = useState("");
  const [ings, setIngs] = useState([emptyIngredient(), emptyIngredient(), emptyIngredient()]);
  const [steps, setSteps] = useState([{ text: "", image: "" }]);
  const [errors, setErrors] = useState([]);
  const [warn, setWarn] = useState("");

  const heroInputRef = useRef(null);

  // ── 成品图上传（JPG/PNG/WebP ≤5MB，超限自动压缩） ──
  async function handleHeroFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const err = validateImageFile(file);
    if (err && !file.size) { setErrors([err]); return; }
    if (err) setWarn(err);
    try {
      setDishImage(await compressImage(file, 900, 0.82));
    } catch {
      setErrors(["图片读取失败，请换一张重试"]);
    }
  }

  // ── 步骤图上传 ──
  async function handleStepFile(idx, e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const err = validateImageFile(file);
    if (err) setWarn(err);
    try {
      const dataUrl = await compressImage(file, 640, 0.78);
      setSteps((prev) => prev.map((s, i) => (i === idx ? { ...s, image: dataUrl } : s)));
    } catch {
      setErrors(["图片读取失败，请换一张重试"]);
    }
  }

  // ── 校验（PRD FR-04：菜名非空、分类已选、至少 1 条步骤；食材用量为空提示补全；错误项高亮） ──
  const [errFields, setErrFields] = useState({ name: false, category: false, ingAmounts: [], steps: false });

  function validate() {
    const errs = [];
    const flags = { name: false, category: false, ingAmounts: [], steps: false };
    if (!name.trim()) { errs.push("请填写菜名"); flags.name = true; }
    if (!category) { errs.push("请选择菜品分类（荤菜 / 素菜 / 小吃 / 面食 / 早餐 / 甜品 / 饮品）"); flags.category = true; }
    if (steps.length === 0 || steps.every((s) => !s.text.trim())) {
      errs.push("请至少填写 1 条烹饪步骤");
      flags.steps = true;
    }
    ings.forEach((g, i) => {
      if (g.name.trim() && !g.num.trim()) {
        errs.push(`食材"${g.name}"的用量未填写，请补全克数或勺数`);
        flags.ingAmounts.push(i);
      }
    });
    const halfRow = ings.find((g) => !g.name.trim() && (g.num.trim() || g.note.trim()));
    if (halfRow) errs.push("有食材行只填了用量/备注，请补全食材名称或删除该行");
    setErrFields(flags);
    return errs;
  }

  function handleSubmit() {
    const errs = validate();
    setErrors(errs);
    if (errs.length) return;
    const recipe = {
      id: `custom-${existingCount + 1}-${Date.now().toString(36)}`,
      name: name.trim(),
      category,
      difficulty,
      cookTime: cookTime.trim() || "时长自定",
      servings: servings.trim() || "份量自定",
      flavor: flavor.trim() || "私家口味",
      dishImage,
      source: "custom",
      createdAt: new Date().toISOString(),
      ingredients: ings
        .filter((g) => g.name.trim())
        .map((g) => ({
          name: g.name.trim(),
          amount: `${g.num.trim()} ${g.unit}`,
          note: g.note.trim(),
        })),
      steps: steps
        .filter((s) => s.text.trim())
        .map((s) => ({ text: s.text.trim(), image: s.image })),
      tips: tips.trim(),
    };
    onSave(recipe);
  }

  const setIng = (i, key, val) => setIngs((p) => p.map((g, j) => (j === i ? { ...g, [key]: val } : g)));
  const setStep = (i, key, val) => setSteps((p) => p.map((s, j) => (j === i ? { ...s, [key]: val } : s)));

  return (
    <div className="form-wrap">
      <div className="form-title">添加菜品</div>
      <div className="form-sub">录入你的拿手菜：保存后与内置菜谱一样，点击即可查看食材与步骤。</div>

      <div className="field">
        <label className="field-label">菜品成品图（选填，未上传时显示占位图）</label>
        <div
          className="hero-upload"
          onClick={() => heroInputRef.current?.click()}
          role="button"
        >
          {dishImage ? <img src={dishImage} alt="成品图预览" /> : <span>点击上传成品图<br />JPG / PNG / WebP</span>}
        </div>
        <input ref={heroInputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleHeroFile} />
      </div>

      <div className="field">
        <label className="field-label">菜名<span className="req">*</span></label>
        <input className={"input" + (errFields.name ? " err" : "")} value={name} onChange={(e) => setName(e.target.value)} placeholder="如：外婆牌辣椒炒肉" maxLength={30} />
      </div>

      <div className="field">
        <label className="field-label">菜品分类<span className="req">*</span>（保存后将归入该分类展示）</label>
        <select
          className={"select" + (errFields.category ? " err" : "")}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="" disabled>请选择分类</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="row-2">
        <div className="field">
          <label className="field-label">难度</label>
          <select className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="field-label">烹饪时长</label>
          <input className="input" value={cookTime} onChange={(e) => setCookTime(e.target.value)} placeholder="如：约 25 分钟" maxLength={20} />
        </div>
      </div>
      <div className="row-2">
        <div className="field">
          <label className="field-label">份量</label>
          <input className="input" value={servings} onChange={(e) => setServings(e.target.value)} placeholder="如：2 人份" maxLength={20} />
        </div>
        <div className="field">
          <label className="field-label">口味描述</label>
          <input className="input" value={flavor} onChange={(e) => setFlavor(e.target.value)} placeholder="如：咸香下饭" maxLength={20} />
        </div>
      </div>

      <div className="field">
        <label className="field-label">食材清单<span className="req">*</span>（调味料请精确到克数或勺数）</label>
        {ings.map((g, i) => (
          <div className="ing-row" key={i}>
            <input className="input name" value={g.name} onChange={(e) => setIng(i, "name", e.target.value)} placeholder="食材名称" maxLength={30} />
            <div className="amount-wrap">
              <input className={"input num" + (errFields.ingAmounts.includes(i) ? " err" : "")} value={g.num} onChange={(e) => setIng(i, "num", e.target.value)} placeholder="用量数字" inputMode="decimal" maxLength={10} />
              <select className="select unit" value={g.unit} onChange={(e) => setIng(i, "unit", e.target.value)}>
                {AMOUNT_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <input className="input note" value={g.note} onChange={(e) => setIng(i, "note", e.target.value)} placeholder="备注（可空）" maxLength={40} />
            <div className="row-tools">
              <button className="icon-btn" title="删除该行" onClick={() => setIngs((p) => p.filter((_, j) => j !== i))}>×</button>
            </div>
          </div>
        ))}
        <button className="mini-add" onClick={() => setIngs((p) => [...p, emptyIngredient()])}>+ 增加一行食材</button>
      </div>

      <div className="field">
        <label className="field-label">烹饪步骤<span className="req">*</span>（每步可附一张步骤图）</label>
        {steps.map((s, i) => (
          <div className="step-row" key={i}>
            <textarea
              className="textarea"
              style={{ flex: 1 }}
              value={s.text}
              onChange={(e) => setStep(i, "text", e.target.value)}
              placeholder={`第 ${i + 1} 步做法描述（如火候、时长、用量）`}
              maxLength={300}
            />
            {s.image ? (
              <img className="step-img-thumb" src={s.image} alt="步骤图预览" onClick={() => setStep(i, "image", "")} title="点击移除图片" />
            ) : (
              <label className="step-img-upload" title="上传步骤图（选填）">
                <span>步骤图</span>
                <span style={{ fontSize: 11 }}>选填</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => handleStepFile(i, e)} />
              </label>
            )}
            <div className="row-tools">
              <button className="icon-btn" title="删除该步" onClick={() => setSteps((p) => p.filter((_, j) => j !== i))}>×</button>
            </div>
          </div>
        ))}
        <button className="mini-add" onClick={() => setSteps((p) => [...p, { text: "", image: "" }])}>+ 增加一步</button>
      </div>

      <div className="field">
        <label className="field-label">小贴士（选填）</label>
        <textarea className="textarea" value={tips} onChange={(e) => setTips(e.target.value)} placeholder="火候提醒、替代食材等" maxLength={200} />
      </div>

      {errors.length > 0 ? (
        <div className="form-error">
          {errors.map((e, i) => <div key={i}>· {e}</div>)}
        </div>
      ) : null}
      {warn ? <div className="form-warn">{warn}</div> : null}

      <div className="form-actions">
        <button className="btn-primary" onClick={handleSubmit}>保存并查看</button>
        <button className="btn-ghost" onClick={onCancel}>取消</button>
      </div>
      <div className="storage-note">菜品保存在本机浏览器中：刷新、重开浏览器不会丢失；清除浏览器数据会连同删除自定义菜谱。</div>
    </div>
  );
}
