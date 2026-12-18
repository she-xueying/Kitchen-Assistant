// services/mirror.js — FR-17 本地数据加固：主存储之外的 IndexedDB 镜像互备（仅 H5 生效）
// 边界：镜像失败（隐私模式 / file:// 无 IDB 等）静默降级为主存储单写，功能不受影响；
// 启动自检发现「主存储被清而镜像仍在」时显式弹窗恢复；存储结构版本化迁移（幂等）。
import { NS } from '../utils/ns'

const DB_NAME = 'kitchen-assistant-mirror'
const STORE = 'kv'
export const SCHEMA_VERSION = 3

function openMirror() {
  return new Promise((resolve) => {
    // #ifdef H5
    try {
      if (typeof indexedDB === 'undefined' || !indexedDB) return resolve(null)
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'k' })
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
      req.onblocked = () => resolve(null)
    } catch (e) { resolve(null) }
    // #endif
    // #ifndef H5
    resolve(null)
    // #endif
  })
}

/** 事务封装：完成 resolve(true)，异常静默 resolve(null) */
function tx(db, mode, fn) {
  return new Promise((resolve) => {
    try {
      if (!db) return resolve(null)
      const t = db.transaction(STORE, mode)
      fn(t.objectStore(STORE))
      t.oncomplete = () => resolve(true)
      t.onerror = () => resolve(null)
      t.onabort = () => resolve(null)
    } catch (e) { resolve(null) }
  })
}

/** 写镜像（静默失败 → 降级为主存储单写） */
export function mirrorPut(key, value) {
  // #ifdef H5
  openMirror().then((db) => {
    if (db) tx(db, 'readwrite', (st) => { st.put({ k: key, v: value }) })
  })
  // #endif
}

/** 删镜像（静默失败） */
export function mirrorDelete(key) {
  // #ifdef H5
  openMirror().then((db) => {
    if (db) tx(db, 'readwrite', (st) => { st.delete(key) })
  })
  // #endif
}

/** 读镜像全部条目（异常返回空数组） */
function mirrorEntries() {
  return new Promise((resolve) => {
    // #ifdef H5
    openMirror().then((db) => {
      if (!db) return resolve([])
      try {
        const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll()
        req.onsuccess = () => resolve(req.result || [])
        req.onerror = () => resolve([])
      } catch (e) { resolve([]) }
    })
    // #endif
    // #ifndef H5
    resolve([])
    // #endif
  })
}

function lsEntries() {
  const out = []
  // #ifdef H5
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i)
      if (k && k.indexOf(NS) === 0) {
        const v = window.localStorage.getItem(k)
        if (v != null && v !== '') out.push({ k, v })
      }
    }
  } catch (e) { /* 隐私模式等场景直接跳过 */ }
  // #endif
  return out
}

/**
 * 启动自检（H5）：
 * - 主存储有而镜像缺 → 静默回填镜像（平时双写失败的自愈）；
 * - 主存储被清而镜像仍有 → 显式弹窗恢复，仅回填缺失键、不覆盖现存键。
 * 返回 {restored}：0=无需恢复，-1=用户放弃，>0=已恢复条数。
 */
export async function mirrorSelfCheck() {
  // #ifndef H5
  return { restored: 0 }
  // #endif
  // #ifdef H5
  try {
    const ls = lsEntries()
    const idb = await mirrorEntries()
    const lsMap = new Map(ls.map((e) => [e.k, e.v]))
    const idbMap = new Map((idb || []).map((e) => [e.k, e.v]))
    const db = await openMirror()
    if (db) for (const [k, v] of lsMap) await tx(db, 'readwrite', (st) => { st.put({ k, v }) })
    // session 为瞬态键：仅当用户表一并丢失时才随之恢复（保留「恢复后免重登」体验），
    // 单独缺 session（如退出登录后重开）不误报
    const SESSION_KEY = NS + 'session'
    const USERS_KEY = NS + 'users'
    const lost = [...idbMap.keys()].filter((k) => !lsMap.has(k))
    if (lost.includes(SESSION_KEY) && !lost.includes(USERS_KEY)) {
      const i = lost.indexOf(SESSION_KEY)
      lost.splice(i, 1)
    }
    if (!lost.length) return { restored: 0 }
    return await new Promise((resolve) => {
      uni.showModal({
        title: '检测到本机数据曾丢失',
        content: `浏览器可能清理了本地存储。镜像中仍保留 ${lost.length} 项数据（账户 / 菜谱 / 冰箱库存等），是否恢复到本机？`,
        confirmText: '恢复',
        cancelText: '放弃',
        success: async (res) => {
          if (!res.confirm) return resolve({ restored: -1 })
          let n = 0
          try {
            for (const k of lost) { window.localStorage.setItem(k, idbMap.get(k)); n++ }
          } catch (e) { /* 恢复失败保数据：镜像不动，下次仍可恢复 */ }
          uni.showToast({ title: `已恢复 ${n} 项，即将刷新`, icon: 'success' })
          setTimeout(() => { try { location.reload() } catch (e) { /* file:// 等极端场景忽略 */ } }, 900)
          resolve({ restored: n })
        },
        fail: () => resolve({ restored: 0 }),
      })
    })
  } catch (e) {
    return { restored: 0 }
  }
  // #endif
}

/**
 * 存储结构版本化迁移（幂等；失败保数据不动）。
 * v3 = V2.2：新增 inventory / cooked-log / shopping-last / pantry-assume 键（懒初始化，无需搬运旧数据）。
 */
export function migrateSchema(getItem, setItem) {
  try {
    const v = Number(getItem('schema-version', 0) || 0)
    if (v === SCHEMA_VERSION) return { ok: true, migrated: false }
    if (v > SCHEMA_VERSION) return { ok: true, migrated: false }   // 降级安装不破坏数据
    const w = setItem('schema-version', SCHEMA_VERSION)
    return w ? { ok: true, migrated: true } : { ok: false, migrated: false }
  } catch (e) {
    return { ok: false, migrated: false }
  }
}
