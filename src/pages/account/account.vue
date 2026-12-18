<template>
  <view class="account-page">
    <view class="acc-card">
      <view class="acc-head">
        <view class="avatar big">{{ user.initial }}</view>
        <view>
          <view class="acc-name">{{ user.sessionUser }}</view>
          <view class="acc-sub">本地离线账户 · 数据仅存本机 · 不联网不上传</view>
        </view>
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">修改密码</view>
      <view class="field">
        <view class="field-label">旧密码</view>
        <input class="input" :class="{ err: pwError && pwField === 'old' }" v-model="pw.old" :password="true" maxlength="20" placeholder="当前密码" />
      </view>
      <view class="field">
        <view class="field-label">新密码</view>
        <input class="input" :class="{ err: pwError && pwField === 'new' }" v-model="pw.new" :password="true" maxlength="20" placeholder="6-20 位，含字母和数字" />
      </view>
      <view class="field">
        <view class="field-label">确认新密码</view>
        <input class="input" :class="{ err: pwError && pwField === 'confirm' }" v-model="pw.confirm" :password="true" maxlength="20" placeholder="再次输入新密码" />
      </view>
      <view class="acc-error" v-if="pwError">{{ pwError }}</view>
      <view class="btn-primary" style="margin-top:10px;" @click="changePassword">确认修改</view>
    </view>

    <view v-if="backupDue" class="acc-card backup-due">
      <view class="section-title">备份提醒</view>
      <view class="acc-note">已超过 {{ daysSinceBackup || 7 }} 天未导出备份。本机数据无云同步，建议导出一份 JSON 留底（含菜谱与冰箱库存），防清理缓存后丢失。</view>
      <view class="acc-actions">
        <view class="btn-primary" @click="doExport">立即备份</view>
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">菜谱与冰箱备份</view>
      <view class="acc-note">导出当前账户的自定义菜谱与冰箱库存、做菜记录为 JSON 文件（不含账户与密码），可用于换机迁移或留底；导入时逐条校验，图片随文件内联保存。当前：自定义菜谱 {{ store.custom.length }} 道，冰箱库存 {{ inv.count }} 项。</view>
      <view class="acc-actions">
        <view class="btn-primary" @click="doExport">导出备份</view>
        <view class="btn-ghost" @click="doImport">导入备份</view>
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">数据与隐私</view>
      <view class="acc-note">账户、自定义菜谱与菜品管理设置均保存在本机存储中：刷新或重开软件不丢失；清除浏览器数据（或卸载重装应用）会连同删除账户与个人菜谱，且无法找回。密码以随机盐 + SHA-256 哈希保存，任何环节不以明文存储或传输。点开“视频教程”将跳转小红书（第三方平台），观看行为发生在站外；视频链接与菜谱一同备份。当前账户的自定义菜谱：{{ store.custom.length }} 道。</view>
      <view class="acc-actions">
        <view class="btn-ghost" @click="goPrivacy">查看《隐私政策》</view>
      </view>
    </view>

    <view class="acc-card">
      <view class="section-title">危险操作</view>
      <view class="acc-note">注销将永久删除本机上的当前账户（含密码哈希）与本账户的 {{ store.custom.length }} 道自定义菜谱，注销后无法恢复。建议先「导出菜谱」留底；其余设备级设置（内置菜管理）不受影响。</view>
      <view class="acc-actions">
        <view class="btn-danger" @click="confirmDelete1">注销并清除本机数据</view>
      </view>
    </view>

    <view class="btn-logout" @click="doLogout">退出登录</view>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../store/user'
import { useRecipeStore } from '../../store/recipe'
import { useInventoryStore } from '../../store/inventory'
import { buildBackup, parseBackup, saveBackupFile, pickBackupFile } from '../../services/backup'
import { getItem, setItem, KEYS } from '../../utils/storage'

const user = useUserStore()
const store = useRecipeStore()
const inv = useInventoryStore()

const pw = reactive({ old: '', new: '', confirm: '' })
const pwError = ref('')
const pwField = ref('')

// FR-17：定期备份提醒（7 天未导出且本机有个人数据时提示）
const lastBackupAtRef = ref(getItem(KEYS.lastBackupAt, 0) || 0)
const backupDue = computed(() => {
  if (!user.sessionUser) return false
  if (!store.custom.length && !inv.count) return false
  return Date.now() - lastBackupAtRef.value > 7 * 86400000
})
const daysSinceBackup = computed(() => {
  return lastBackupAtRef.value ? Math.floor((Date.now() - lastBackupAtRef.value) / 86400000) : 0
})

