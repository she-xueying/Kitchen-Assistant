import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// V2.0 构建配置
// - base './'：资源相对路径引用，兼容 file://（桌面双击 / 安卓 WebView）
// - 仅 H5：合并动态导入分包（inlineDynamicImports），规避 file:// 下 module CORS；
//   小程序保持默认分包策略（主包 2MB 限制下由构建脚本瘦身图片）
export default defineConfig(() => {
  const isH5 = process.env.UNI_PLATFORM === 'h5'
  return {
    base: './',
    plugins: [uni()],
    build: isH5
      ? { rollupOptions: { output: { inlineDynamicImports: true } } }
      : undefined,
  }
})
