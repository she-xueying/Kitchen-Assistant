<template>
  <view class="recipe-card" :class="{ selected: selected }" @click="$emit('select', recipe.id)">
    <image class="recipe-thumb" :src="thumbUrl" mode="aspectFill" lazy-load />
    <view class="recipe-card-info">
      <view class="recipe-card-name">
        <text>{{ recipe.name }}</text>
        <text v-if="isCustom" class="badge-custom">自定义</text>
      </view>
      <view class="recipe-card-meta">
        <text>{{ recipe.difficulty || '—' }}</text>
        <text>{{ recipe.cookTime || '—' }}</text>
        <text v-if="recipe.servings">{{ recipe.servings }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { imageUrl } from '../config'

const props = defineProps({
  recipe: { type: Object, required: true },
  selected: { type: Boolean, default: false },
  isCustom: { type: Boolean, default: false },
})
defineEmits(['select'])

const thumbUrl = computed(() => imageUrl(props.recipe.dishImage))
</script>
