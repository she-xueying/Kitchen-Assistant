// recipes_combined.mjs — 合并内置 9 道 + 新增 28 道 = 37 道菜谱
import { CATEGORIES, BUILTIN_RECIPES } from "./recipes_src.mjs";
import { NEW_RECIPES_P1 } from "./recipes_new_part1.mjs";
import { NEW_RECIPES_P2 } from "./recipes_new_part2.mjs";
import { NEW_RECIPES_P3 } from "./recipes_new_part3.mjs";
import { NEW_RECIPES_P4 } from "./recipes_new_part4.mjs";

export const ALL_CATEGORIES = CATEGORIES;
export const ALL_RECIPES = [
  ...BUILTIN_RECIPES,
  ...NEW_RECIPES_P1,
  ...NEW_RECIPES_P2,
  ...NEW_RECIPES_P3,
  ...NEW_RECIPES_P4,
];
