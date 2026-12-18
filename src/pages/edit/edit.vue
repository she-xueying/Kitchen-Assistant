<template>
  <view class="edit-page">
    <view class="form-wrap">
      <view class="form-title">{{ isEdit ? '编辑菜谱' : '添加菜品' }}</view>
      <view class="form-sub">带 * 为必填；其余可留空后补。调味料建议精确到克数或勺数（1 瓷勺 ≈ 15 克）。</view>

      <view class="field">
        <view class="field-label">菜名<text class="req">*</text></view>
        <input class="input" :class="{ err: errors.name }" v-model="form.name" maxlength="30" placeholder="如：外婆牌辣椒炒肉" />
        <view v-if="errors.name" class="auth-hint err">{{ errors.name }}</view>
      </view>

      <view class="field">
        <view class="field-label">菜品分类<text class="req">*</text>（保存后将归入该分类展示）</view>
        <view class="chip-group">
          <view
            v-for="c in categories"
            :key="c"
            class="chip"
            :class="{ active: form.category === c }"
            @click="form.category = c"
          >{{ c }}</view>
        </view>
        <view v-if="errors.category" class="auth-hint err">{{ errors.category }}</view>
      </view>

      <view class="row-2">
        <view class="field">
          <view class="field-label">难度</view>
          <view class="chip-group">
            <view
              v-for="d in difficulties"
              :key="d"
              class="chip"
              :class="{ active: form.difficulty === d }"
              @click="form.difficulty = d"
            >{{ d }}</view>
          </view>
        </view>
        <view class="field">
          <view class="field-label">烹饪时长</view>
          <input class="input" v-model="form.cookTime" maxlength="20" placeholder="如：约 25 分钟" />
        </view>
      </view>

      <view class="row-2">
        <view class="field">
          <view class="field-label">份量</view>
          <input class="input" v-model="form.servings" maxlength="20" placeholder="如：2 人份" />
        </view>
        <view class="field">
          <view class="field-label">口味描述</view>
          <input class="input" v-model="form.flavor" maxlength="20" placeholder="如：咸香下饭" />
        </view>
      </view>

      <view class="field">
        <view class="field-label">菜品成品图（选填）</view>
        <image v-if="form.dishImage" class="hero-preview" :src="form.dishImage" mode="aspectFill" @click="pickHero" />
        <view v-else class="hero-upload" @click="pickHero">
          <text style="font-size:22px;">＋</text>
          <text>上传成品图</text>
        </view>
        <view v-if="form.dishImage" class="mini-add" @click="form.dishImage = ''">移除图片</view>
      </view>

      <view class="field">
        <view class="field-label">食材清单<text class="req">*</text>（调味料请精确到克数或勺数）</view>
        <view class="ing-row-edit" v-for="(ing, i) in form.ingredients" :key="i">
          <input class="input name" v-model="ing.name" maxlength="30" placeholder="食材名称" />
          <view class="amount-wrap">
            <input class="input num" v-model="ing.amount" maxlength="20" placeholder="用量" />
            <picker mode="selector" :range="units" @change="(e) => appendUnit(i, e)">
              <view class="select-box"><text>{{ unitLabelOf(ing.amount) }}</text></view>
            </picker>
          </view>
          <input class="input note" v-model="ing.note" maxlength="30" placeholder="备注（选填）" />
          <view v-if="form.ingredients.length > 1" class="icon-btn" @click="form.ingredients.splice(i, 1)">✕</view>
        </view>
        <view v-if="errors.ingredients" class="auth-hint err">{{ errors.ingredients }}</view>
        <view class="mini-add" @click="form.ingredients.push({ name: '', amount: '', note: '' })">+ 增加一行食材</view>
      </view>

      <view class="field">
        <view class="field-label">烹饪步骤<text class="req">*</text>（每步可附一张步骤图）</view>
        <view class="step-row-edit" v-for="(step, i) in form.steps" :key="i">
          <textarea
            class="textarea step-textarea"
            v-model="step.text"
            maxlength="300"
            auto-height
            :placeholder="'第 ' + (i + 1) + ' 步：做法与火候'"
          />
          <image v-if="step.image" class="step-img-thumb" :src="step.image" mode="aspectFill" @click="pickStepImage(i)" />
          <view v-else class="step-img-upload" @click="pickStepImage(i)">
            <text>＋</text>
            <text>步骤图</text>
          </view>
          <view v-if="form.steps.length > 1" class="icon-btn" @click="form.steps.splice(i, 1)">✕</view>
        </view>
        <view v-if="errors.steps" class="auth-hint err">{{ errors.steps }}</view>
        <view class="mini-add" @click="form.steps.push({ text: '', image: '' })">+ 增加一步</view>
      </view>

      <view class="field">
        <view class="field-label">小贴士（选填）</view>
        <textarea class="textarea" v-model="form.tips" maxlength="200" placeholder="火候提醒、替代食材等" />
      </view>

      <view class="field">
        <view class="field-label">视频教程链接（选填，仅小红书）</view>
        <input
          class="input"
          :class="{ err: errors.videoUrl }"
          v-model="form.videoUrl"
          maxlength="500"
          placeholder="粘贴小红书笔记链接或分享短链；留空则不显示视频入口"
        />
        <view class="auth-hint" :class="{ err: errors.videoUrl }">{{ errors.videoUrl || RULE_VIDEO_URL }}</view>
      </view>

      <view class="form-actions">
        <view class="btn-primary" @click="save">保存菜谱</view>
        <view class="btn-ghost" @click="cancel">取消</view>
      </view>
      <view class="storage-note">菜谱保存在本机存储中，仅当前账户可见；清除浏览器数据会连同删除。</view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../store/user'
