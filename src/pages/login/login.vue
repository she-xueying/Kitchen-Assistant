<template>
  <view class="auth-view">
    <PrivacyGate />
    <view class="auth-card">
      <view class="auth-logo">
        <image class="auth-flame" src="/static/images/logo-flame.png" mode="aspectFit" />
      </view>
      <view class="auth-name">厨房助手</view>
      <view class="auth-tag">{{ mode === 'login' ? '本地离线账户 · 数据仅存本机' : '创建你的本地账户' }}</view>

      <view class="auth-error" v-if="topError">{{ topError }}</view>

      <view class="auth-field">
        <view class="auth-label">用户名</view>
        <input
          class="auth-input"
          :class="{ err: errors.username }"
          v-model="username"
          maxlength="20"
          placeholder="2-20 个字符"
          @input="onInput"
        />
        <view class="auth-hint" :class="{ err: errors.username }">{{ errors.username || RULE_USERNAME }}</view>
      </view>

      <view class="auth-field">
        <view class="auth-label">密码</view>
        <view class="auth-input-wrap">
          <input
            class="auth-input"
            :class="{ err: errors.password }"
            v-model="password"
            maxlength="20"
            :password="!showPass"
            placeholder="6-20 位，含字母和数字"
            @input="onInput"
          />
          <view class="auth-eye" @click="showPass = !showPass">{{ showPass ? '隐藏' : '显示' }}</view>
        </view>
        <view class="auth-hint" :class="{ err: errors.password }">{{ errors.password || RULE_PASSWORD }}</view>
      </view>

      <view class="auth-field" v-if="mode === 'register'">
        <view class="auth-label">确认密码</view>
        <input
          class="auth-input"
          :class="{ err: errors.confirm }"
          v-model="confirmPw"
          maxlength="20"
          :password="!showPass"
          placeholder="再次输入密码"
          @input="onInput"
        />
        <view class="auth-hint" :class="{ err: errors.confirm }">{{ errors.confirm || RULE_CONFIRM }}</view>
      </view>

      <view class="btn-auth" @click="submit">{{ mode === 'login' ? '登 录' : '注 册' }}</view>

      <view class="auth-switch" v-if="mode === 'login'">
        还没有账户？<text class="auth-link" @click="switchMode('register')">去注册</text>
      </view>
      <view class="auth-switch" v-else>
        已有账户？<text class="auth-link" @click="switchMode('login')">返回登录</text>
      </view>

      <view class="guest-entry">
        <text class="guest-link" @click="guest">游客浏览</text>
      </view>
    </view>

    <view class="auth-notice">账户与个人菜谱仅保存在本机浏览器存储中，不联网、不上传；换设备或清除浏览器数据后账户与个人菜谱不迁移、无法找回，请自行留底。点开“视频教程”将跳转小红书（第三方平台），观看行为发生在站外，与本应用无关。首次使用请先阅读并同意<text class="pp-link-login" @click="goPrivacy">《隐私政策》</text>。</view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../store/user'
import { RULE_USERNAME, RULE_PASSWORD, RULE_CONFIRM, validUsername, validPassword } from '../../utils/validator'
import PrivacyGate from '../../components/PrivacyGate.vue'

const user = useUserStore()

const mode = ref('login')
const username = ref('')
const password = ref('')
const confirmPw = ref('')
const showPass = ref(false)
const errors = reactive({ username: '', password: '', confirm: '' })
const topError = ref('')
const attempted = ref(false)

onLoad((q) => {
  if (q && q.mode === 'register') mode.value = 'register'
})

// 已登录用户回到本页（如返回键）时直接进入主界面
onShow(() => {
  if (user.sessionUser) {
    uni.reLaunch({ url: '/pages/index/index' })
  }
})

function validate() {
  errors.username = validUsername(username.value)
  errors.password = validPassword(password.value)
  errors.confirm = mode.value === 'register'
    ? (confirmPw.value === password.value ? '' : (confirmPw.value ? '两次输入的密码不一致' : '请再次输入密码'))
    : ''
  return !errors.username && !errors.password && !errors.confirm
}

function onInput() {
  if (attempted.value) validate()
}

function switchMode(m) {
  mode.value = m
  topError.value = ''
  errors.username = ''
  errors.password = ''
  errors.confirm = ''
  attempted.value = false
}

function submit() {
  attempted.value = true
  if (!validate()) return
  const payload = { username: username.value, password: password.value, confirm: confirmPw.value }
  const r = mode.value === 'login' ? user.login(payload) : user.register(payload)
  if (r.ok) {
    uni.reLaunch({ url: '/pages/index/index' })
    return
  }
  if (mode.value === 'login') {
    // 分类提示：用户名不存在 / 密码错误；保留已输入用户名
    topError.value = r.message
    password.value = ''
  } else if (r.field === 'username') {
    errors.username = r.message
  } else {
    topError.value = r.message
  }
}

function guest() {
  user.guestEnter()
  uni.reLaunch({ url: '/pages/index/index' })
}

function goPrivacy() {
  uni.navigateTo({ url: '/pages/privacy/privacy' })
}
</script>
