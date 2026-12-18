// store/inventory.js — FR-14 冰箱库存状态（模糊事实清单：主名 + 可选保质期，不记数量账）
// 维护闭环（PRD V2.0 3.4）：快录 / 做完划掉 / 自动衰减 / 边读边修。
// 库存与账户绑定（inventory:<user>）；做菜记录 cooked-log:<user>；上次采购 shopping-last:<user>。
import { defineStore } from 'pinia'
import { getItem, setItem, removeItem, KEYS } from '../utils/storage'
import { mainName, nameCandidates, isStaleItem, daysToExpiry } from '../utils/match'
import { isPerishable, isPantryItem, PANTRY_GROUPS, SUGGEST_EXPIRY_DAYS, WORD_GROUP } from '../data/pantry'

export const INVENTORY_CAP = 200
const DAY = 86400000

function isoDate(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * DAY)
  const p = (n) => (n < 10 ? '0' + n : '' + n)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 规整一条库存记录（写入前统一口径；词库内食材默认带入建议保质期，可改/可清） */
function makeItem(rawName, expiry) {
  const name = mainName(rawName)
  const now = new Date().toISOString()
  const g = WORD_GROUP[name]
  const exp = /^\d{4}-\d{2}-\d{2}$/.test(expiry || '') ? expiry : (g ? suggestExpiry(name) : '')
  return {
    name,
    expiry: exp,
    perishable: g ? (PANTRY_GROUPS.find((x) => x.group === g).perishable) : true,
    addedAt: now,
    lastConfirmedAt: now,
  }
}

/** 建议保质期（按词库分组默认天数；词库外 3 天） */
export function suggestExpiry(name) {
  const g = WORD_GROUP[mainName(name)]
  return isoDate(g ? SUGGEST_EXPIRY_DAYS[g] : 3)
}

