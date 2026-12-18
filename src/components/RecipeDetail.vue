<template>
  <view>
    <image class="detail-hero" :src="heroUrl" mode="aspectFill" />

    <view class="detail-head">
      <view class="detail-title">{{ recipe.name }}</view>
      <view class="detail-flavor" v-if="recipe.flavor">{{ recipe.flavor }}</view>
      <view class="tag-row">
        <text class="tag cat-tag">{{ recipe.category }}</text>
        <text class="tag" v-if="recipe.difficulty">{{ recipe.difficulty }}</text>
        <text class="tag" v-if="recipe.cookTime">{{ recipe.cookTime }}</text>
        <text class="tag" v-if="recipe.servings">{{ recipe.servings }}</text>
        <text class="tag" v-if="custom">自定义</text>
      </view>
    </view>

    <!-- FR-15 库存匹配条（登录且有库存才显示） -->
    <view v-if="matchBar" class="match-bar">
      <view class="match-line">
        <text class="match-text">{{ matchBar.text }}</text>
        <text v-if="matchBar.unsure" class="match-flag" @click="confirmUnsure">{{ matchBar.unsure }} 项存疑 · 都在</text>
      </view>
      <view class="match-note">命中食材行可点按：「其实没了」从冰箱移除、「还在」刷新确认，覆盖比即时重算。</view>
    </view>

    <view class="section-title">食材清单</view>
    <IngredientTable :ingredients="recipe.ingredients || []" :match-rows="matchInfo ? matchInfo.rows : null" @rowtap="onIngRow" />

    <!-- FR-10 视频教程：仅小红书链接；有链接才显示，离线核心不受影响 -->
    <view v-if="videoUrl" class="video-box">
      <view class="video-btn" @click="openVideo">
        <text class="video-play">▶</text>
        <text class="video-btn-text">视频教程 · 小红书</text>
        <text class="video-src">{{ isXhsSearch ? '搜索直达' : '笔记链接' }}</text>
      </view>
      <view class="video-note">第三方内容，需联网观看；笔记链接可能被作者删除或需登录，失效时可点下方“更换链接”。</view>
    </view>

    <view class="section-title">烹饪步骤</view>
    <StepList :steps="recipe.steps || []" />

    <!-- FR-16 烹饪模式入口：有步骤即显示（内置与自定义菜均可，游客可用） -->
    <view v-if="(recipe.steps || []).length" class="cook-entry" @click="startCook">
      <view class="cook-entry-btn">开始烹饪 · 大字跟做模式</view>
      <view class="cook-entry-note">单屏一步、防误触退出、屏幕常亮、计时提醒</view>
    </view>

    <view v-if="recipe.tips" class="section-title">小贴士</view>
    <view v-if="recipe.tips" class="tips-box">
      <text class="tips-title">提示：</text>
      <text>{{ recipe.tips }}</text>
    </view>

    <!-- 菜品管理区：登录可用；游客锁定并引导登录 -->
    <view class="section-title">菜品管理</view>
    <view v-if="user.sessionUser" class="manage-box">
      <!-- FR-14 闭环二：做完划掉食材 + 写「今天做过」 -->
      <view class="manage-row">
        <view class="btn-mini" @click="checklistVisible = true">做过，划掉食材</view>
        <view class="manage-label" style="font-weight:400">勾选已用掉的食材，从冰箱移除并记入做菜记录</view>
      </view>
      <view class="manage-row" v-if="custom">
        <view class="btn-mini" @click="editRecipe">编辑菜谱</view>
      </view>
      <view class="manage-row">
        <text class="manage-label">分类</text>
        <picker mode="selector" :range="categories" :value="catIndex" @change="onCatPick">
          <view class="select-box" style="min-width:150px;padding:7px 10px;font-size:14px;">{{ pendingCategory || '选择分类' }}</view>
        </picker>
        <view class="btn-ghost-mini" @click="applyCategory">修改分类</view>
      </view>
      <view class="manage-row">
        <text class="manage-label">视频</text>
        <input
          class="input video-input"
          :class="{ err: videoError }"
          v-model="videoDraft"
          maxlength="500"
          :placeholder="custom || videoTouched ? 'https://www.xiaohongshu.com/... （选填）' : '默认为小红书搜索直达链接'"
          @input="videoError = ''"
        />
        <view class="btn-mini video-save" @click="applyVideoUrl">保存链接</view>
        <view v-if="hasVideoOverride || (custom && videoUrl)" class="btn-ghost-mini" @click="clearVideoUrl">清除</view>
      </view>
      <view v-if="videoError" class="auth-hint err">{{ videoError }}</view>
      <view class="manage-row">
        <view v-if="!deleteArmed" class="btn-danger" @click="deleteArmed = true">删除该菜品</view>
        <view v-else class="btn-danger" @click="confirmDelete">确认删除「{{ recipe.name }}」</view>
        <view v-if="deleteArmed" class="btn-ghost-mini" @click="deleteArmed = false">取消</view>
      </view>
      <view class="manage-row" v-if="store.deletedBuiltinCount > 0">
        <view class="btn-ghost-mini" @click="restoreAll">恢复已删除的内置菜品（{{ store.deletedBuiltinCount }} 道）</view>
      </view>
      <view class="manage-note">分类修改与删除仅对本机生效，保存在本机存储中，刷新或重开软件后仍然保持；内置菜品删除后可点上方按钮找回，自定义菜品删除后无法恢复。</view>
    </view>
    <view v-else class="manage-box" @click="guideVisible = true">
      <view class="manage-lock">登录后可修改分类、删除菜品与找回已删除的内置菜品。点此去登录。</view>
    </view>

    <GuideModal :visible="guideVisible" @close="guideVisible = false" @login="goLogin('login')" @register="goLogin('register')" />

    <!-- FR-14 闭环二：做完划掉（食材勾选单） -->
    <CookChecklist
      v-if="checklistVisible"
      :recipe-id="id"
      title="做过，划掉食材"
      skip-text="取消"
      @confirm="onCooked"
      @skip="checklistVisible = false"
    />
  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useUserStore } from '../store/user'
