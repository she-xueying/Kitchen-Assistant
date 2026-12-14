// components/RecipeDetail.jsx — 右侧菜谱详情（FR-02：大图 / 分类标签 / 食材表 / 左图右文步骤 / 小贴士）
"use client";

import SmartImage from "./SmartImage";

export default function RecipeDetail({ recipe }) {
  const hasCategory = recipe.ingredients.some((i) => i.category);
  const colCount = hasCategory ? 4 : 3;

  return (
    <div>
      <SmartImage src={recipe.dishImage} alt={recipe.name + " 成品图"} eager className="detail-hero" placeholderClass="detail-hero" />

      <div className="detail-head">
        <div className="detail-title">
          {recipe.name}
          {recipe.source === "custom" ? <span className="badge-custom">自定义</span> : null}
        </div>
        <div className="detail-flavor">{recipe.flavor || "家常口味"}</div>
        <div className="tag-row">
          {recipe.category ? <span className="tag cat-tag">分类：{recipe.category}</span> : null}
          <span className="tag">难度：{recipe.difficulty}</span>
          <span className="tag">时长：{recipe.cookTime}</span>
          <span className="tag">份量：{recipe.servings}</span>
        </div>
      </div>

      <div className="section-title">食材清单</div>
      <table className="ing-table">
        <thead>
          <tr>
            {hasCategory ? <th>类别</th> : null}
            <th>食材名称</th>
            <th>用量</th>
            <th>备注</th>
          </tr>
        </thead>
        <tbody>
          {recipe.ingredients.map((ing, idx) => (
            <tr key={idx}>
              {hasCategory ? <td className="muted">{ing.category || "—"}</td> : null}
              <td>{ing.name}</td>
              <td className="amount">{ing.amount}</td>
              <td className={ing.note ? "" : "muted"}>{ing.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="section-title">烹饪步骤（共 {recipe.steps.length} 步）</div>
      {recipe.steps.map((s, i) => (
        <div className="step-item" key={i}>
          <div className="step-no">{i + 1}</div>
          <SmartImage src={s.image} alt={`第 ${i + 1} 步配图`} className="step-img" placeholderClass="step-img" />
          <div className="step-text">{s.text}</div>
        </div>
      ))}

      {recipe.tips ? (
        <>
          <div className="section-title">小贴士</div>
          <div className="tips-box"><b>小贴士：</b>{recipe.tips}</div>
        </>
      ) : null}
    </div>
  );
}