export const useInventoryStore = defineStore('inventory', {
  state: () => ({
    items: [],           // 当前账户库存
    cookedLog: [],       // 做菜记录 [{date:'YYYY-MM-DD', name, at}]
    shoppingLast: [],    // 上次采购记录（快录「重复上次采购」用）
    pantryAssume: true,  // FR-15 常备调料默认已备有（设备级开关）
    loadedUser: undefined,
  }),
  getters: {
    count: (s) => s.items.length,
    staleCount: (s) => s.items.filter((i) => isStaleItem(i)).length,
    expiringNames: (s) =>
      s.items.filter((i) => { const d = daysToExpiry(i); return d != null && d <= 3 }).map((i) => i.name),
    /** 按到期紧迫度排序（无保质期靠后；已过→临期→正常），供冰箱列表 */
    sortedItems() {
      return [...this.items].sort((a, b) => {
        const da = daysToExpiry(a)
        const db = daysToExpiry(b)
        const va = da == null ? 1e9 : da
        const vb = db == null ? 1e9 : db
        if (va !== vb) return va - vb
        return a.name.localeCompare(b.name, 'zh')
      })
    },
    staleItems() { return this.items.filter((i) => isStaleItem(i)) },
    hasInventory: (s) => s.items.length > 0,
  },
  actions: {
    loadFor(user) {
      this.loadedUser = user || null
      if (!user) {
        this.items = []
        this.cookedLog = []
        this.shoppingLast = []
      } else {
        let list = getItem(KEYS.inventory(user), [])
        if (!Array.isArray(list)) list = []
        this.items = list.map((i) => ({
          name: String(i.name || '').slice(0, 30),
          expiry: /^\d{4}-\d{2}-\d{2}$/.test(i.expiry) ? i.expiry : '',
          perishable: i.perishable === false ? false : true,
          addedAt: i.addedAt || new Date().toISOString(),
          lastConfirmedAt: i.lastConfirmedAt || i.addedAt || new Date().toISOString(),
        }))
        const log = getItem(KEYS.cookedLog(user), [])
        this.cookedLog = Array.isArray(log) ? log.slice(0, 200) : []
        const shop = getItem(KEYS.shoppingLast(user), [])
        this.shoppingLast = Array.isArray(shop) ? shop.slice(0, 100) : []
      }
      const pa = getItem(KEYS.pantryAssume, true)
      this.pantryAssume = pa !== false
    },
    persist() {
      if (!this.loadedUser) return false
      const r1 = setItem(KEYS.inventory(this.loadedUser), this.items)
      setItem(KEYS.pantryAssume, this.pantryAssume) // 设备级（与库存同期保存，幂等）
      return r1
    },
    persistLog() {
      if (!this.loadedUser) return false
      return setItem(KEYS.cookedLog(this.loadedUser), this.cookedLog.slice(0, 200))
    },
    persistShopping() {
      if (!this.loadedUser) return false
      return setItem(KEYS.shoppingLast(this.loadedUser), this.shoppingLast.slice(0, 100))
    },

    /** 快录/词库点选/手动输入统一入口：加入或刷新（重复记=刷新确认时间与保质期） */
    addNames(names, expiry) {
      const added = []
      const refreshed = []
      for (const raw of names) {
        const name = mainName(raw)
        if (!name) continue
        const exist = this.items.find((i) => i.name === name)
        if (exist) {
          exist.lastConfirmedAt = new Date().toISOString()
          if (expiry && expiry[raw]) exist.expiry = expiry[raw]
          else if (expiry && expiry[name]) exist.expiry = expiry[name]
          refreshed.push(name)
        } else {
          if (this.items.length >= INVENTORY_CAP) return { ok: false, added, refreshed, message: `库存已达上限 ${INVENTORY_CAP} 条` }
          this.items.push(makeItem(raw, (expiry && (expiry[raw] || expiry[name])) || ''))
          added.push(name)
        }
      }
      this.persist()
      return { ok: true, added, refreshed }
    },

    /** 按名移除（做完划掉 / 其实没了）：入参可为菜谱主名，经候选名归并命中同义词库存（如菜谱西红柿→库存番茄） */
    removeNames(names, silent = true) {
      const keys = new Set()
      for (const raw of names) {
        keys.add(mainName(raw))
        for (const c of nameCandidates(raw)) keys.add(c)
      }
      const before = this.items.length
      this.items = this.items.filter((i) => !keys.has(i.name))
      this.persist()
      return { removed: before - this.items.length }
    },

    /** 「还在」：刷新确认时间（闭环四 边读边修；同样经候选名归并） */
    confirmNames(names) {
      const keys = new Set()
      for (const raw of names) {
        keys.add(mainName(raw))
        for (const c of nameCandidates(raw)) keys.add(c)
      }
      let n = 0
      for (const i of this.items) {
        if (keys.has(i.name)) { i.lastConfirmedAt = new Date().toISOString(); n++ }
      }
      this.persist()
      return { confirmed: n }
    },

    setExpiry(name, expiry) {
      const it = this.items.find((i) => i.name === name)
      if (!it) return false
      it.expiry = /^\d{4}-\d{2}-\d{2}$/.test(expiry || '') ? expiry : ''
      this.persist()
      return true
    },

    clearAll() {
      this.items = []
      this.persist()
    },

    /** 快录提交时记录「上次采购」 */
    setShoppingLast(names) {
      this.shoppingLast = names.map(mainName).filter(Boolean).slice(0, 100)
      this.persistShopping()
    },

    /** 做完划掉 / 顺手记一笔：写一条做菜记录 */
    logCooked(dishName) {
      this.cookedLog.unshift({ date: isoDate(0), name: String(dishName || '').slice(0, 30), at: new Date().toISOString() })
      this.cookedLog = this.cookedLog.slice(0, 200)
      this.persistLog()
    },

    setPantryAssume(v) {
      this.pantryAssume = v !== false
      setItem(KEYS.pantryAssume, this.pantryAssume)
    },

    /** 注销清除（auth.deleteAccount 调用）：库存、做菜记录、上次采购一并清除 */
    purgeUser(user) {
      removeItem(KEYS.inventory(user))
      removeItem(KEYS.cookedLog(user))
      removeItem(KEYS.shoppingLast(user))
    },

    /** v3 备份导入（含库存与做菜记录）：库存按食材名合并（新项加入、已有项刷新确认与补空保质期），截断上限 */
    importFromBackup(user, inventory, cookedLog) {
      this.loadedUser = user || this.loadedUser || null
      if (!this.loadedUser) return
      if (this.loadedUser !== (user || null) && user) this.loadFor(user)
      const incoming = (Array.isArray(inventory) ? inventory : [])
        .filter((i) => i && typeof i.name === 'string' && i.name.trim())
        .map((i) => ({
          name: String(i.name).slice(0, 30),
          expiry: /^\d{4}-\d{2}-\d{2}$/.test(i.expiry) ? i.expiry : '',
          perishable: i.perishable === false ? false : true,
          addedAt: i.addedAt || new Date().toISOString(),
          lastConfirmedAt: i.lastConfirmedAt || i.addedAt || new Date().toISOString(),
        }))
        .slice(0, INVENTORY_CAP)
      const now = new Date().toISOString()
      for (const it of incoming) {
        const exist = this.items.find((x) => x.name === it.name)
        if (exist) {
          exist.lastConfirmedAt = now
          if (!exist.expiry && it.expiry) exist.expiry = it.expiry
        } else if (this.items.length < INVENTORY_CAP) {
          this.items.push({ ...it, lastConfirmedAt: now })
        }
      }
      // 做菜记录：按「日期 + 菜名」去重后并入
      const seen = new Set(this.cookedLog.map((l) => l.date + '#' + l.name))
      const logs = (Array.isArray(cookedLog) ? cookedLog : [])
        .filter((l) => l && typeof l.name === 'string' && l.name.trim())
        .map((l) => ({ date: /^\d{4}-\d{2}-\d{2}$/.test(l.date) ? l.date : isoDate(0), name: String(l.name).slice(0, 30), at: l.at || '' }))
      for (const l of logs) {
        const k = l.date + '#' + l.name
        if (!seen.has(k)) { this.cookedLog.push(l); seen.add(k) }
      }
      this.cookedLog = this.cookedLog.sort((a, b) => (b.date + b.at).localeCompare(a.date + a.at)).slice(0, 200)
      this.persist()
      this.persistLog()
    },
  },
})