import { useRecipeStore } from '../store/recipe'
import { imageUrl } from '../config'
import { CATEGORIES } from '../data/recipes'
import { validVideoUrl } from '../utils/validator'
import { matchRecipe, coverText } from '../utils/match'
import { useInventoryStore } from '../store/inventory'
import IngredientTable from './IngredientTable.vue'
import StepList from './StepList.vue'
import GuideModal from './GuideModal.vue'
import CookChecklist from './CookChecklist.vue'

const props = defineProps({
  id: { type: String, required: true },
})
const emit = defineEmits(['removed'])

const user = useUserStore()
const store = useRecipeStore()
const inv = useInventoryStore()
const checklistVisible = ref(false)

const recipe = computed(() => store.findById(props.id))
const custom = computed(() => store.isCustom(props.id))
const heroUrl = computed(() => imageUrl(recipe.value ? recipe.value.dishImage : ''))
const categories = CATEGORIES
const catIndex = computed(() => Math.max(0, CATEGORIES.indexOf(recipe.value ? recipe.value.category : '')))
const pendingCategory = ref('')
const deleteArmed = ref(false)
const guideVisible = ref(false)
const videoDraft = ref('')
const videoError = ref('')
const videoTouched = ref(false)

const videoUrl = computed(() => (recipe.value ? recipe.value.videoUrl : '') || '')
const isXhsSearch = computed(() => /search_result\?keyword=/i.test(videoUrl.value))
const hasVideoOverride = computed(() => !custom.value && videoUrl.value && !isXhsSearch.value)

// ── FR-15 详情页库存匹配（登录且有库存才显示；实时计算不落盘） ──
const matchInfo = computed(() => {
  if (!user.sessionUser || !inv.count || !recipe.value) return null
  return matchRecipe(recipe.value, inv.items, { pantryAssume: inv.pantryAssume })
})
const matchBar = computed(() => {
  if (!matchInfo.value) return null
  return {
    text: coverText(matchInfo.value),
    unsure: matchInfo.value.unsureCount,
  }
})

// 边读边修（FR-14 3.4 闭环四）：命中行点按「还在 / 其实没了」（按库存实际条目名操作，同义词安全）
function onIngRow(i) {
  const r = matchInfo.value && matchInfo.value.rows[i]
  if (!r) return
  if (r.state === 'pantry') { uni.showToast({ title: '常备调料默认视为已备有', icon: 'none' }); return }
  if (r.state === 'missing') { uni.showToast({ title: `冰箱里没有「${r.display}」`, icon: 'none' }); return }
  const key = (r.item && r.item.name) || r.name
  uni.showActionSheet({
    itemList: [`「${r.display}」还在，刷新确认`, `「${r.display}」其实没了（从冰箱移除）`],
    success: (res) => {
      if (res.tapIndex === 0) {
        inv.confirmNames([key])
        uni.showToast({ title: '已刷新确认时间', icon: 'none' })
      } else if (res.tapIndex === 1) {
        inv.removeNames([key])
        uni.showToast({ title: `已从冰箱移除「${key}」`, icon: 'none' })
      }
    },
  })
}
function confirmUnsure() {
  const names = inv.staleItems.map((x) => x.name)
  if (!names.length) return
  inv.confirmNames(names)
  uni.showToast({ title: `已确认 ${names.length} 项都在`, icon: 'none' })
}

