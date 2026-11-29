<script lang="ts" setup>
import { nextTick, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { CommonUtil, useDialog } from '@wot-ui/ui'
import { useGlobalDialog } from '@/store'
import { getCurrentPath } from '@/utils'

const { dialogOptions, currentPage } = storeToRefs(useGlobalDialog())
const dialog = useDialog('globalDialog')
const currentPath = getCurrentPath()

// #ifdef MP-ALIPAY
const hackAlipayVisible = ref(false)
nextTick(() => {
  hackAlipayVisible.value = true
})
// #endif

watch(() => dialogOptions.value, (newVal) => {
  if (newVal) {
    if (currentPage.value === currentPath) {
      const option = CommonUtil.deepClone(newVal)
      dialog.show(option).then((res) => {
        if (CommonUtil.isFunction(option.success)) {
          option.success(res)
        }
      }, (err) => {
        if (CommonUtil.isFunction(option.fail)) {
          option.fail(err)
        }
      })
    }
  }
  else {
    dialog.close()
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
  <!-- #ifdef MP-ALIPAY -->
  <wd-dialog v-if="hackAlipayVisible" selector="globalDialog" />
  <!-- #endif -->
  <!-- #ifndef MP-ALIPAY -->
  <wd-dialog selector="globalDialog" />
  <!-- #endif -->
</template>