import { useRecipeStore } from '../../store/recipe'
import { validRecipe, validVideoUrl, normalizeVideoUrl, RULE_VIDEO_URL, DIFFICULTIES, AMOUNT_UNITS } from '../../utils/validator'
import { pickImage } from '../../utils/image'
import { CATEGORIES } from '../../data/recipes'

const user = useUserStore()
const store = useRecipeStore()

const isEdit = ref(false)
const editId = ref('')
const categories = CATEGORIES
const difficulties = DIFFICULTIES
const units = AMOUNT_UNITS
const errors = reactive({})

const form = reactive({
  name: '',
  category: '',
  difficulty: '简单',
  cookTime: '',
  servings: '',
  flavor: '',
  dishImage: '',
  tips: '',
  videoUrl: '',
  ingredients: [{ name: '', amount: '', note: '' }],
  steps: [{ text: '', image: '' }],
})

onLoad((q) => {
  if (q && q.id) {
    const id = decodeURIComponent(q.id)
    store.loadFor(user.sessionUser)
    const rec = store.custom.find((r) => r.id === id)
    if (rec) {
      isEdit.value = true
      editId.value = id
      Object.assign(form, {
        name: rec.name || '',
        category: rec.category || '',
        difficulty: DIFFICULTIES.includes(rec.difficulty) ? rec.difficulty : '简单',
        cookTime: rec.cookTime || '',
        servings: rec.servings || '',
        flavor: rec.flavor || '',
        dishImage: rec.dishImage || '',
        tips: rec.tips || '',
        videoUrl: rec.videoUrl || '',
        ingredients: (rec.ingredients && rec.ingredients.length)
          ? rec.ingredients.map((i) => ({ name: i.name || '', amount: i.amount || '', note: i.note || '' }))
          : [{ name: '', amount: '', note: '' }],
        steps: (rec.steps && rec.steps.length)
          ? rec.steps.map((s) => ({ text: s.text || '', image: s.image || '' }))
          : [{ text: '', image: '' }],
      })
    }
  }
})

onShow(() => {
  if (!user.sessionUser) {
    uni.reLaunch({ url: '/pages/login/login' })
  }
})

const TRAILING_UNIT = new RegExp('(' + AMOUNT_UNITS.join('|') + ')$')

function unitLabelOf(amount) {
  const m = String(amount || '').match(TRAILING_UNIT)
  return m ? m[1] : '单位'
}

function appendUnit(index, e) {
  const unit = units[Number(e.detail.value)]
  const ing = form.ingredients[index]
  const cur = String(ing.amount || '').trim()
  if (!cur) {
    ing.amount = unit === '适量' ? '适量' : unit
  } else if (!TRAILING_UNIT.test(cur)) {
    ing.amount = cur + ' ' + unit
  }
}

async function pickHero() {
  const ref = await pickImage()
  if (ref) form.dishImage = ref
}
async function pickStepImage(index) {
  const ref = await pickImage()
  if (ref) form.steps[index].image = ref
}

function save() {
  const payload = {
    name: form.name.trim(),
    category: form.category,
    difficulty: form.difficulty,
    cookTime: form.cookTime.trim(),
    servings: form.servings.trim(),
    flavor: form.flavor.trim(),
    dishImage: form.dishImage,
    tips: form.tips.trim(),
    videoUrl: normalizeVideoUrl(form.videoUrl),
    ingredients: form.ingredients
      .filter((i) => i.name.trim() || i.amount.trim())
      .map((i) => ({ name: i.name.trim(), amount: i.amount.trim(), note: i.note.trim() })),
    steps: form.steps
      .filter((s) => s.text.trim() || s.image)
      .map((s) => ({ text: s.text.trim(), image: s.image || '' })),
  }
  const v = validRecipe(payload)
  const vErr = validVideoUrl(form.videoUrl)
  Object.keys(errors).forEach((k) => delete errors[k])
  if (vErr) errors.videoUrl = vErr
  if (!v.ok || vErr) {
    Object.assign(errors, v.errors)
    uni.showToast({ title: vErr || '请检查必填项', icon: 'none' })
    return
  }
  if (isEdit.value) {
    store.updateRecipe(editId.value, payload)
    uni.showToast({ title: '已保存修改', icon: 'success' })
  } else {
    store.addRecipe(payload)
    uni.showToast({ title: '已添加菜品', icon: 'success' })
  }
  setTimeout(() => uni.navigateBack(), 500)
}

function cancel() {
  uni.navigateBack()
}
</script>
