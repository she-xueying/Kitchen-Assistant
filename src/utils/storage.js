// utils/storage.js — 本地存储抽象层
// 设计要点（对应"数据安全 / 未来扩展"要求）：
// 1. 统一命名空间 kitchen-assistant:*，与 V1.5 单文件版存储键完全一致 ——
//    安卓壳同包名覆盖升级后账户与菜谱自动保留；H5 同源部署亦自动继承。
// 2. H5 端直连 window.localStorage（保持与旧版字节级兼容）；
//    小程序端走 uni 原生存储。上层业务只依赖本模块，未来替换为
//    SQLite / 云同步仅需实现同签名驱动，页面与 store 零改动。
// 3. 全部读写容错：损坏数据回退默认值、写入失败返回 false（隐私模式/配额满）。

// 4. FR-17 双写互备：setItem/removeItem 同步镜像到 IndexedDB（H5），镜像失败静默降级。

import { NS } from './ns'
import { mirrorPut, mirrorDelete } from '../services/mirror'

// ── 平台驱动 ──
// #ifdef H5
const driver = {
  get: (k) => window.localStorage.getItem(NS + k),
  set: (k, v) => window.localStorage.setItem(NS + k, v),
  remove: (k) => window.localStorage.removeItem(NS + k),
}
// #endif
// #ifndef H5
const driver = {
  get: (k) => {
    const v = uni.getStorageSync(NS + k)
    return v === '' || v == null ? null : v
  },
  set: (k, v) => uni.setStorageSync(NS + k, v),
  remove: (k) => uni.removeStorageSync(NS + k),
}
// #endif

export const KEYS = {
  users: 'users',
  session: 'session',
  customRecipes: (user) => 'custom-recipes:' + user,
  legacyCustom: 'custom-recipes',
  deletedIds: 'deleted-ids',
  categoryOverrides: 'category-overrides',
  videoOverrides: 'video-overrides',
  // V2.2（FR-14/FR-15）新增键
  inventory: (user) => 'inventory:' + user,
  cookedLog: (user) => 'cooked-log:' + user,
  shoppingLast: (user) => 'shopping-last:' + user,
  pantryAssume: 'pantry-assume',
  schemaVersion: 'schema-version',
  lastBackupAt: 'last-backup-at',
}

export function getItem(key, fallback) {
  try {
    const raw = driver.get(key)
    if (raw == null || raw === '') return fallback
    return JSON.parse(raw)
  } catch (e) {
    return fallback
  }
}

export function setItem(key, value) {
  try {
    const raw = JSON.stringify(value)
    driver.set(key, raw)
    mirrorPut(NS + key, raw)   // FR-17：双写镜像（非 H5 或失败时静默降级）
    return true
  } catch (e) {
    return false
  }
}

export function removeItem(key) {
  try {
    driver.remove(key)
    mirrorDelete(NS + key)    // FR-17：镜像同步删除
    return true
  } catch (e) {
    return false
  }
}

export function getRaw(key) {
  try {
    return driver.get(key)
  } catch (e) {
    return null
  }
}