onShow(() => {
  if (!user.sessionUser) {
    uni.reLaunch({ url: '/pages/login/login' })
    return
  }
  store.loadFor(user.sessionUser)
  inv.loadFor(user.sessionUser)
  lastBackupAtRef.value = getItem(KEYS.lastBackupAt, 0) || 0
})

function changePassword() {
  pwError.value = ''
  pwField.value = ''
  const r = user.changePassword({
    oldPassword: pw.old,
    newPassword: pw.new,
    confirm: pw.confirm,
  })
  if (!r.ok) {
    pwError.value = r.message
    pwField.value = r.field || ''
    return
  }
  pw.old = ''
  pw.new = ''
  pw.confirm = ''
  uni.showToast({ title: '密码已修改', icon: 'success' })
}

async function doExport() {
  if (!store.custom.length && !inv.count) {
    uni.showToast({ title: '当前账户暂无可备份的自定义菜谱或冰箱库存', icon: 'none' })
    return
  }
  uni.showLoading({ title: '正在导出' })
  try {
    const backup = await buildBackup(user.sessionUser, store.custom, inv.items, inv.cookedLog)
    const date = new Date().toISOString().slice(0, 10)
    const filename = `厨房助手备份_${date}.json`
    const r = await saveBackupFile(filename, JSON.stringify(backup, null, 2))
    uni.hideLoading()
    if (!r.ok) {
      uni.showToast({ title: r.message, icon: 'none' })
      return
    }
    setItem(KEYS.lastBackupAt, Date.now())   // FR-17：备份提醒周期重置
    lastBackupAtRef.value = Date.now()
    const tip = r.mode === 'share' ? '已生成备份文件' : (r.mode === 'clipboard' ? '备份内容已复制到剪贴板' : '备份文件已开始下载')
    uni.showToast({ title: tip, icon: 'success' })
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: '导出失败', icon: 'none' })
  }
}

async function doImport() {
  const text = await pickBackupFile()
  if (!text) return
  const parsed = parseBackup(text)
  if (!parsed.ok) {
    uni.showToast({ title: parsed.message, icon: 'none' })
    return
  }
  const invPart = parsed.hasInventory ? `、冰箱库存 ${parsed.inventory.length} 项${parsed.cookedLog.length ? '、做菜记录 ' + parsed.cookedLog.length + ' 条' : ''}` : ''
  uni.showModal({
    title: '导入备份',
    content: `备份包含 ${parsed.recipes.length} 道菜谱${invPart}，是否导入当前账户？库存按食材名合并（已有项刷新确认，新项加入）。`,
    confirmText: '导入',
    success: (res) => {
      if (!res.confirm) return
      if (parsed.recipes.length) store.importMerge(parsed.recipes)
      if (parsed.hasInventory) inv.importFromBackup(user.sessionUser, parsed.inventory, parsed.cookedLog)
      uni.showToast({ title: `已导入 ${parsed.recipes.length} 道菜谱${parsed.hasInventory ? '及冰箱库存' : ''}`, icon: 'success' })
    },
  })
}

function doLogout() {
  uni.showModal({
    title: '退出登录',
    content: '退出后本机账户与菜谱仍保留，下次可继续登录。',
    confirmText: '退出',
    success: (res) => {
      if (!res.confirm) return
      user.logout()
      uni.reLaunch({ url: '/pages/login/login' })
    },
  })
}

function goPrivacy() {
  uni.navigateTo({ url: '/pages/privacy/privacy' })
}

// FR-12（P0）：注销并清除本机数据 —— 二次确认后执行
function confirmDelete1() {
  uni.showModal({
    title: '注销确认',
    content: `将注销账户「${user.sessionUser}」并清除其本机数据：账户记录（含密码哈希）、${store.custom.length} 道自定义菜谱与 ${inv.count} 项冰箱库存，删除后无法恢复。`,
    confirmText: '继续注销',
    confirmColor: '#D94040',
    success: (res) => {
      if (!res.confirm) return
      confirmDelete2()
    },
  })
}

function confirmDelete2() {
  uni.showModal({
    title: '最后确认',
    content: '再次确认：注销后本账户数据将全部删除且无法找回。如需保留菜谱，请先返回「菜谱备份」导出。',
    confirmText: '仍要注销',
    confirmColor: '#D94040',
    success: (res) => {
      if (!res.confirm) return
      doDelete()
    },
  })
}

function doDelete() {
  const r = user.deleteAccount()
  if (!r.ok) {
    uni.showToast({ title: r.message || '注销失败', icon: 'none' })
    return
  }
  uni.showToast({ title: '已注销并清除本机数据', icon: 'success' })
  setTimeout(() => uni.reLaunch({ url: '/pages/login/login' }), 600)
}
</script>
