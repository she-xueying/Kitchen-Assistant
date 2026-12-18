// services/privacy.js — 隐私政策首启同意（FR-11，P0）
// 设计要点：
// 1. 仅 H5 与安卓壳（内置 H5）弹同意流程；微信小程序延后（D-12），
//    届时改走平台隐私指引流程，本模块对 MP 平台恒返回已同意。
// 2. 同意状态存本机（kitchen-assistant:privacy-consent）：
//    accepted / declined / at 三字段；拒绝仅当次生效，重开再询问。
// 3. 不同意即退出：declined 状态下页面被全屏「已停止」视图遮挡。
import { getItem, setItem } from '../utils/storage'

export function isAccepted() {
  // #ifdef MP-WEIXIN
  return true // 小程序走平台隐私指引（延后，D-12）
  // #endif
  // #ifndef MP-WEIXIN
  const s = getItem('privacy-consent', null)
  return !!(s && s.accepted === true)
  // #endif
}

export function accept() {
  return setItem('privacy-consent', { accepted: true, at: new Date().toISOString() })
}

// 拒绝仅记录当次运行状态（不落盘）：刷新 / 重开应用会再次询问
let declinedThisRun = false
export function decline() {
  declinedThisRun = true
}
export function isDeclined() {
  return declinedThisRun
}
