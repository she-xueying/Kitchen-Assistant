<template>
  <view>
    <view class="cat-bar">
      <view
        v-for="c in cats"
        :key="c"
        class="cat-btn"
        :class="{ active: activeCategory === c }"
        @click="$emit('update:activeCategory', c)"
      >{{ c }}</view>
    </view>

    <scroll-view scroll-y class="recipe-list">
      <template v-if="activeCategory === '全部'">
        <view class="cat-group" v-for="g in store.groups" :key="g.category">
          <view class="cat-group-title">
            <text>{{ g.category }}</text>
            <text class="cnt">{{ g.items.length }} 道</text>
          </view>
          <RecipeCard
            v-for="r in g.items"
            :key="r.id"
            :recipe="r"
            :selected="r.id === selectedId"
            :is-custom="store.isCustom(r.id)"
            @select="$emit('select', $event)"
          />
        </view>
      </template>
      <template v-else>
        <RecipeCard
          v-for="r in store.byCategory(activeCategory)"
          :key="r.id"
          :recipe="r"
          :selected="r.id === selectedId"
          :is-custom="store.isCustom(r.id)"
          @select="$emit('select', $event)"
        />
        <view v-if="!store.byCategory(activeCategory).length" class="cat-empty">该分类暂无菜谱</view>
      </template>
    </scroll-view>

    <view class="add-btn" @click="onAdd">+ 添加菜品</view>
  </view>
</template>

<script setup>
import { useUserStore } from '../store/user'
import { useRecipeStore } from '../store/recipe'
import { CATEGORIES } from '../data/recipes'
import RecipeCard from './RecipeCard.vue'

defineProps({
  activeCategory: { type: String, default: '全部' },
  selectedId: { type: String, default: '' },
})
const emit = defineEmits(['update:activeCategory', 'select', 'add', 'guide'])

const user = useUserStore()
const store = useRecipeStore()
const cats = ['全部', ...CATEGORIES]

function onAdd() {
  if (!user.sessionUser) {
    emit('guide')
    return
  }
  emit('add')
}
</script>
