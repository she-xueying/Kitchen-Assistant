<template>
  <view>
    <view class="step-item" v-for="(step, i) in steps" :key="i">
      <view class="step-no">{{ i + 1 }}</view>
      <image v-if="step.image" class="step-img" :src="stepUrl(step)" mode="aspectFill" lazy-load />
      <view class="step-text">{{ step.text }}</view>
    </view>
  </view>
</template>

<script setup>
import { imageUrl } from '../config'

defineProps({
  steps: { type: Array, default: () => [] },
})

const stepUrl = (step) => imageUrl(step.image)
</script>
