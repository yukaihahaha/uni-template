<script lang="ts" setup>
import { nextTick, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { CommonUtil, useDialog } from '@wot-ui/ui'
import { useGlobalDialog } from '@/store'
import { getCurrentPath } from '@/utils'

const { dialogOptions, currentPage } = storeToRefs(useGlobalDialog())
const dialog = useDialog('globalDialog')
// global-ku-root 让页面栈里每页一份实例，只有触发时所在的页面才展示。
// 交互结束后不回写 store：其它实例从未 show 过，不存在过期弹窗；
// 回写反而会吃掉 success/fail 回调里紧接着打开的下一个弹窗。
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
