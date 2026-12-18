<template>
  <view class="account-area">
    <!-- 游客：登录 / 注册入口 -->
    <view v-if="!user.sessionUser" class="guest-actions">
      <text class="guest-tag">游客</text>
      <view class="link-btn primary" @click="go('login')">登录</view>
      <view class="link-btn" @click="go('register')">注册</view>
    </view>
    <!-- 已登录：账户芯片 + 下拉菜单 -->
    <view v-else class="account-chip" @click="menuOpen = !menuOpen">
      <view class="avatar">{{ user.initial }}</view>
      <text class="account-name">{{ user.sessionUser }}</text>
      <text class="account-caret">{{ menuOpen ? '▴' : '▾' }}</text>
      <view v-if="menuOpen" class="account-menu">
        <view class="menu-item" @click.stop="openAccount">修改密码</view>
        <view class="menu-item" @click.stop="doLogout">退出登录</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '../store/user'

const user = useUserStore()
const menuOpen = ref(false)

function go(mode) {
  uni.navigateTo({ url: `/pages/login/login?mode=${mode}` })
}
function openAccount() {
  menuOpen.value = false
  uni.navigateTo({ url: '/pages/account/account' })
}
function doLogout() {
  menuOpen.value = false
  user.logout()
  uni.reLaunch({ url: '/pages/login/login' })
}
</script>
