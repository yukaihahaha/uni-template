<template>
  <view class="p-4">
    <text class="text-base text-ink">首页</text>
  </view>
</template>

<script lang="ts" setup>
definePage({
  type: "home",
  layout: "default",
  name: "Home",
  style: {
    navigationBarTitleText: "首页",
  },
});

defineOptions({
  name: "Home",
});
</script>
