// components/RecipeList.jsx — 左侧菜谱列表（FR-01/FR-05：分类筛选条、按分类分组、底部添加入口）
"use client";

import SmartImage from "./SmartImage";
import { CATEGORIES } from "../lib/recipes";

function RecipeCard({ r, selected, onSelect }) {
  return (
    <div
      className={"recipe-card" + (selected ? " selected" : "")}
      onClick={() => onSelect(r.id)}
      role="button"
      aria-pressed={selected}
    >
      <SmartImage src={r.dishImage} alt={r.name} className="recipe-thumb" />
      <div className="recipe-card-info">
        <div className="recipe-card-name">
          {r.name}
          {r.source === "custom" ? <span className="badge-custom">自定义</span> : null}
        </div>
        <div className="recipe-card-meta">
          <span>难度 {r.difficulty}</span>
          <span>{r.cookTime}</span>
        </div>
      </div>
    </div>
  );
}

export default function RecipeList({ recipes, selectedId, onSelect, onAdd, activeCategory, onCategoryChange }) {
  const cat = activeCategory || "全部";
  const shown = cat === "全部" ? recipes : recipes.filter((r) => r.category === cat);

  return (
    <aside className="left-panel">
      <div className="brand">
        <div className="brand-title">
          <span className="flame">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#E8542F" style={{ verticalAlign: "-3px", marginRight: 4 }}>
              <path d="M12 2c1.5 3-1 4.5-1 7 0 1.7 1.3 3 3 3 .4 0 .8-.1 1.2-.2-.4 2.6-2.7 5.2-6.2 5.2A6.9 6.9 0 0 1 2 12c0-2.4 1.3-4.5 3.2-5.7-.1 1 .3 1.9 1 2.4C6.5 6.2 8.6 4 12 2zm0 20c-4.4 0-8-3.1-8-7.3 0-.6.5-1 1-1 .4 0 .8.3.9.7.2 3.5 3 5.6 6.1 5.6 1 0 2-.2 2.8-.7C13.5 20.9 12.8 22 12 22z"/>
            </svg>
          </span>
          厨房助手
        </div>
        <div className="brand-sub">家常菜谱 · 备料跟做</div>
      </div>

      {/* FR-05 分类筛选条：全部 + 七个固定分类 */}
      <div className="cat-bar">
        {["全部", ...CATEGORIES].map((c) => (
          <button
            key={c}
            className={"cat-btn" + (c === cat ? " active" : "")}
            onClick={() => onCategoryChange(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="recipe-list">
        {shown.length === 0 ? (
          <div className="cat-empty">该分类暂无菜谱</div>
        ) : cat === "全部" ? (
          CATEGORIES.map((group) => {
            const items = recipes.filter((r) => r.category === group);
            if (!items.length) return null;
            return (
              <div className="cat-group" key={group}>
                <div className="cat-group-title">
                  <span>{group}</span>
                  <span>{items.length} 道</span>
                </div>
                {items.map((r) => (
                  <RecipeCard key={r.id} r={r} selected={r.id === selectedId} onSelect={onSelect} />
                ))}
              </div>
            );
          })
        ) : (
          shown.map((r) => (
            <RecipeCard key={r.id} r={r} selected={r.id === selectedId} onSelect={onSelect} />
          ))
        )}
      </div>

      <button className="add-btn" onClick={onAdd}>+ 添加菜品</button>
    </aside>
  );
}
