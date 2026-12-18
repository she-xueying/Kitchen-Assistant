// store/user.js — 当前登录账户状态（Pinia）
import { defineStore } from 'pinia'
import { getItem, removeItem } from '../utils/storage'
import * as auth from '../services/auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    sessionUser: null,     // 当前用户名；null = 未登录
    ready: false,          // 登录态是否已从本机恢复
    guestActive: false,    // 游客浏览模式（仅本次运行有效，不持久化）
  }),
  getters: {
    isGuest: (s) => !s.sessionUser,
    initial: (s) => (s.sessionUser ? Array.from(s.sessionUser)[0] : '客'),
  },
  actions: {
    /** 应用启动时恢复登录态：账户仍存在才生效，否则清理残留会话 */
    restore() {
      const sess = getItem('session', null)
      if (sess && typeof sess.username === 'string') {
        const users = getItem('users', [])
        if (Array.isArray(users) && users.some((u) => u && u.username === sess.username)) {
          this.sessionUser = sess.username
        } else {
          removeItem('session')
        }
      }
      this.ready = true
    },
    login(payload) {
      const r = auth.login(payload)
      if (r.ok) {
        this.sessionUser = r.username
        auth.saveSession(r.username)
        this.guestActive = false
      }
      return r
    },
    register(payload) {
      const r = auth.register(payload)
      if (r.ok) {
        this.sessionUser = r.username
        auth.saveSession(r.username)
        this.guestActive = false
      }
      return r
    },
    guestEnter() {
      this.guestActive = true
    },
    logout() {
      auth.clearSession()
      this.sessionUser = null
      this.guestActive = false
    },
    // FR-12（P0）：注销并清除本机数据（账户、会话、本账户菜谱）
    deleteAccount() {
      const r = auth.deleteAccount(this.sessionUser)
      if (r.ok) {
        this.sessionUser = null
        this.guestActive = false
      }
      return r
    },
    changePassword(payload) {
      return auth.changePassword({ ...payload, username: this.sessionUser })
    },
  },
})
