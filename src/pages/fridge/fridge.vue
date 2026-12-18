<template>
  <view class="fridge-page">
    <!-- 游客只读引导（库存与账户绑定） -->
    <view v-if="!user.sessionUser" class="guest-panel">
      <view class="guest-icon">🧊</view>
      <view class="guest-title">我的冰箱</view>
      <view class="guest-text">冰箱库存与登录账户绑定，仅保存在本机、不上传。登录后即可记录家里有什么、快过期先吃什么。</view>
      <view class="guest-btn" @click="goLogin">去登录</view>
    </view>

    <template v-else>
      <view class="fridge-head">
        <view class="fridge-title-row">
          <view class="fridge-title">我的冰箱</view>
          <view class="fridge-sub">模糊清单 · 只记有什么，不记多少</view>
        </view>
        <view class="fridge-stats">
          <text class="stat">共 {{ inv.count }} / {{ cap }} 项</text>
          <text v-if="soonCount" class="stat soon">临期 {{ soonCount }}</text>
          <text v-if="inv.staleCount" class="stat unsure">待确认 {{ inv.staleCount }}</text>
        </view>
        <view class="fridge-actions">
          <view class="btn-primary btn-small" @click="openCapture">记一笔（快录）</view>
          <view class="btn-ghost btn-small" @click="goTonight">今晚能做什么</view>
        </view>
      </view>

      <view class="pantry-switch" @click="togglePantryAssume">
        <view class="switch-dot" :class="{ on: inv.pantryAssume }" />
        <text class="switch-text">匹配时默认常备调料（盐 / 食用油 / 葱姜蒜等）已备有</text>
      </view>

      <view class="filter-bar">
        <view
          v-for="f in filters"
          :key="f.key"
          class="cat-btn"
          :class="{ active: filter === f.key }"
          @click="filter = f.key"
        >{{ f.label }}</view>
      </view>

      <view class="inv-list">
        <view
          v-for="it in filtered"
          :key="it.name"
          class="inv-item"
          :class="{ stale: staleOf(it) }"
        >
          <view class="inv-main">
            <view class="inv-name">{{ it.name }}</view>
            <view class="inv-expiry" :class="expiryClass(it)">{{ expiryText(it) }}</view>
          </view>
          <view class="inv-ops">
            <template v-if="staleOf(it)">
              <view class="op-btn ok" @click="confirmOne(it)">都在</view>
              <view class="op-btn no" @click="removeOne(it)">没了</view>
            </template>
            <template v-else>
              <view class="op-btn" @click="askExpiry(it)">保质期</view>
              <view class="op-btn no" @click="removeOne(it)">移除</view>
            </template>
          </view>
        </view>
        <view v-if="!filtered.length" class="inv-empty">
          <text>{{ inv.count ? '该筛选下暂无条目' : '冰箱还是空的：点上方「记一笔」，点选几样家里有的食材。' }}</text>
        </view>
      </view>

      <view v-if="recentCooked.length" class="recent-box">
        <view class="section-title">最近做过</view>
        <view class="recent-chips">
          <view v-for="(c, i) in recentCooked" :key="i" class="recent-chip">
            <text class="recent-name">{{ c.name }}</text>
            <text class="recent-date">{{ c.date }}</text>
          </view>
        </view>
      </view>

      <view class="fridge-note">说明：库存是「模糊事实清单」——做完菜可在菜谱页或烹饪模式里一键划掉食材；不记账也不怕，易腐食材约 5 天未确认会转灰提示「待确认」，点「都在 / 没了」即可校准。数据仅存本机，随账户导出备份。</view>

      <!-- 快录弹层（三通道：重复上次采购 / 词库点选 + 手动输入 / 从菜谱带入） -->
      <view v-if="captureVisible" class="modal-overlay">
        <view class="capture-card">
          <view class="capture-head">
            <text class="capture-title">记一笔 · 家里买了 / 有什么</text>
            <text class="capture-close" @click="closeCapture">×</text>
          </view>
          <scroll-view scroll-y class="capture-scroll">
            <view v-if="inv.shoppingLast.length" class="capture-sec">
              <view class="sec-title">重复上次采购（点选加入）</view>
              <view class="word-chips">
                <view
                  v-for="w in inv.shoppingLast"
                  :key="'last-' + w"
                  class="word-chip"
                  :class="{ on: !!selMap[w] }"
                  @click="toggleWord(w)"
                >{{ w }}</view>
              </view>
            </view>

            <view class="capture-sec">
              <view class="sec-title">常用食材（点选，可搜索或直接输入）</view>
              <input
                class="input capture-search"
                v-model="query"
                placeholder="搜索食材，或输入新食材名后回车"
                confirm-type="done"
                @confirm="onQueryEnter"
              />
              <view v-if="normalizedQuery && !bankHas(query)" class="word-chips">
                <view class="word-chip manual" :class="{ on: !!selMap[normalizedQuery] }" @click="toggleWord(normalizedQuery)">＋ 新增「{{ normalizedQuery }}」</view>
              </view>
              <view v-for="g in shownGroups" :key="g.group" class="word-group">
                <view class="group-name">{{ g.group }}</view>
                <view class="word-chips">
                  <view
                    v-for="w in g.items"
                    :key="w"
                    class="word-chip"
                    :class="{ on: !!selMap[w] }"
                    @click="toggleWord(w)"
                  >{{ w }}</view>
                </view>
              </view>
            </view>

            <view class="capture-sec">
              <view class="sec-title">从菜谱带入（搜索并点选菜名，勾选该菜食材）</view>
              <input class="input capture-search" v-model="recipeQuery" placeholder="搜索菜名，如：麻婆豆腐" confirm-type="search" />
              <scroll-view scroll-y class="recipe-quick-list">
                <view
                  v-for="r in filteredRecipes"
                  :key="r.id"
                  class="recipe-quick-row"
                  :class="{ on: pickedRecipe === r.name }"
                  @click="pickRecipe(r)"
                >
                  <text class="rq-name">{{ r.name }}</text>
                  <text class="rq-count">{{ (r.ingredients || []).length }} 样食材</text>
                </view>
                <view v-if="!filteredRecipes.length" class="bank-empty">没有匹配的菜名</view>
              </scroll-view>
              <view v-if="recipeWords.length" class="word-chips">
                <view
                  v-for="w in recipeWords"
                  :key="'rec-' + w"
                  class="word-chip"
                  :class="{ on: !!selMap[w] }"
                  @click="toggleWord(w)"
                >{{ w }}</view>
              </view>
            </view>
          </scroll-view>
          <view class="capture-foot">
            <view class="sel-count">已选 {{ selCount }} 项<text v-if="selCount">：{{ selNamesPreview }}</text></view>
            <view class="btn-primary btn-small" @click="commitCapture">记好了</view>
          </view>
        </view>
      </view>

      <!-- 保质期修改弹层 -->
      <view v-if="expiryEdit" class="modal-overlay" @click="expiryEdit = null">
        <view class="modal-card expiry-card">
          <view class="modal-title">保质期 · {{ expiryEdit.name }}</view>
          <picker mode="date" :value="expiryEdit.expiry || today" @change="onExpiryPick">
            <view class="picker-box big">{{ expiryEdit.expiry || '选择到期日（可留空）' }}</view>
          </picker>
          <view class="modal-actions">
            <view class="btn-modal ghost" @click="clearExpiry">清除保质期</view>
            <view class="btn-modal primary" @click="expiryEdit = null">完成</view>
          </view>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup>
