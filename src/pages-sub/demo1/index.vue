<template>
  <view class="p-4">
    <view class="flex flex-col items-center rounded-2xl bg-white p-6">
      <image class="rpx-160 rounded-2xl" src="@images/niwo.jpg" />
      <text class="mt-3 text-sm text-faint">Demo1 · Pinia 计数</text>
      <text class="mt-2 text-3xl font-bold text-ink">{{ countStore.count }}</text>
      <view class="mt-4 flex gap-2">
        <wd-button icon="plus" size="small" @click="handlePlus">增加</wd-button>
        <wd-button icon="refresh" size="small" type="info" @click="handleReset">
          重置
        </wd-button>
        <wd-button icon="minus" size="small" type="warning" @click="handleMinus">
          减少
        </wd-button>
      </view>

      <text class="mt-5 text-center text-xs leading-relaxed text-faint">
        分享示例：微信小程序中点击右上角菜单，可转发给好友或分享到朋友圈
      </text>
    </view>

    <AppFooter />
  </view>
</template>

<script lang="ts" setup>
import { useCountStore } from "@/store";

definePage({
  layout: "default",
  name: "Demo1",
  style: {
    navigationBarTitleText: "Demo1",
  },
});

defineOptions({
  name: "Demo1",
});

const countStore = useCountStore();

// 分享示例：标题取当前计数，落地页为 Demo1 本身
onShareAppMessage(() => ({
  title: `Demo1 计数：${countStore.count}`,
  path: "/pages-sub/demo1/index",
}));

onShareTimeline(() => ({
  title: `Demo1 计数：${countStore.count}`,
}));

onLoad(() => {
  // #ifdef MP-WEIXIN
  uni.showShareMenu({ withShareTicket: true, menus: ["shareAppMessage", "shareTimeline"] });
  // #endif
});

const handlePlus = () => {
  countStore.increment();
};

const handleMinus = () => {
  countStore.decrement();
};

const handleReset = () => {
  countStore.reset();
};
</script>
