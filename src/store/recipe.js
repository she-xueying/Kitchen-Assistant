// store/recipe.js — 菜谱数据状态（内置 37 道 + 当前账户自定义菜谱 + 设备级管理设置）
import { defineStore } from 'pinia'
import { getItem, setItem, removeItem, KEYS } from '../utils/storage'
import { BUILTIN_RECIPES, CATEGORIES } from '../data/recipes'

// 兼容 V1.4 分类更名（面食→主食）与历史无分类数据
function normalizeCustom(r) {
  const c = { ...r }
  if (c.category === '面食') c.category = '主食'
  if (!c.category) c.category = '荤菜'
  return c
}

function newId() {
  return 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7)
}

export const useRecipeStore = defineStore('recipe', {
  state: () => ({
    custom: [],            // 当前账户的自定义菜谱
    deletedIds: [],        // 设备级：已删除内置菜谱 id
    catOverrides: {},      // 设备级：内置菜谱分类覆盖
    videoOverrides: {},   // 设备级：内置菜视频链接覆盖（FR-10）
    loadedUser: undefined, // 当前已加载哪个账户的数据（undefined = 尚未加载）
  }),
  getters: {
    /** 可见的内置菜谱（应用删除表 / 分类覆盖 / 视频链接覆盖） */
    visibleBuiltin: (s) => BUILTIN_RECIPES
      .filter((r) => !s.deletedIds.includes(r.id))
      .map((r) => {
        const patch = {}
        if (s.catOverrides[r.id]) patch.category = s.catOverrides[r.id]
        if (s.videoOverrides[r.id] !== undefined) patch.videoUrl = s.videoOverrides[r.id]
        return Object.keys(patch).length ? { ...r, ...patch } : r
      }),
    allRecipes() {
      return [...this.visibleBuiltin, ...this.custom]
    },
    deletedBuiltinCount: (s) => s.deletedIds.length,
    /** “全部”视图分组（按固定分类顺序，仅含非空分组） */
    groups() {
      return CATEGORIES
        .map((c) => ({ category: c, items: this.allRecipes.filter((r) => r.category === c) }))
        .filter((g) => g.items.length)
    },
    byCategory() {
      return (cat) => (cat === '全部' ? this.allRecipes : this.allRecipes.filter((r) => r.category === cat))
    },
    findById() {
      return (id) => this.allRecipes.find((r) => r.id === id) || null
    },
    isCustom() {
      return (id) => this.custom.some((r) => r.id === id)
    },
  },
  actions: {
    /** 切换账户 / 进入页面时加载数据（幂等） */
    loadFor(user) {
      this.loadedUser = user || null
      this.custom = user ? this.loadCustom(user) : []
      const del = getItem(KEYS.deletedIds, [])
      this.deletedIds = Array.isArray(del) ? del : []
      const ov = getItem(KEYS.categoryOverrides, {})
      this.catOverrides = ov && typeof ov === 'object' && !Array.isArray(ov) ? ov : {}
      const vid = getItem(KEYS.videoOverrides, {})
      this.videoOverrides = vid && typeof vid === 'object' && !Array.isArray(vid) ? vid : {}
    },
    loadCustom(user) {
      let list = getItem(KEYS.customRecipes(user), [])
      if (!Array.isArray(list)) list = []
      list = list.map(normalizeCustom)
      // 历史数据迁移（FR-07）：V1.5 及游客时期未归属的菜谱，首次登录认领、不丢失
      if (!list.length) {
        const legacy = getItem(KEYS.legacyCustom, [])
        if (Array.isArray(legacy) && legacy.length) {
          list = legacy.map((r) => ({ ...normalizeCustom(r), owner: user }))
          setItem(KEYS.customRecipes(user), list)
          removeItem(KEYS.legacyCustom)
        }
      }
      return list
    },
    persistCustom() {
      if (!this.loadedUser) return false
      return setItem(KEYS.customRecipes(this.loadedUser), this.custom)
    },
    addRecipe(data) {
      const rec = {
        ...data,
        id: newId(),
        owner: this.loadedUser,
        source: 'custom',
        createdAt: new Date().toISOString(),
      }
      this.custom.push(rec)
      this.persistCustom()
      return rec
    },
    updateRecipe(id, patch) {
      const i = this.custom.findIndex((r) => r.id === id)
      if (i < 0) return null
      this.custom[i] = { ...this.custom[i], ...patch, id, owner: this.loadedUser }
      this.persistCustom()
      return this.custom[i]
    },
    /** 删除：自定义菜永久删除；内置菜记入删除表（可找回） */
    removeRecipe(id) {
      if (this.isCustom(id)) {
        this.custom = this.custom.filter((r) => r.id !== id)
        this.persistCustom()
        return { kind: 'custom' }
      }
      if (!this.deletedIds.includes(id)) {
        this.deletedIds = [...this.deletedIds, id]
        setItem(KEYS.deletedIds, this.deletedIds)
      }
      return { kind: 'builtin' }
    },
    restoreDeleted() {
      this.deletedIds = []
      setItem(KEYS.deletedIds, [])
    },
    /** 修改分类：自定义菜直接改记录；内置菜写分类覆盖表 */
    setCategory(id, category) {
      if (this.isCustom(id)) {
        this.updateRecipe(id, { category })
        return
      }
      this.catOverrides = { ...this.catOverrides, [id]: category }
      setItem(KEYS.categoryOverrides, this.catOverrides)
    },
    /** FR-10 视频链接：自定义菜直接改记录；内置菜写链接覆盖表（undefined = 还原默认） */
    setVideoUrl(id, url) {
      const next = url === undefined ? undefined : String(url || '').trim()
      if (this.isCustom(id)) {
        this.updateRecipe(id, { videoUrl: next })
        return
      }
      const ov = { ...this.videoOverrides }
      if (next === undefined) delete ov[id]
      else ov[id] = next
      this.videoOverrides = ov
      setItem(KEYS.videoOverrides, ov)
    },
    /** 导入菜谱（重生成 id、归属当前账户） */
    importMerge(list) {
      const added = list.map((r) => ({
        ...r,
        id: newId(),
        owner: this.loadedUser,
        source: r.source || 'import',
        createdAt: r.createdAt || new Date().toISOString(),
      }))
      this.custom.push(...added)
      this.persistCustom()
      return added
    },
  },
})
