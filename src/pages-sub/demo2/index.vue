<template>
  <view class="p-4">
    <view class="rounded-2xl bg-white p-6">
      <text class="text-sm font-semibold text-ink">Demo2</text>
      <text class="mt-1 block text-xs text-faint">空白示例页，可在此添加演示内容</text>
    </view>

    <AppFooter />
  </view>
</template>

<script lang="ts" setup>
definePage({
  layout: "default",
  style: {
    navigationBarTitleText: "Demo2",
  },
});
</script>
