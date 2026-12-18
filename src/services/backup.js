// services/backup.js — 自定义菜谱导出 / 导入（V2.0 新增数据安全能力）
// 边界：备份文件只含菜谱数据，绝不含账户表与密码哈希；导入严格校验字段，
// 图片仅接受 data:image/ 内联，阻断任意路径与脚本注入。
import { CATEGORIES } from '../data/recipes'
import { imageToDataUrl } from '../utils/image'
import { DIFFICULTIES } from '../utils/validator'

export const BACKUP_VERSION = 3

// FR-10：视频链接白名单域（与 validator 一致），导入时严格校验
const isXhsUrl = (v) =>
  typeof v === 'string' && /^https:\/\/([^/]*\.)?xiaohongshu\.com\//i.test(v) || /^https:\/\/xhslink\.com\//i.test(v)

// FR-14：库存与做菜记录字段校验/规整（导入截断上限）
const INV_CAP = 200
const LOG_CAP = 200
const isDateStr = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
function cleanInventory(list) {
  return (Array.isArray(list) ? list : [])
    .filter((i) => i && typeof i.name === 'string' && i.name.trim())
    .map((i) => ({
      name: clip(i.name.trim(), 30),
      expiry: isDateStr(i.expiry) ? i.expiry : '',
      perishable: i.perishable === false ? false : true,
      addedAt: typeof i.addedAt === 'string' ? clip(i.addedAt, 30) : '',
      lastConfirmedAt: typeof i.lastConfirmedAt === 'string' ? clip(i.lastConfirmedAt, 30) : '',
    }))
    .slice(0, INV_CAP)
}
function cleanCookedLog(list) {
  return (Array.isArray(list) ? list : [])
    .filter((l) => l && typeof l.name === 'string' && l.name.trim())
    .map((l) => ({
      date: isDateStr(l.date) ? l.date : '',
      name: clip(l.name.trim(), 30),
      at: typeof l.at === 'string' ? clip(l.at, 30) : '',
    }))
    .slice(0, LOG_CAP)
}

/** 生成备份对象（V2.2 v3：菜谱 + 冰箱库存 + 做菜记录；图片内联 base64，文件自包含） */
export async function buildBackup(username, recipes, inventory, cookedLog) {
  const out = []
  for (const r of recipes) {
    const steps = []
    for (const s of r.steps || []) {
      steps.push({ text: s.text || '', image: (await imageToDataUrl(s.image)) || '' })
    }
    out.push({
      name: r.name || '',
      category: r.category || '',
      difficulty: r.difficulty || '',
      cookTime: r.cookTime || '',
      servings: r.servings || '',
      flavor: r.flavor || '',
      dishImage: (await imageToDataUrl(r.dishImage)) || '',
      ingredients: (r.ingredients || []).map((i) => ({ name: i.name || '', amount: i.amount || '', note: i.note || '' })),
      steps,
      tips: r.tips || '',
      videoUrl: r.videoUrl || '',
      source: r.source || 'custom',
      createdAt: r.createdAt || '',
    })
  }
  return {
    version: BACKUP_VERSION,
    app: 'kitchen-assistant',
    owner: username,
    exportedAt: new Date().toISOString(),
    count: out.length,
    recipes: out,
    inventory: cleanInventory(inventory),
    cookedLog: cleanCookedLog(cookedLog),
  }
}

