<template>
  <view class="cook-page" :class="{ done: doneVisible }">
    <!-- 自绘顶栏：长按退出 + 菜名 + 进度 -->
    <view class="cook-top">
      <view
        class="cook-exit"
        @touchstart="exitHoldStart"
        @touchend="exitHoldEnd"
        @touchcancel="exitHoldEnd"
        @mousedown="exitHoldStart"
        @mouseup="exitHoldEnd"
        @mouseleave="exitHoldEnd"
        @click="exitHint"
      >{{ exitLabel }}</view>
      <view class="cook-dish">{{ recipe ? recipe.name : '' }}</view>
      <view class="cook-progress">{{ doneVisible ? '完成' : `${idx + 1} / ${steps.length}` }}</view>
    </view>

    <!-- 单步大字屏 -->
    <scroll-view scroll-y class="cook-body">
      <template v-if="!doneVisible">
        <view class="cook-stepno">第 {{ idx + 1 }} 步</view>
        <image v-if="cur && cur.image" class="cook-img" :src="stepUrl(cur)" mode="aspectFit" />
        <view class="cook-text">{{ cur ? cur.text : '' }}</view>

        <!-- 计时器 -->
        <view class="cook-timer">
          <view class="timer-label">计时器{{ timerRun || timerLeft ? '' : '（炖煮 / 油炸常用）' }}</view>
          <view class="timer-presets">
            <view class="timer-btn" @click="startTimer(60)">1 分</view>
            <view class="timer-btn" @click="startTimer(180)">3 分</view>
            <view class="timer-btn" @click="startTimer(300)">5 分</view>
            <view class="timer-btn" @click="startTimer(600)">10 分</view>
            <view v-if="timerRun" class="timer-btn stop" @click="stopTimer">停</view>
          </view>
          <view v-if="timerLeft" class="timer-display" :class="{ alerting: timerLeft <= 10 }">
            {{ timerText }}
          </view>
        </view>
      </template>

      <!-- 完成页 -->
      <view v-else class="cook-done">
        <view class="done-check">✓</view>
        <view class="done-name">{{ recipe ? recipe.name : '' }} 做好了</view>
        <view class="done-time">预计用时 {{ recipe && recipe.cookTime ? recipe.cookTime : '—' }}</view>
        <view v-if="canNote" class="done-btns">
          <view class="done-btn primary" @click="noteVisible = true">顺手记一笔</view>
          <view class="done-hint">划掉用掉的食材，并记入「今天做过」</view>
        </view>
        <view class="done-btns">
          <view class="done-btn" @click="restart">再来一遍</view>
          <view class="done-btn exit" @click="exitCook">退出</view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部大按钮：上一步 / 下一步 -->
    <view v-if="!doneVisible" class="cook-bottom">
      <view class="cook-nav prev" :class="{ dim: idx === 0 }" @click="prev">{{ idx === 0 ? '从头开始' : '上一步' }}</view>
      <view class="cook-nav next" @click="next">{{ idx === steps.length - 1 ? '完成 ✓' : '下一步' }}</view>
    </view>

    <!-- 顺手记一笔（FR-16 5.2：默认勾选规则与做完划掉一致；跳过零写入） -->
    <CookChecklist
      v-if="noteVisible"
      :recipe-id="id"
      title="顺手记一笔"
      hint="勾选已经用掉的食材：非常备主料默认勾选、常备调料默认不勾。确认后勾选项从冰箱移除并记入「今天做过」；跳过则不写任何数据。"
      skip-text="跳过"
      @confirm="onNote"
      @skip="noteVisible = false"
    />
  </view>
</template>

<script setup>
// cook.vue — FR-16 烹饪模式全屏页：单步大字、防误触长按退出、屏幕常亮、计时器、完成页顺手记一笔
import { ref, computed, onUnmounted } from 'vue'
import { onLoad, onShow, onHide } from '@dcloudio/uni-app'
import { useUserStore } from '../../store/user'
import { useRecipeStore } from '../../store/recipe'
import { useInventoryStore } from '../../store/inventory'
import { imageUrl } from '../../config'
import { matchRecipe } from '../../utils/match'
import CookChecklist from '../../components/CookChecklist.vue'

const user = useUserStore()
const store = useRecipeStore()
const inv = useInventoryStore()

const id = ref('')
const idx = ref(0)
const doneVisible = ref(false)
const noteVisible = ref(false)
const exitLabel = ref('长按退出')

const recipe = computed(() => store.findById(id.value))
const steps = computed(() => (recipe.value && recipe.value.steps) || [])
const cur = computed(() => steps.value[idx.value] || null)
const stepUrl = (s) => imageUrl(s.image)

