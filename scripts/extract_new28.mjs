// extract_new28.mjs — 从 recipes_new_part*.mjs 提取28道新菜的概要数据（供PRD附录A-10总览表使用）
import { NEW_RECIPES_P1 } from "./recipes_new_part1.mjs";
import { NEW_RECIPES_P2 } from "./recipes_new_part2.mjs";
import { NEW_RECIPES_P3 } from "./recipes_new_part3.mjs";
import { NEW_RECIPES_P4 } from "./recipes_new_part4.mjs";
import fs from "fs";

const all = [...NEW_RECIPES_P1, ...NEW_RECIPES_P2, ...NEW_RECIPES_P3, ...NEW_RECIPES_P4];
const CAT_ORDER = ["荤菜", "素菜", "小吃", "主食", "早餐", "甜品", "饮品"];
const rows = all
  .map((r) => ({
    name: r.name,
    category: r.category,
    difficulty: r.difficulty,
    cookTime: r.cookTime,
    servings: r.servings,
    flavor: r.flavor,
    steps: (r.steps || []).length,
    ingredients: (r.ingredients || []).length,
  }))
  .sort((a, b) => CAT_ORDER.indexOf(a.category) - CAT_ORDER.indexOf(b.category));

console.log("共", all.length, "道新菜");
const byCat = {};
rows.forEach((r) => (byCat[r.category] = (byCat[r.category] || 0) + 1));
console.log("分类分布:", JSON.stringify(byCat));
fs.writeFileSync(
  "/home/z/my-project/scripts/new28_summary.json",
  JSON.stringify(rows, null, 2)
);
console.log("已写入 new28_summary.json");
rows.forEach((r) => console.log(`${r.category} | ${r.name} | ${r.difficulty} | ${r.cookTime} | ${r.servings} | ${r.flavor} | ${r.ingredients}料${r.steps}步`));
