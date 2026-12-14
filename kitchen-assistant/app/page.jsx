// app/page.jsx — 厨房助手主界面（PRD V1.1：左菜谱列表 + 右详情分栏、FR-01~04）
"use client";

import { useEffect, useRef, useState } from "react";
import { BUILTIN_RECIPES } from "../lib/recipes";
import { loadCustomRecipes, saveCustomRecipes } from "../lib/storage";
import RecipeList from "../components/RecipeList";
import RecipeDetail from "../components/RecipeDetail";
import AddRecipeForm from "../components/AddRecipeForm";

export default function Page() {
  const [customRecipes, setCustomRecipes] = useState([]);
  const [selectedId, setSelectedId] = useState(BUILTIN_RECIPES[0].id);
  const [mode, setMode] = useState("detail"); // detail | add
  const [storageWarning, setStorageWarning] = useState(false); // 写入失败时提示“本次保存可能无法保留”
  const detailRef = useRef(null);

  // 挂载时读取本地自定义菜谱（PRD：刷新/重开不丢失）
  useEffect(() => {
    const stored = loadCustomRecipes();
    if (stored.length) {
      setCustomRecipes(stored);
    }
  }, []);

  const allRecipes = [...BUILTIN_RECIPES, ...customRecipes];
  const selected = allRecipes.find((r) => r.id === selectedId) || allRecipes[0];

  // 切换菜谱 / 切换视图：详情区滚动重置到顶部（PRD FR-03）
  useEffect(() => {
    detailRef.current?.scrollTo({ top: 0 });
  }, [selectedId, mode]);

  function handleSelect(id) {
    setSelectedId(id);
    setMode("detail");
  }

  function handleAddRecipe(recipe) {
    const next = [...customRecipes, recipe];
    setCustomRecipes(next);
    const ok = saveCustomRecipes(next);
    setStorageWarning(!ok); // 本地存储写入失败（隐私模式/配额）：提示可继续使用
    setSelectedId(recipe.id);
    setMode("detail");
  }

  return (
    <main className="app-shell">
      <RecipeList
        recipes={allRecipes}
        selectedId={mode === "add" ? "" : selectedId}
        onSelect={handleSelect}
        onAdd={() => setMode("add")}
      />
      <section className="detail-panel" ref={detailRef}>
        {mode === "add" ? (
          <AddRecipeForm
            existingCount={customRecipes.length}
            onCancel={() => setMode("detail")}
            onSave={handleAddRecipe}
          />
        ) : selected ? (
          <>
            {storageWarning ? (
              <div className="form-warn" style={{ marginBottom: 14 }}>
                上次保存未能写入本地存储（可能是浏览器隐私模式），本次会话内可正常使用，刷新后可能无法保留。
              </div>
            ) : null}
            <RecipeDetail recipe={selected} />
          </>
        ) : (
          <div className="tips-box">暂无菜谱</div>
        )}
      </section>
    </main>
  );
}