onLoad((q) => { id.value = decodeURIComponent((q && q.id) || '') })

onShow(() => {
  if (!user.ready) user.restore()
  const logged = !!user.sessionUser
  store.loadFor(user.sessionUser)
  inv.loadFor(user.sessionUser)
  if (!steps.value.length) {
    uni.showToast({ title: '该菜谱没有步骤，无法进入烹饪模式', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 700)
    return
  }
  keepScreenOn()
})

onHide(() => { releaseScreenOn() })
onUnmounted(() => { releaseScreenOn(); stopTimer() })

// ── 屏幕常亮（H5 WakeLock / App·MP uni API；失败降级提示，不阻断） ──
let wakeLock = null
async function keepScreenOn() {
  // #ifdef H5
  try {
    if (navigator.wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen')
      wakeLock.addEventListener('release', () => { wakeLock = null })
      return
    }
  } catch (e) { wakeLock = null }
  uni.showToast({ title: '已进入烹饪模式；若屏幕自动熄灭，请在系统设置中保持常亮', icon: 'none', duration: 2000 })
  // #endif
  // #ifndef H5
  try { uni.setKeepScreenOn({ keepScreenOn: true }) } catch (e) { /* 降级：不影响流程 */ }
  // #endif
}
function releaseScreenOn() {
  // #ifdef H5
  try { if (wakeLock) { wakeLock.release(); wakeLock = null } } catch (e) { /* 忽略 */ }
  // #endif
  // #ifndef H5
  try { uni.setKeepScreenOn({ keepScreenOn: false }) } catch (e) { /* 忽略 */ }
  // #endif
}

// ── 步骤导航 ──
function prev() { if (idx.value > 0) idx.value-- }
function next() {
  if (idx.value < steps.value.length - 1) { idx.value++; return }
  stopTimer()
  doneVisible.value = true
}
function restart() {
  idx.value = 0
  doneVisible.value = false
  noteVisible.value = false
}

// ── 长按 600ms 退出（防误触） ──
let holdTimer = null
function exitHoldStart() {
  clearTimeout(holdTimer)
  exitLabel.value = '松开前保持…'
  holdTimer = setTimeout(() => {
    exitLabel.value = '长按退出'
    exitCook()
  }, 600)
}
function exitHoldEnd() {
  clearTimeout(holdTimer)
  exitLabel.value = '长按退出'
}
function exitHint() {
  if (doneVisible.value) return
  uni.showToast({ title: '长按 0.6 秒退出，防手忙误触', icon: 'none' })
}
function exitCook() {
  stopTimer()
  releaseScreenOn()
  const pages = getCurrentPages()
  if (pages.length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/index/index' })
}

// ── 计时器 ──
const timerRun = ref(false)
const timerLeft = ref(0)
let tickId = null
const timerText = computed(() => {
  const m = Math.floor(timerLeft.value / 60)
  const s = timerLeft.value % 60
  return `${m}:${s < 10 ? '0' + s : s}`
})
function startTimer(sec) {
  stopTimer()
  timerLeft.value = sec
  timerRun.value = true
  tickId = setInterval(() => {
    timerLeft.value--
    if (timerLeft.value <= 0) {
      stopTimer()
      timeUp()
    }
  }, 1000)
}
function stopTimer() {
  if (tickId) clearInterval(tickId)
  tickId = null
  timerRun.value = false
  timerLeft.value = 0
}
function timeUp() {
  uni.showToast({ title: '计时到了！', icon: 'none', duration: 2500 })
  // #ifdef H5
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 880
    gain.gain.value = 0.15
    osc.connect(gain); gain.connect(ctx.destination)
    osc.start()
    setTimeout(() => { try { osc.stop(); ctx.close() } catch (e) {} }, 500)
  } catch (e) { /* 无声环境降级为 toast */ }
  // #endif
  // #ifndef H5
  try { uni.vibrateShort() } catch (e) { /* 无振动能力时忽略 */ }
  // #endif
}

// ── 顺手记一笔 ──
const matchInfo = computed(() => {
  if (!recipe.value) return null
  return matchRecipe(recipe.value, inv.items, { pantryAssume: inv.pantryAssume })
})
/** 登录且该菜食材与库存有交集时显示（游客 / 无交集不显示） */
const canNote = computed(() => {
  if (!user.sessionUser || !inv.count || !matchInfo.value) return false
  return matchInfo.value.rows.some((r) => r.state === 'have')
})
function onNote(names) {
  const r = inv.removeNames(names)
  inv.logCooked(recipe.value ? recipe.value.name : '')
  noteVisible.value = false
  uni.showToast({ title: `已划掉 ${r.removed} 样食材，并记入「今天做过」`, icon: 'none' })
}
</script>
