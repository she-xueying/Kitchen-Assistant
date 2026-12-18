// utils/match.js — FR-15 「今晚能做什么」匹配引擎（纯本地计算，无网络请求）
// 五步口径（PRD V2.0 第四章）：主名归一化 →「或」类拆分 → 同义词归并 →
// 常备调料白名单 → 存疑命中处理。原则：宁可漏配不可错配。
import { SYNONYM_MAP, isPantryItem } from '../data/pantry'

// 切形后缀：葱花/姜丝/蒜末/葱段/土豆丝/大白菜帮 → 还原为主名
const CUT_SUFFIXES = ['花', '丝', '末', '片', '段', '碎', '泥', '块', '帮', '粒']
// 复合料固定展开
const COMPOUNDS = { 葱姜蒜末: ['葱', '姜', '蒜'], 葱花香菜: ['葱花', '香菜'] }

/** 主名归一化：去括号注记、去空白 */
export function mainName(raw) {
  return String(raw || '').replace(/[（(][^（()）]*[)）]/g, '').replace(/\s+/g, '').trim()
}

/** 一段主名的候选变体（自身 + 切形还原） */
function cutVariants(part) {
  const out = [part]
  if (part.length >= 2 && CUT_SUFFIXES.includes(part[part.length - 1])) {
    const stripped = part.slice(0, -1)
    if (stripped.length >= 1) out.push(stripped)
  }
  return out
}

/** 食材名 → 全部候选主名（括号剥离 / 或拆分 / 切形还原 / 同义词展开，去重） */
export function nameCandidates(raw) {
  const base = mainName(raw)
  if (!base) return []
  let parts = COMPOUNDS[base] ? COMPOUNDS[base] : base.split('或')
  parts = parts.filter(Boolean).flatMap(cutVariants)
  const out = []
  for (const p of parts) {
    if (!out.includes(p)) out.push(p)
    for (const syn of SYNONYM_MAP[p] || []) if (!out.includes(syn)) out.push(syn)
  }
  return out
}

/** 库存条目是否「待确认」（FR-14 3.4 闭环三：易腐 5 天 / 其余 30 天未确认衰减；常备不衰减） */
export function isStaleItem(item, now = Date.now()) {
  if (!item || !item.name) return false
  if (isPantryItem(item.name)) return false
  const ts = Date.parse(item.lastConfirmedAt || item.addedAt || '') || 0
  if (!ts) return true
  const days = (now - ts) / 86400000
  return days >= (item.perishable === false ? 30 : 5)
}

/** 距到期天数（无保质期 → null；已过期为负） */
export function daysToExpiry(item, now = Date.now()) {
  if (!item || !item.expiry) return null
  const t = Date.parse(item.expiry + 'T23:59:59')
  if (!t || Number.isNaN(t)) return null
  return Math.floor((t - now) / 86400000)
}

/**
 * 匹配单道菜谱。
 * @returns {{rows:Array, level:0|1|2, total:number, have:number, missingNames:string[], unsureCount:number, expiringCount:number}}
 *   rows: 每条食材 {name, display, state:'have'|'missing'|'pantry', item?, unsure, daysToExpiry}
 *   口径：白名单条目计为 have 且不计入覆盖比（非常备口径）；待确认库存命中计 have + 存疑。
 */
export function matchRecipe(recipe, inventory, opts = {}) {
  const pantryAssume = opts.pantryAssume !== false
  const invMap = new Map()
  for (const it of inventory || []) {
    if (it && it.name && !invMap.has(it.name)) invMap.set(it.name, it)
  }
  const rows = []
  for (const ing of (recipe && recipe.ingredients) || []) {
    const display = mainName(ing.name)
    const cands = nameCandidates(ing.name)
    if (pantryAssume && cands.some((c) => isPantryItem(c))) {
      rows.push({ name: display, display, state: 'pantry', unsure: false, daysToExpiry: null })
      continue
    }
    let hit = null
    for (const c of cands) {
      const it = invMap.get(c)
      if (it) { hit = it; break }
    }
    if (hit) {
      const dte = daysToExpiry(hit)
      rows.push({
        name: display, display, state: 'have', item: hit,
        unsure: isStaleItem(hit), daysToExpiry: dte,
      })
    } else {
      rows.push({ name: display, display, state: 'missing', unsure: false, daysToExpiry: null })
    }
  }
  const counted = rows.filter((r) => r.state !== 'pantry')
  const have = counted.filter((r) => r.state === 'have')
  const missingNames = counted.filter((r) => r.state === 'missing').map((r) => r.display)
  const unsureCount = have.filter((r) => r.unsure).length
  const expiringCount = have.filter((r) => r.daysToExpiry != null && r.daysToExpiry <= 3).length
  const missN = missingNames.length
  const level = missN === 0 ? 1 : missN <= 2 ? 2 : 0
  return { rows, level, total: counted.length, have: have.length, missingNames, unsureCount, expiringCount }
}

/**
 * 全量匹配并分层排序（FR-15：层 1 / 层 2 置顶；含临期食材的菜上浮）。
 * @returns 数组元素 {recipe, level, missingNames, unsureCount, expiringCount, total, have}
 */
export function classifyAll(recipes, inventory, opts = {}) {
  const out = []
  for (let i = 0; i < (recipes || []).length; i++) {
    const m = matchRecipe(recipes[i], inventory, opts)
    if (!m.level) continue
    out.push({
      index: i,
      recipe: recipes[i],
      level: m.level,
      missingNames: m.missingNames,
      unsureCount: m.unsureCount,
      expiringCount: m.expiringCount,
      total: m.total,
      have: m.have,
    })
  }
  out.sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level
    const ea = a.expiringCount > 0 ? 1 : 0
    const eb = b.expiringCount > 0 ? 1 : 0
    if (ea !== eb) return eb - ea                       // 含临期食材的菜上浮
    if (a.missingNames.length !== b.missingNames.length) return a.missingNames.length - b.missingNames.length
    return a.index - b.index                            // 其余保持原序（稳定）
  })
  return out
}

/** 详情页覆盖条文本：库存匹配 5/6 · 缺：八角、桂皮 */
export function coverText(m) {
  const miss = m.missingNames.length
  const base = `库存匹配 ${m.have}/${m.total}`
  if (!miss) return base
  const names = m.missingNames.slice(0, 3).join('、') + (m.missingNames.length > 3 ? ' 等' : '')
  return `${base} · 缺：${names}`
}
