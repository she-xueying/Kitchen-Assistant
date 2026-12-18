// utils/validator.js — 账户与表单校验规则（与 V1.5 / PRD 3.5 一致）

export const RULE_USERNAME = '用户名 2-20 字符（支持中文、字母、数字、下划线）'
export const RULE_PASSWORD = '密码 6-20 位，需包含字母和数字'
export const RULE_CONFIRM = '请再次输入相同的密码'

export function validUsername(u) {
  if (!u) return '请输入用户名'
  const n = Array.from(u).length
  if (n < 2 || n > 20) return '用户名须为 2-20 个字符'
  if (!/^[\u4e00-\u9fa5A-Za-z0-9_]+$/.test(u)) return '用户名仅支持中文、字母、数字、下划线'
  return ''
}

export function validPassword(p) {
  if (!p) return '请输入密码'
  if (p.length < 6 || p.length > 20) return '密码须为 6-20 位'
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return '密码须同时包含字母和数字'
  return ''
}

// 菜谱表单校验（FR-04）：菜名、分类必填，食材至少一行且名称/用量齐全，步骤至少一条
export function validRecipe(r) {
  const errors = {}
  if (!r.name || !r.name.trim()) errors.name = '请输入菜名'
  else if (Array.from(r.name.trim()).length > 30) errors.name = '菜名不能超过 30 个字符'
  if (!r.category) errors.category = '请选择分类'
  const ings = (r.ingredients || []).filter((i) => i && (i.name || i.amount))
  if (!ings.length) errors.ingredients = '请至少录入一行食材（名称与用量）'
  else if (ings.some((i) => !i.name || !i.name.trim() || !i.amount || !i.amount.trim())) {
    errors.ingredients = '食材的名称与用量均需填写'
  }
  const steps = (r.steps || []).filter((s) => s && s.text && s.text.trim())
  if (!steps.length) errors.steps = '请至少录入一个烹饪步骤'
  return { ok: Object.keys(errors).length === 0, errors }
}

export const DIFFICULTIES = ['简单', '中等', '较难']
export const AMOUNT_UNITS = ['克', '毫升', '瓷勺', '茶勺', '个', '片', '根', '瓣', '适量']

// FR-10 视频教程链接校验：仅接受小红书域名（https），支持 explore 页/短链/搜索直达
const XHS_URL_RE = /^https:\/\/([^/]*\.)?xiaohongshu\.com\//i
const XHS_SHORT_RE = /^https:\/\/xhslink\.com\//i
export const RULE_VIDEO_URL = '选填；仅支持小红书链接（https，笔记或搜索页均可）'

export function validVideoUrl(v) {
  const s = String(v || '').trim()
  if (!s) return '' // 选填：空即通过
  if (s.length > 500) return '链接过长，请检查'
  if (!XHS_URL_RE.test(s) && !XHS_SHORT_RE.test(s)) return '仅支持小红书链接（以 https://www.xiaohongshu.com 或 https://xhslink.com 开头）'
  return ''
}

/** 清洗后的视频链接（空串规整为 undefined，避免存储冗余字段） */
export function normalizeVideoUrl(v) {
  const s = String(v || '').trim()
  return s || undefined
}
