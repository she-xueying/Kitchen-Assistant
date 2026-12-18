// inline_h5.mjs — 将 uni-app H5 构建产物内联为单文件 index.html
// 背景：file://（桌面双击 / 安卓 WebView 加载 android_asset）下，
// ES module 与动态 import 受 CORS 限制无法加载；内联后可完全离线直开。
// 图片保留在 static/ 目录，由 <img> 相对路径加载（不受 module CORS 限制）。
import fs from 'node:fs'
import path from 'node:path'

const DIST = new URL('../dist/build/h5', import.meta.url).pathname
const htmlPath = path.join(DIST, 'index.html')
let html = fs.readFileSync(htmlPath, 'utf8')

// 0) 清除 uni 框架 CSS 中的装饰图外链（导航栏阴影，仅美化用途）：
//    保证部署版与离线版零第三方网络请求
html = html.replace(/url\(https?:\/\/cdn\.dcloud\.net\.cn\/img\/[^)]+\)/g, 'none')

// 1) 内联 CSS
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (m, rel) => {
  const css = fs.readFileSync(path.join(DIST, rel), 'utf8')
  return `<style>\n${css}\n</style>`
})

// 2) 内联 JS（去掉 crossorigin，避免 file:// 下 module CORS）
html = html.replace(/<script[^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/g, (m, rel) => {
  const js = fs.readFileSync(path.join(DIST, rel), 'utf8')
  return `<script type="module">\n${js}\n</script>`
})

if (html.includes('href="./assets/') || html.includes('src="./assets/')) {
  console.error('FATAL: 仍有未内联的资源引用')
  process.exit(1)
}
fs.writeFileSync(htmlPath, html)
const size = fs.statSync(htmlPath).size
console.log(`OK inlined -> ${htmlPath} (${(size / 1024).toFixed(0)} KB)`)
