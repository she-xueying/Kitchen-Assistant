<template>
  <view class="detail-page">
    <RecipeDetail v-if="ready" :id="id" @removed="onRemoved" />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../store/user'
import { useRecipeStore } from '../../store/recipe'
import { useInventoryStore } from '../../store/inventory'
import RecipeDetail from '../../components/RecipeDetail.vue'

const user = useUserStore()
const store = useRecipeStore()
const inv = useInventoryStore()

const id = ref('')
const ready = ref(false)

onLoad((q) => {
  id.value = decodeURIComponent((q && q.id) || '')
})

onShow(() => {
  if (!user.sessionUser && !user.guestActive) {
    uni.reLaunch({ url: '/pages/login/login' })
    return
  }
  store.loadFor(user.sessionUser)
  inv.loadFor(user.sessionUser)
  ready.value = true
})

function onRemoved() {
  uni.navigateBack()
}
</script>
