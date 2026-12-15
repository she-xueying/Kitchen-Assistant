// extract_recipes.mjs — 从 Next.js 项目提取菜谱数据为 JSON（图片引用改为 img:KEY）
import { ALL_CATEGORIES as CATEGORIES, ALL_RECIPES as BUILTIN_RECIPES } from "./recipes_combined.mjs";
import fs from "node:fs";

const key = (p) => String(p).replace(/^\/images\//, "").replace(/\.jpg$/, "");

const conv = (r) => ({
  ...r,
  dishImage: key(r.dishImage),
  steps: r.steps.map((s) => ({ text: s.text, image: key(s.image) })),
});

const out = { CATEGORIES, BUILTIN_RECIPES: BUILTIN_RECIPES.map(conv) };
fs.writeFileSync("/home/z/my-project/scripts/recipes.json", JSON.stringify(out, null, 1));

const imgs = new Set();
out.BUILTIN_RECIPES.forEach((r) => {
  imgs.add(r.dishImage);
  r.steps.forEach((s) => imgs.add(s.image));
});
console.log("recipes:", out.BUILTIN_RECIPES.length, "| categories:", CATEGORIES.join("、"), "| image refs:", imgs.size);
