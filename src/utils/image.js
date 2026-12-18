// utils/image.js — 用户图片的选取、压缩与本地化
// 安全与性能约束：
// - H5：选图后 canvas 压缩到 ≤880px、JPEG 质量 0.76，转 dataURL 存入菜谱记录（无外链、离线可用）
// - 小程序：图片存入用户目录（wxfile://），记录仅存文件路径，避免超出storage单键1MB限制；
//   导出时由 backup 服务读取为 base64 内联，保证备份文件自包含
// - 选择失败/取消不抛异常，返回 null

const MAX_SIDE = 880
const QUALITY = 0.76

function h5CompressToDataUrl(tempPath) {
  return new Promise((resolve) => {
    try {
      const img = new Image()
      img.onload = () => {
        try {
          const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height))
          const w = Math.max(1, Math.round(img.width * scale))
          const h = Math.max(1, Math.round(img.height * scale))
          const canvas = document.createElement('canvas')
          canvas.width = w
          canvas.height = h
          canvas.getContext('2d').drawImage(img, 0, 0, w, h)
          resolve(canvas.toDataURL('image/jpeg', QUALITY))
        } catch (e) { resolve(null) }
      }
      img.onerror = () => resolve(null)
      img.src = tempPath
    } catch (e) { resolve(null) }
  })
}

function mpSaveFile(tempPath) {
  return new Promise((resolve) => {
    try {
      const fs = uni.getFileSystemManager()
      fs.saveFile({
        tempFilePath: tempPath,
        success: (res) => resolve(res.savedFilePath),
        fail: () => resolve(null),
      })
    } catch (e) { resolve(null) }
  })
}

/**
 * 选择一张图片，返回可直接写入菜谱字段的引用：
 * H5 → dataURL 字符串；小程序 → 用户目录文件路径；失败/取消 → null
 */
export function pickImage() {
  return new Promise((resolve) => {
    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        const path = res.tempFilePaths && res.tempFilePaths[0]
        if (!path) return resolve(null)
        // #ifdef H5
        resolve(await h5CompressToDataUrl(path))
        // #endif
        // #ifndef H5
        resolve(await mpSaveFile(path))
        // #endif
      },
      fail: () => resolve(null),
    })
  })
}

/**
 * 将图片引用转为 base64 dataURL（导出备份用，小程序端读取本地文件）。
 * 已是 dataURL 的原样返回；读取失败返回 null。
 */
export function imageToDataUrl(ref) {
  return new Promise((resolve) => {
    if (!ref) return resolve(null)
    if (/^data:/i.test(ref)) return resolve(ref)
    // #ifdef MP-WEIXIN
    try {
      const fs = uni.getFileSystemManager()
      fs.readFile({
        filePath: ref,
        encoding: 'base64',
        success: (res) => resolve('data:image/jpeg;base64,' + res.data),
        fail: () => resolve(null),
      })
      return
    } catch (e) { return resolve(null) }
    // #endif
    // #ifndef MP-WEIXIN
    resolve(ref)
    // #endif
  })
}
