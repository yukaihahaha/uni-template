<script lang="ts" setup>
import { nextTick, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useToast } from '@wot-ui/ui'
import { useGlobalLoading } from '@/store'
import { getCurrentPath } from '@/utils'

const { loadingOptions, maskVisible, currentPage } = storeToRefs(useGlobalLoading())
const { reset: resetGlobalLoading } = useGlobalLoading()
const loading = useToast('globalLoading')
// global-ku-root 让页面栈里每页一份实例，只有触发时所在的页面才展示
const currentPath = getCurrentPath()

// #ifdef MP-ALIPAY
const hackAlipayVisible = ref(false)
nextTick(() => {
  hackAlipayVisible.value = true
})
// #endif

watch(() => loadingOptions.value, (newVal) => {
  if (newVal && newVal.show) {
    if (currentPage.value === currentPath) {
      loading.loading(newVal)
    }
  }
  else {
    loading.close()
  }
})
</script>

<script lang="ts">
export default {
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
}
</script>

<template>
  <!-- 可见遮罩：wd-toast 的 cover 是透明的，mask: true 时额外叠加一层深色遮罩 -->
  <wd-overlay
    :show="maskVisible && currentPage === currentPath"
    :z-index="99"
    custom-style="background-color: rgba(0, 0, 0, 0.45);"
  />
  <!-- #ifdef MP-ALIPAY -->
  <wd-toast v-if="hackAlipayVisible" selector="globalLoading" :closed="resetGlobalLoading" />
  <!-- #endif -->
  <!-- #ifndef MP-ALIPAY -->
  <wd-toast selector="globalLoading" :closed="resetGlobalLoading" />
  <!-- #endif -->
</template>
