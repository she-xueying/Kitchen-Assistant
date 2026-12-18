<template>
  <view class="tonight-card">
    <view class="tonight-head">
      <view class="tonight-title">
        <text>今晚能做什么</text>
        <text class="tonight-sub">不猜你喜欢，只管你家冰箱</text>
      </view>
      <view class="tonight-link" @click="goFridge">我的冰箱 ›</view>
    </view>

    <!-- 游客：引导登录（库存与账户绑定） -->
    <view v-if="!user.sessionUser" class="tonight-guide">
      <text class="guide-text">登录并往冰箱里记几样现有食材，这里会按「家里有什么」挑出今晚能做的菜。</text>
      <view class="guide-btn" @click="goLogin">去登录</view>
    </view>

    <!-- 已登录无库存：空态引导 -->
    <view v-else-if="!inv.count" class="tonight-guide">
      <text class="guide-text">先在冰箱里记几样现有食材，这里会列出「现在就能做」和「买 1~2 样就能做」的菜。</text>
      <view class="guide-btn" @click="goFridge">去记冰箱</view>
    </view>

    <!-- 有库存：两层置顶 -->
    <template v-else>
      <view v-if="!list.length" class="tonight-guide">
        <text class="guide-text">按当前库存暂无「差 2 样以内」能做的菜。去冰箱补几样主料，或点下方食材补充缺项。</text>
      </view>
      <template v-else>
        <view v-if="layer1.length" class="tonight-layer">
          <view class="layer-label ok">现在就能做 · {{ layer1Count }} 道</view>
          <view class="tonight-chips">
            <view
              v-for="e in layer1"
              :key="e.recipe.id"
              class="t-chip lv1"
              @click="open(e)"
            >
              <text class="t-name">{{ e.recipe.name }}</text>
              <text v-if="e.expiringCount" class="t-flag soon">含临期</text>
              <text v-if="e.unsureCount" class="t-flag unsure">存疑</text>
            </view>
          </view>
        </view>
        <view v-if="layer2.length" class="tonight-layer">
          <view class="layer-label">买 1~2 样就能做 · {{ layer2Count }} 道</view>
          <view class="tonight-chips">
            <view
              v-for="e in layer2"
              :key="e.recipe.id"
              class="t-chip lv2"
              @click="open(e)"
            >
              <text class="t-name">{{ e.recipe.name }}</text>
              <text class="t-miss">差{{ e.missingNames.length }}样：{{ e.missingNames.slice(0, 2).join('、') }}</text>
              <text v-if="e.unsureCount" class="t-flag unsure">存疑</text>
            </view>
          </view>
        </view>
        <view v-if="unsureTotal" class="tonight-unsure">
          <text class="unsure-text">{{ unsureTotal }} 项食材久未确认（存疑命中）</text>
          <text class="unsure-btn" @click="confirmAll">一键都在</text>
          <text class="unsure-btn look" @click="goFridge">去确认</text>
        </view>
      </template>
    </template>
  </view>
</template>

<script setup>
// TonightCard — FR-15 首页「今晚能做什么」卡片区（本地实时匹配，无网络请求）
import { computed } from 'vue'
import { useUserStore } from '../store/user'
import { useRecipeStore } from '../store/recipe'
import { useInventoryStore } from '../store/inventory'
import { classifyAll } from '../utils/match'

const emit = defineEmits(['open'])
const user = useUserStore()
const store = useRecipeStore()
const inv = useInventoryStore()

const list = computed(() => {
  if (!user.sessionUser || !inv.count) return []
  return classifyAll(store.allRecipes, inv.items, { pantryAssume: inv.pantryAssume })
})
const layer1 = computed(() => list.value.filter((e) => e.level === 1).slice(0, 8))
const layer2 = computed(() => list.value.filter((e) => e.level === 2).slice(0, 6))
const layer1Count = computed(() => list.value.filter((e) => e.level === 1).length)
const layer2Count = computed(() => list.value.filter((e) => e.level === 2).length)
const unsureTotal = computed(() => inv.staleCount)

function open(e) { emit('open', e.recipe.id) }
function confirmAll() {
  const names = inv.staleItems.map((i) => i.name)
  if (!names.length) return
  const r = inv.confirmNames(names)
  uni.showToast({ title: `已确认 ${r.confirmed} 项都在`, icon: 'none' })
}
function goFridge() { uni.navigateTo({ url: '/pages/fridge/fridge' }) }
function goLogin() { uni.navigateTo({ url: '/pages/login/login?mode=login' }) }
</script>
