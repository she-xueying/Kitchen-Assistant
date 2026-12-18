<template>
  <view class="modal-overlay">
    <view class="modal-card checklist-card">
      <view class="modal-title">{{ title || '做完，划掉食材' }}</view>
      <view class="modal-text">{{ hint || '勾选已经用掉的食材：非常备主料默认勾选、常备调料默认不勾。确认后勾选项从冰箱移除，并记入「今天做过」；冰箱里没有的自动忽略。' }}</view>
      <scroll-view scroll-y class="checklist-scroll">
        <view
          class="check-row"
          v-for="(row, i) in rows"
          :key="i"
          :class="{ off: row.state === 'pantry' && !checked[i] }"
          @click="toggle(i)"
        >
          <view class="check-box" :class="{ on: checked[i] }">{{ checked[i] ? '✓' : '' }}</view>
          <view class="check-info">
            <view class="check-name">{{ row.display }}</view>
            <view class="check-sub">
              <text class="check-amount">{{ row.amount }}</text>
              <text v-if="row.state === 'pantry'" class="check-tag pantry">常备</text>
              <text v-else-if="row.inInv" class="check-tag inv">冰箱有</text>
              <text v-else class="check-tag none">冰箱没有</text>
            </view>
          </view>
        </view>
        <view v-if="!rows.length" class="check-empty">该菜谱未记食材清单</view>
      </scroll-view>
      <view class="check-meta">已勾 {{ checkedCount }} / {{ rows.length }} 项</view>
      <view class="modal-actions">
        <view class="btn-modal primary" @click="confirm">确认划掉</view>
        <view class="btn-modal ghost" @click="$emit('skip')">{{ skipText || '跳过' }}</view>
      </view>
    </view>
  </view>
</template>

<script setup>
// CookChecklist — 做完划掉 / 顺手记一笔共用食材勾选单（FR-14 3.4 闭环二、FR-16 5.2）
import { ref, computed, watch } from 'vue'
import { useRecipeStore } from '../store/recipe'
import { useInventoryStore } from '../store/inventory'
import { matchRecipe } from '../utils/match'
import { isPantryItem } from '../data/pantry'

const props = defineProps({
  recipeId: { type: String, required: true },
  title: { type: String, default: '' },
  hint: { type: String, default: '' },
  skipText: { type: String, default: '' },
})
const emit = defineEmits(['confirm', 'skip'])

const store = useRecipeStore()
const inv = useInventoryStore()

const recipe = computed(() => store.findById(props.recipeId))
const m = computed(() => matchRecipe(recipe.value || { ingredients: [] }, inv.items, { pantryAssume: inv.pantryAssume }))
const rows = computed(() =>
  (recipe.value && recipe.value.ingredients ? recipe.value.ingredients : []).map((ing, i) => {
    const r = m.value.rows[i] || { state: 'missing' }
    return {
      display: r.display || ing.name,
      key: (r.item && r.item.name) || r.display || ing.name,   // 命中时用库存实际条目名（同义词安全）
      amount: ing.amount || '',
      state: r.state,
      inInv: r.state === 'have',
    }
  }),
)

const checked = ref([])
watch(rows, (rs) => {
  // 默认勾选规则（PRD FR-14 3.4 闭环二）：非常备主料默认勾选、常备调料默认不勾
  checked.value = rs.map((r) => r.state !== 'pantry' && !!r.display)
}, { immediate: true })

const checkedCount = computed(() => checked.value.filter(Boolean).length)

function toggle(i) { checked.value[i] = !checked.value[i] }

function confirm() {
  const names = rows.value.filter((r, i) => checked.value[i]).map((r) => r.key)
  emit('confirm', names)
}
</script>
