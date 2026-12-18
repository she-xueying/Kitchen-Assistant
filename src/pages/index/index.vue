<template>
  <!-- 分栏版（浏览器窗口）：V1.5 经典左右分栏，左菜品导航，右当前菜品，详情常驻右栏 -->
  <PrivacyGate />
  <view v-if="wide" class="app-shell dual">
    <view class="left-panel">
      <view class="brand">
        <view class="brand-title">
          <image class="brand-flame" src="/static/images/logo-flame.png" mode="aspectFit" />
          <text>厨房助手</text>
        </view>
        <view class="brand-sub">家常菜谱 · 备料跟做 · 离线版</view>
      </view>
      <TonightCard @open="onTonightOpen" />
      <ListPanel
        v-model:active-category="activeCategory"
        :selected-id="selectedId"
        @select="selectRecipe"
        @add="goAdd"
        @guide="guideVisible = true"
      />
    </view>
    <view class="right-col">
      <view class="topbar">
        <AccountChip />
      </view>
      <scroll-view scroll-y class="detail-panel">
        <RecipeDetail v-if="current" :id="current.id" @removed="onRemoved" />
      </scroll-view>
    </view>
    <GuideModal
      :visible="guideVisible"
      @close="guideVisible = false"
      @login="goLogin('login')"
      @register="goLogin('register')"
    />
  </view>

  <!-- 手机版（安卓 WebView / 小程序）：单列列表，详情走独立页 -->
  <view v-else class="app-shell solo">
    <view class="left-panel">
      <view class="m-header">
        <view class="brand-mini">
          <image class="brand-flame" src="/static/images/logo-flame.png" mode="aspectFit" />
          <text>厨房助手</text>
        </view>
        <AccountChip />
      </view>
      <TonightCard @open="onTonightOpen" />
      <ListPanel
        v-model:active-category="activeCategory"
        :selected-id="selectedId"
        @select="openDetail"
        @add="goAdd"
        @guide="guideVisible = true"
      />
    </view>
    <GuideModal
      :visible="guideVisible"
      @close="guideVisible = false"
      @login="goLogin('login')"
      @register="goLogin('register')"
    />
  </view>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../store/user'
import { useRecipeStore } from '../../store/recipe'
import { useInventoryStore } from '../../store/inventory'
import ListPanel from '../../components/ListPanel.vue'
import RecipeDetail from '../../components/RecipeDetail.vue'
import AccountChip from '../../components/AccountChip.vue'
import GuideModal from '../../components/GuideModal.vue'
import PrivacyGate from '../../components/PrivacyGate.vue'
import TonightCard from '../../components/TonightCard.vue'

const user = useUserStore()
const store = useRecipeStore()
const inv = useInventoryStore()

const wide = ref(false)
// #ifdef H5
// BUG 修复：网页版（桌面窗口 / 窄窗口 / 预览 iframe）一律左右分栏——
// 左侧菜品导航、右侧显示当前选择的菜品，默认选中第一道；
// 安卓 WebView（APK 壳）仍走手机单列布局，避免手机上分栏拥挤。
const isAndroidWebview = () => {
  const ua = navigator.userAgent
  return /Android/i.test(ua) && (/;\s*wv\)/i.test(ua) || /KitchenV2Android/.test(ua))
}
const updateWide = () => { wide.value = !isAndroidWebview() }
updateWide()
window.addEventListener('resize', updateWide)
onUnmounted(() => window.removeEventListener('resize', updateWide))
// #endif

const activeCategory = ref('全部')
const selectedId = ref('')
const guideVisible = ref(false)

const current = computed(() => store.findById(selectedId.value))

onShow(() => {
  if (!user.ready) user.restore()
  if (!user.sessionUser && !user.guestActive) {
    uni.reLaunch({ url: '/pages/login/login' })
    return
  }
  store.loadFor(user.sessionUser)
  inv.loadFor(user.sessionUser)
  if (!store.findById(selectedId.value)) {
    const first = store.allRecipes[0]
    selectedId.value = first ? first.id : ''
  }
})

// 分类切换后，桌面端详情跟随该分类第一道菜（PRD AC-15）
watch(activeCategory, () => {
  if (!wide.value) return
  const list = store.byCategory(activeCategory.value)
  if (list.length && !list.some((r) => r.id === selectedId.value)) {
    selectedId.value = list[0].id
  }
})

function selectRecipe(id) {
  selectedId.value = id
}
function openDetail(id) {
  uni.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(id)}` })
}
// 今晚卡片点菜：桌面分栏直接选中右栏，手机版进详情页
function onTonightOpen(id) {
  if (wide.value) selectedId.value = id
  else openDetail(id)
}
function goAdd() {
  uni.navigateTo({ url: '/pages/edit/edit' })
}
function goLogin(mode) {
  guideVisible.value = false
  uni.navigateTo({ url: `/pages/login/login?mode=${mode}` })
}
function onRemoved() {
  const first = store.allRecipes[0]
  selectedId.value = first ? first.id : ''
}
</script>