// fridge.vue — FR-14 我的冰箱（模糊清单 + 四维护闭环：快录 / 做完划掉 / 自动衰减 / 边读边修）
import { ref, computed, reactive } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../store/user'
import { useRecipeStore } from '../../store/recipe'
import { useInventoryStore, INVENTORY_CAP } from '../../store/inventory'
import { mainName, daysToExpiry, isStaleItem } from '../../utils/match'
import { PANTRY_GROUPS, isPantryItem } from '../../data/pantry'

const user = useUserStore()
const store = useRecipeStore()
const inv = useInventoryStore()
const cap = INVENTORY_CAP

const filter = ref('all')
const filters = [
  { key: 'all', label: '全部' },
  { key: 'soon', label: '临期' },
  { key: 'stale', label: '待确认' },
]

const today = new Date().toISOString().slice(0, 10)

onShow(() => {
  if (!user.ready) user.restore()
  store.loadFor(user.sessionUser)
  inv.loadFor(user.sessionUser)
})

// ── 列表 ──
const staleOf = (it) => isStaleItem(it)
const filtered = computed(() => {
  return inv.sortedItems.filter((it) => {
    if (filter.value === 'soon') { const d = daysToExpiry(it); return d != null && d <= 3 }
    if (filter.value === 'stale') return staleOf(it)
    return true
  })
})
const soonCount = computed(() => inv.items.filter((it) => { const d = daysToExpiry(it); return d != null && d <= 3 }).length)

