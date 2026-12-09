<template>
  <view class="p-4">
    <view class="mb-4">
      <text class="text-xl font-bold text-ink">uni-template</text>
      <text class="mt-1 block text-xs text-faint">uni-app · Vue 3 · TypeScript · Wot UI</text>
    </view>

    <view class="overflow-hidden rounded-2xl bg-white">
      <wd-cell
        title="框架自测"
        label="Toast / Dialog / Loading / 请求 / 路由 / 存储"
        is-link
        clickable
        @click="goTest"
      />
    </view>

    <AppFooter />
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

// 临时测试入口：测完连同 src/pages-sub/test 目录一起删掉
const goTest = () => {
  uni.navigateTo({ url: "/pages-sub/test/index" });
};
</script>
