<template>
  <view class="text-center m-4">
    <image class="h-40 w-40" src="@images/niwo.jpg" />
    <view class="my-4">
      <text class="text-gray-400 font-bold">{{ LYK }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
definePage({
  needLogin: true, // 演示：该页面需要登录（AUTH_MODE = "partial" 时生效）
  layout: "default",
  name: "My",
  style: {
    navigationBarTitleText: "My",
  },
});

defineOptions({
  name: "My",
});

const LYK = ref("LTK");
</script>

<style lang="scss" scoped>
//
</style>