function expiryClass(it) {
  const d = daysToExpiry(it)
  if (d == null) return 'none'
  if (d <= 0) return 'over'
  if (d <= 3) return 'soon'
  return 'ok'
}
function expiryText(it) {
  const d = daysToExpiry(it)
  if (d == null) return '未记保质期'
  if (d < 0) return `已过期 ${-d} 天`
  if (d === 0) return '今天到期'
  if (d === 1) return '明天到期'
  return `${d} 天后到期`
}
function confirmOne(it) {
  inv.confirmNames([it.name])
  uni.showToast({ title: `「${it.name}」都在，已刷新确认`, icon: 'none' })
}
function removeOne(it) {
  inv.removeNames([it.name])
  uni.showToast({ title: `已移除「${it.name}」`, icon: 'none' })
}
const expiryEdit = ref(null)
function askExpiry(it) { expiryEdit.value = { ...it } }
function onExpiryPick(e) {
  if (expiryEdit.value) {
    inv.setExpiry(expiryEdit.value.name, e.detail.value)
    expiryEdit.value = { ...expiryEdit.value, expiry: e.detail.value }
  }
}
function clearExpiry() {
  if (expiryEdit.value) {
    inv.setExpiry(expiryEdit.value.name, '')
    expiryEdit.value = null
  }
}

const recentCooked = computed(() => {
  const seen = new Set()
  return inv.cookedLog.filter((l) => {
    const key = l.date + '#' + l.name
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).slice(0, 8)
})

function togglePantryAssume() {
  inv.setPantryAssume(!inv.pantryAssume)
  uni.showToast({ title: inv.pantryAssume ? '已恢复常备默认假设' : '已关闭：常备调料也需冰箱有才命中', icon: 'none' })
}
function goLogin() { uni.navigateTo({ url: '/pages/login/login?mode=login' }) }
function goTonight() {
  const pages = getCurrentPages()
  if (pages.length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/index/index' })
}

// ── 快录弹层（词库点选 / 手动输入 / 从菜谱带入共用一份选中集） ──
const captureVisible = ref(false)
const query = ref('')
const sel = reactive({})
const pickedRecipe = ref('')
const recipeWords = ref([])
const selMap = sel
const selCount = computed(() => Object.keys(sel).filter((k) => sel[k]).length)
const selNamesPreview = computed(() => Object.keys(sel).filter((k) => sel[k]).slice(0, 6).join('、'))
const normalizedQuery = computed(() => mainName(query.value))
const bankFlat = PANTRY_GROUPS.flatMap((g) => g.items)
const bankHas = (q) => {
  const n = mainName(q)
  return bankFlat.some((w) => w === n)
}
const shownGroups = computed(() => {
  const q = mainName(query.value)
  if (!q) return PANTRY_GROUPS
  return PANTRY_GROUPS
    .map((g) => ({ group: g.group, items: g.items.filter((w) => w.indexOf(q) > -1) }))
    .filter((g) => g.items.length)
})
function toggleWord(w) { sel[w] = !sel[w] }
function onQueryEnter() {
  const n = normalizedQuery.value
  if (!n) return
  if (bankFlat.includes(n)) return
  sel[n] = true
  query.value = ''
}
function openCapture() { captureVisible.value = true }
function closeCapture() { captureVisible.value = false }
function commitCapture() {
  const names = Object.keys(sel).filter((k) => sel[k])
  if (!names.length) {
    uni.showToast({ title: '还没点选任何食材', icon: 'none' })
    return
  }
  const r = inv.addNames(names)
  if (!r.ok) {
    uni.showToast({ title: r.message || '保存失败', icon: 'none' })
    return
  }
  inv.setShoppingLast(names)
  const added = r.added.length
  const refreshed = r.refreshed.length
  uni.showToast({ title: added ? `已记录 ${added} 项${refreshed ? '，刷新 ' + refreshed + ' 项' : ''}` : `${refreshed} 项已刷新确认`, icon: 'none' })
  Object.keys(sel).forEach((k) => { delete sel[k] })
  pickedRecipe.value = ''
  recipeWords.value = []
  query.value = ''
  recipeQuery.value = ''
  captureVisible.value = false
}

// ── 从菜谱带入（搜索行选） ──
const recipeQuery = ref('')
const filteredRecipes = computed(() => {
  const q = String(recipeQuery.value || '').trim()
  const list = q ? store.allRecipes.filter((r) => r.name.indexOf(q) > -1) : store.allRecipes
  return list.slice(0, 8)
})
function pickRecipe(r) {
  pickedRecipe.value = r.name
  recipeWords.value = (r.ingredients || [])
    .map((i) => mainName(i.name))
    .filter((n) => n && !isPantryItem(n))
    .filter((n, i, a) => a.indexOf(n) === i)
  recipeWords.value.forEach((w) => { sel[w] = true })
}
</script>
