// services/auth.js — 账户业务（注册 / 登录 / 改密 / 会话）
// 安全约束：密码仅以「随机盐 + SHA-256」形式落盘，任何路径不存明文、不输出哈希。
import { getItem, setItem, removeItem, KEYS } from '../utils/storage'
import { sha256Hex, randHex } from '../utils/crypto'
import { validUsername, validPassword } from '../utils/validator'

function loadUsers() {
  const a = getItem('users', [])
  if (!Array.isArray(a)) return []   // 账户表损坏 → 视为空表（PRD 4.9）
  return a.filter((u) => u && typeof u.username === 'string' && typeof u.passHash === 'string' && typeof u.salt === 'string')
}

export function register({ username, password, confirm }) {
  const un = String(username || '').trim()
  const eu = validUsername(un)
  const ep = validPassword(password)
  const ec = confirm === password ? '' : (confirm ? '两次输入的密码不一致' : '请再次输入密码')
  if (eu || ep || ec) {
    return { ok: false, field: eu ? 'username' : ep ? 'password' : 'confirm', message: eu || ep || ec }
  }
  const users = loadUsers()
  if (users.some((u) => u.username === un)) return { ok: false, field: 'username', message: '用户名已存在' }
  const salt = randHex(16)
  const account = {
    username: un,
    salt,
    passHash: sha256Hex(salt + password),
    createdAt: new Date().toISOString(),
  }
  if (!setItem('users', users.concat([account]))) {
    return { ok: false, field: '', message: '注册失败：本机存储不可用（可能是隐私模式），请调整后重试' }
  }
  return { ok: true, username: un }
}

export function login({ username, password }) {
  const un = String(username || '').trim()
  const acc = loadUsers().find((u) => u.username === un)
  if (!acc) return { ok: false, type: 'no-user', message: '用户名不存在' }
  if (sha256Hex(acc.salt + password) !== acc.passHash) return { ok: false, type: 'bad-pass', message: '密码错误' }
  return { ok: true, username: un }
}

export function saveSession(username) {
  return setItem('session', { username, at: new Date().toISOString() })
}

export function clearSession() {
  return removeItem('session')
}

export function changePassword({ username, oldPassword, newPassword, confirm }) {
  const users = loadUsers()
  const idx = users.findIndex((u) => u.username === username)
  if (idx < 0) return { ok: false, message: '账户不存在，请重新登录' }
  const acc = users[idx]
  if (sha256Hex(acc.salt + oldPassword) !== acc.passHash) return { ok: false, field: 'old', message: '旧密码错误' }
  const en = validPassword(newPassword)
  if (en) return { ok: false, field: 'new', message: en }
  if (confirm !== newPassword) return { ok: false, field: 'confirm', message: '两次输入的新密码不一致' }
  const salt = randHex(16)   // 修改密码换新盐
  users[idx] = { ...acc, salt, passHash: sha256Hex(salt + newPassword), updatedAt: new Date().toISOString() }
  if (!setItem('users', users)) return { ok: false, message: '保存失败：本机存储不可用' }
  return { ok: true }
}

// FR-12（P0）：注销并清除本机数据 —— 删除账户表条目、会话、本账户自定义菜谱。
// V2.2（FR-14）：一并清除冰箱库存、做菜记录与上次采购。边界：设备级设置（内置菜删除/
// 分类调整、视频链接覆盖）为整机配置，不属于账户数据，保留。
export function deleteAccount(username) {
  const un = String(username || '').trim()
  if (!un) return { ok: false, message: '未登录' }
  const users = loadUsers()
  const rest = users.filter((u) => u.username !== un)
  if (rest.length === users.length) return { ok: false, message: '账户不存在，请重新登录' }
  if (!setItem('users', rest)) return { ok: false, message: '清除失败：本机存储不可用' }
  removeItem('session')
  removeItem(KEYS.customRecipes(un))
  removeItem(KEYS.inventory(un))
  removeItem(KEYS.cookedLog(un))
  removeItem(KEYS.shoppingLast(un))
  return { ok: true }
}
