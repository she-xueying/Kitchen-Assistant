// lib/storage.js — 自定义菜谱本地存储（PRD FR-04 / 数据持久化）：localStorage + 图片压缩
"use client";

const STORAGE_KEY = "kitchen-assistant:custom-recipes";

// 读取全部自定义菜谱
export function loadCustomRecipes() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// 保存全部自定义菜谱；返回 true/false（写入失败如隐私模式/配额超限）
export function saveCustomRecipes(recipes) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    return true;
  } catch {
    return false;
  }
}

// 生成自定义菜谱 id
export function nextCustomId(existing) {
  const n = existing.length + 1;
  return `custom-${String(n).padStart(3, "0")}-${Date.now().toString(36)}`;
}

// 图片压缩：JPG/PNG/WebP，最大边 maxPx，输出 JPEG dataURL（约 60-150KB）
// PRD：单张不超过 5MB，超限自动压缩或提示重选
export async function compressImage(file, maxPx = 800, quality = 0.8) {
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

// 校验上传图片类型与大小；返回 null（通过）或错误文案
export function validateImageFile(file) {
  if (!file) return null;
  const okType = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  if (!okType) return "仅支持 JPG / PNG / WebP 格式图片";
  if (file.size > 5 * 1024 * 1024) return "图片超过 5MB，将自动压缩后保存";
  return null;
}

// 常用单位快捷选择（PRD FR-04：克 / 毫升 / 瓷勺 / 茶勺 / 个 / 片 等）
export const AMOUNT_UNITS = ["克", "毫升", "瓷勺", "茶勺", "个", "片", "颗", "朵", "根", "段", "只", "袋"];
