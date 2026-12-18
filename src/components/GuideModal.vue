<template>
  <view v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <view class="modal-card">
      <view class="modal-title">登录后使用此功能</view>
      <view class="modal-text">当前为游客浏览模式。登录后即可添加自己的菜谱、修改分类与删除菜品；注册免费，账户仅保存在本机，不联网、不上传。</view>
      <view class="modal-actions">
        <view class="btn-modal primary" @click="$emit('login')">去登录</view>
        <view class="btn-modal ghost" @click="$emit('register')">去注册</view>
        <view class="btn-modal ghost" @click="$emit('close')">继续浏览</view>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: false },
})
defineEmits(['close', 'login', 'register'])
</script>