// ── FR-16 烹饪模式入口 ──
function startCook() {
  uni.navigateTo({ url: `/pages/cook/cook?id=${encodeURIComponent(props.id)}` })
}

// ── FR-14 闭环二：做完划掉 ──
function onCooked(names) {
  const r = inv.removeNames(names)
  inv.logCooked(recipe.value ? recipe.value.name : '')
  checklistVisible.value = false
  uni.showToast({ title: `已划掉 ${r.removed} 样食材，并记入「今天做过」`, icon: 'none' })
}

watch(() => props.id, () => {
  pendingCategory.value = ''
  deleteArmed.value = false
  videoDraft.value = ''
  videoError.value = ''
  videoTouched.value = false
})
watch(videoUrl, (v) => {
  if (!videoTouched.value) videoDraft.value = v && !isXhsSearchDefault(v) ? v : ''
}, { immediate: true })

function isXhsSearchDefault(v) {
  return /\/search_result\?keyword=[\u4e00-\u9fa5A-Za-z0-9%+-]*$/i.test(String(v || '')) && String(v).includes(encodeURIComponent(recipe.value ? recipe.value.name : ''))
}

function onCatPick(e) {
  pendingCategory.value = CATEGORIES[Number(e.detail.value)]
}
function applyCategory() {
  if (!recipe.value) return
  const target = pendingCategory.value || recipe.value.category
  store.setCategory(props.id, target)
  pendingCategory.value = ''
  uni.showToast({ title: `已移入「${target}」`, icon: 'none' })
}
function confirmDelete() {
  store.removeRecipe(props.id)
  deleteArmed.value = false
  uni.showToast({ title: '已删除', icon: 'none' })
  emit('removed')
}
function restoreAll() {
  store.restoreDeleted()
  uni.showToast({ title: '已恢复全部内置菜品', icon: 'none' })
}
function editRecipe() {
  uni.navigateTo({ url: `/pages/edit/edit?id=${encodeURIComponent(props.id)}` })
}
function goLogin(mode) {
  guideVisible.value = false
  uni.navigateTo({ url: `/pages/login/login?mode=${mode}` })
}

// ── FR-10 视频教程：三端跳转 ──
function openVideo() {
  const url = videoUrl.value
  if (!url) return
  // #ifdef MP-WEIXIN
  // 小程序无法直接跳转第三方域名（web-view 业务域名限制）：复制链接引导外部打开
  uni.setClipboardData({
    data: url,
    success: () => uni.showModal({
      title: '链接已复制',
      content: '小程序内无法直接打开小红书，请粘贴到浏览器访问观看。',
      showCancel: false,
    }),
    fail: () => uni.showToast({ title: '复制失败，请重试', icon: 'none' }),
  })
  return
  // #endif
  // #ifdef H5
  // 浏览器（桌面/网页版/安卓壳 WebView）：新标签打开；
  // 安卓壳内会由 WebViewClient 拦截转为系统处理（优先拉起小红书 App，未安装回落浏览器）
  try {
    const w = window.open(url, '_blank')
    if (!w) uni.showToast({ title: '新窗口被拦截，请允许弹窗', icon: 'none' })
  } catch (e) {
    uni.showToast({ title: '打开失败，请重试', icon: 'none' })
  }
  // #endif
}

function applyVideoUrl() {
  const v = String(videoDraft.value || '').trim()
  const err = validVideoUrl(v)
  videoError.value = err
  if (err) return
  videoTouched.value = true
  store.setVideoUrl(props.id, v || undefined)
  uni.showToast({ title: v ? '视频链接已保存' : '已还原默认链接', icon: 'none' })
}

function clearVideoUrl() {
  videoDraft.value = ''
  videoError.value = ''
  videoTouched.value = true
  store.setVideoUrl(props.id, undefined)
  uni.showToast({ title: '已清除链接（内置菜恢复默认）', icon: 'none' })
}
</script>
