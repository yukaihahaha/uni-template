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
