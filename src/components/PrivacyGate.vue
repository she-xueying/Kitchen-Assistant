<template>
  <!-- 首启隐私同意（FR-11）：仅 H5 与安卓壳（其内置 H5）生效；小程序延后（D-12） -->
  <!-- #ifndef MP-WEIXIN -->
  <view v-if="visible" class="pg-overlay">
    <!-- 未选择：同意弹窗（可查看政策全文） -->
    <view v-if="!declined" class="modal-card pg-card">
      <view class="modal-title">欢迎使用厨房助手</view>
      <view class="modal-text pg-text">
        厨房助手是纯离线菜谱工具：不联网、不上传，账户与菜谱数据仅保存在本机；点开「视频教程」会跳转小红书（第三方平台）。继续使用前，请阅读并同意
        <text class="pg-link" @click="goPolicy">《隐私政策》</text>
        。
      </view>
      <view class="modal-actions">
        <view class="btn-modal ghost" @click="onDecline">不同意并退出</view>
        <view class="btn-modal primary" @click="onAccept">同意并继续</view>
      </view>
    </view>
    <!-- 已拒绝：全屏停止视图（不同意即不运行） -->
    <view v-else class="pg-stopped">
      <view class="pg-stopped-card">
        <view class="pg-stopped-title">应用已停止</view>
        <view class="pg-stopped-text">
          你未同意《隐私政策》，厨房助手已停止运行。本应用不收集任何个人信息，数据仅存本机；如需重新使用，请刷新页面（或重新打开应用）重新选择。
        </view>
      </view>
    </view>
  </view>
  <!-- #endif -->
</template>

<script setup>
// #ifndef MP-WEIXIN
import { ref } from 'vue'
import { isAccepted, accept, decline, isDeclined } from '../services/privacy'

const visible = ref(!isAccepted() || isDeclined())
const declined = ref(isDeclined())

function onAccept() {
  accept()
  visible.value = false
}

function onDecline() {
  decline()
  declined.value = true
}

function goPolicy() {
  uni.navigateTo({ url: '/pages/privacy/privacy' })
}
// #endif
</script>

<style>
/* ── 首启同意弹窗（FR-11）── */
.pg-overlay { position: fixed; left: 0; right: 0; top: 0; bottom: 0; z-index: 200; }
.pg-card { padding: 26px 28px 22px; }
.pg-text { font-size: 14px; }
.pg-link { color: var(--primary); font-weight: 700; }
/* 拒绝后的停止视图 */
.pg-stopped {
  position: absolute; left: 0; right: 0; top: 0; bottom: 0;
  background: var(--page-bg);
  display: flex; align-items: center; justify-content: center; padding: 24px;
}
.pg-stopped-card {
  background: var(--card-bg); border: 1px solid var(--line); border-radius: var(--radius);
  padding: 30px 28px; max-width: 380px; text-align: center;
  box-shadow: 0 10px 30px rgba(61, 43, 31, 0.1);
}
.pg-stopped-title { font-size: 19px; font-weight: 800; margin-bottom: 12px; }
.pg-stopped-text { color: var(--text-sub); font-size: 13.5px; line-height: 1.8; text-align: left; }
</style>
