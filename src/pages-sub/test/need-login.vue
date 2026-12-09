<template>
  <view class="p-4">
    <view class="mb-3">
      <text class="text-base font-bold text-ink">needLogin 测试页</text>
      <text class="mt-1 block text-xs text-faint">
        当前页：{{ currentPath }} ｜ 页面栈深度：{{ stackDepth }}
      </text>
    </view>

    <view class="rounded-2xl bg-white p-4">
      <text class="block text-xs leading-relaxed text-faint">
        本页声明了 definePage({ needLogin: true })，且不是 tabBar 页，所以可以用 navigateTo 压栈，
        上一页（框架自测页）会保留在栈里，返回后还能看日志。
      </text>

      <view class="mt-4">
        <wd-button type="info" block @click="goBack">返回上一页</wd-button>
      </view>
    </view>

    <AppFooter />
  </view>
</template>

<script lang="ts" setup>
definePage({
  needLogin: true,
  layout: "default",
  name: "FrameworkTestNeedLogin",
  style: {
    navigationBarTitleText: "needLogin 测试页",
  },
});

defineOptions({ name: "FrameworkTestNeedLogin" });

const currentPath = ref("");
const stackDepth = ref(0);

onShow(() => {
  const pages = getCurrentPages();
  stackDepth.value = pages.length;
  currentPath.value = (pages[pages.length - 1] as any)?.route || "";
});

const goBack = () => {
  if (getCurrentPages().length > 1) {
    uni.navigateBack();
    return;
  }
  uni.reLaunch({ url: "/pages/index/index" });
};
</script>
