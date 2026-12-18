<template>
  <view class="ing-table">
    <view class="ing-head">
      <text class="c1">食材</text>
      <text class="c2">用量</text>
      <text class="c3">备注</text>
    </view>
    <view
      class="ing-row"
      v-for="(ing, i) in ingredients"
      :key="i"
      :class="rowClass(i)"
      @click="onRow(i)"
    >
      <text class="c1">
        <text v-if="mark(i)" class="ing-mark" :class="markClass(i)">{{ mark(i) }}</text>
        {{ ing.name }}
        <text v-if="tag(i)" class="ing-tag" :class="'tag-' + tagKind(i)">{{ tag(i) }}</text>
      </text>
      <text class="c2">{{ ing.amount }}</text>
      <text class="c3" :class="{ muted: !ing.note }">{{ ing.note || '—' }}</text>
    </view>
  </view>
</template>

<script setup>
// IngredientTable — 食材清单表（V2.2 增库存匹配行态：✓命中 / 缺（红）/ 常备 / 存疑）
// matchRows 传入时按行渲染状态并发出 rowtap（边读边修），不传则保持原行为（编辑页兼容）。
const props = defineProps({
  ingredients: { type: Array, default: () => [] },
  matchRows: { type: Array, default: null },
})
const emit = defineEmits(['rowtap'])

const row = (i) => (props.matchRows ? props.matchRows[i] : null)
const rowClass = (i) => {
  const r = row(i)
  if (!r) return ''
  if (r.state === 'missing') return 'row-miss'
  if (r.state === 'have') return r.unsure ? 'row-unsure' : 'row-have'
  return 'row-pantry'
}
const mark = (i) => {
  const r = row(i)
  if (!r) return ''
  if (r.state === 'have') return '✓'
  if (r.state === 'missing') return '×'
  return ''
}
const markClass = (i) => {
  const r = row(i)
  if (!r) return ''
  return r.state === 'have' ? (r.unsure ? 'mark-unsure' : 'mark-have') : 'mark-miss'
}
const tag = (i) => {
  const r = row(i)
  if (!r) return ''
  if (r.state === 'pantry') return '常备'
  if (r.state === 'have' && r.unsure) return '存疑'
  if (r.state === 'have' && r.daysToExpiry != null && r.daysToExpiry <= 3) return '临期'
  return ''
}
const tagKind = (i) => {
  const r = row(i)
  if (!r) return ''
  if (r.state === 'pantry') return 'pantry'
  if (r.state === 'have' && r.unsure) return 'unsure'
  return 'soon'
}
function onRow(i) {
  if (props.matchRows) emit('rowtap', i)
}
</script>
