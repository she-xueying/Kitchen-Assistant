// config/index.js — 平台配置与资源寻址
// 图片策略（V2.0 三端统一）：
// - H5 / 安卓 WebView 壳：图片随包分发（static/images，构建时压缩），
//   运行时以文档实际 URL 为基址拼接（file:// 与 http 部署均正确，规避 uni 路由路径解析）
// - 微信小程序：主包限制 2MB，不放菜品大图；未配置 CDN 时回退占位图。
//   发布小程序前：将 static/images 上传至 CDN，并以 VITE_MP_IMAGE_BASE 环境变量构建。

let H5_BASE = ''
// #ifdef H5
try {
  const href = window.location.href
  const hashIdx = href.indexOf('#')
  const path = hashIdx > -1 ? href.slice(0, hashIdx) : href
  H5_BASE = path.slice(0, path.lastIndexOf('/') + 1)
} catch (e) { /* 环境异常时回退相对路径 */ }
// #endif

export const PLACEHOLDER = H5_BASE + 'static/images/placeholder.jpg'

function mpImageBase() {
  // #ifdef MP-WEIXIN
  try {
    return (import.meta.env.VITE_MP_IMAGE_BASE || '').replace(/\/+$/, '')
  } catch (e) { /* 环境变量不可用时回退 */ }
  // #endif
  return ''
}

/**
 * 解析菜谱图片引用为可显示的 URL。
 * 兼容三类值：内置菜谱文件名（如 a1-s1）、用户图片（data: / wxfile: / http(s):）、空值。
 */
export function imageUrl(ref) {
  if (!ref) return PLACEHOLDER
  if (/^(data:|blob:|https?:|wxfile:|file:)/i.test(ref)) return ref
  // #ifdef MP-WEIXIN
  const base = mpImageBase()
  return base ? `${base}/${ref}.jpg` : PLACEHOLDER
  // #endif
  // #ifndef MP-WEIXIN
  return `${H5_BASE}static/images/${ref}.jpg`
  // #endif
}