const isDataImage = (v) => typeof v === 'string' && /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(v)
const clip = (v, n) => String(v == null ? '' : v).slice(0, n)
/** 解析并严格校验备份文本（v3 含库存/做菜记录；v2 仅菜谱，双向兼容）；非法结构整体拒绝 */
export function parseBackup(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch (e) {
    return { ok: false, message: '文件不是有效的 JSON' }
  }
  if (!data || !Array.isArray(data.recipes) || ![2, 3].includes(data.version)) {
    return { ok: false, message: '不是厨房助手 V2 备份文件（版本不匹配）' }
  }
  const clean = []
  for (const r of data.recipes) {
    if (!r || typeof r.name !== 'string' || !r.name.trim()) continue
    if (!CATEGORIES.includes(r.category)) continue
    clean.push({
      name: clip(r.name.trim(), 30),
      category: r.category,
      difficulty: DIFFICULTIES.includes(r.difficulty) ? r.difficulty : '简单',
      cookTime: clip(r.cookTime, 20),
      servings: clip(r.servings, 20),
      flavor: clip(r.flavor, 20),
      dishImage: isDataImage(r.dishImage) ? r.dishImage : '',
      ingredients: Array.isArray(r.ingredients)
        ? r.ingredients
          .filter((i) => i && typeof i.name === 'string' && i.name.trim())
          .map((i) => ({ name: clip(i.name.trim(), 30), amount: clip(i.amount, 20), note: clip(i.note, 30) }))
        : [],
      steps: Array.isArray(r.steps)
        ? r.steps
          .filter((s) => s && typeof s.text === 'string' && s.text.trim())
          .map((s) => ({ text: clip(s.text, 300), image: isDataImage(s.image) ? s.image : '' }))
        : [],
      tips: clip(r.tips, 200),
      videoUrl: isXhsUrl(r.videoUrl) ? clip(r.videoUrl, 500) : '',
      source: 'import',
      createdAt: typeof r.createdAt === 'string' ? clip(r.createdAt, 30) : '',
    })
  }
  if (!clean.length && !cleanInventory(data.inventory).length) {
    return { ok: false, message: '备份文件中没有可导入的数据' }
  }
  const inv3 = cleanInventory(data.inventory)
  const log3 = cleanCookedLog(data.cookedLog)
  return { ok: true, recipes: clean, inventory: inv3, cookedLog: log3, hasInventory: !!inv3.length }
}

/** 备份文件落地：H5 下载；小程序转发文件（不支持时复制到剪贴板） */
export async function saveBackupFile(filename, json) {
  // #ifdef H5
  try {
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 3000)
    return { ok: true, mode: 'download' }
  } catch (e) {
    return { ok: false, message: '导出失败：' + (e.message || e) }
  }
  // #endif
  // #ifdef MP-WEIXIN
  try {
    const fs = uni.getFileSystemManager()
    const filePath = `${wx.env.USER_DATA_PATH}/${filename}`
    fs.writeFileSync(filePath, json, 'utf8')
    if (wx.shareFileMessage) {
      await new Promise((resolve, reject) => wx.shareFileMessage({
        filePath, fileName: filename, success: resolve, fail: reject,
      }))
      return { ok: true, mode: 'share' }
    }
    await new Promise((resolve, reject) => wx.setClipboardData({ data: json, success: resolve, fail: reject }))
    return { ok: true, mode: 'clipboard' }
  } catch (e) {
    return { ok: false, message: '导出失败：' + (e.message || e) }
  }
  // #endif
}

/** 选择备份文件并读取文本：H5 文件选择器；小程序从聊天记录选择 */
export function pickBackupFile() {
  return new Promise((resolve) => {
    // #ifdef H5
    try {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.json,application/json'
      input.onchange = () => {
        const f = input.files && input.files[0]
        if (!f) return resolve(null)
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => resolve(null)
        reader.readAsText(f)
      }
      input.click()
    } catch (e) {
      resolve(null)
    }
    // #endif
    // #ifdef MP-WEIXIN
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['json'],
      success: (res) => {
        const f = res.tempFiles && res.tempFiles[0]
        if (!f) return resolve(null)
        try {
          const fs = uni.getFileSystemManager()
          fs.readFile({ filePath: f.path, encoding: 'utf8', success: (r) => resolve(r.data), fail: () => resolve(null) })
        } catch (e) {
          resolve(null)
        }
      },
      fail: () => resolve(null),
    })
    // #endif
  })
}
