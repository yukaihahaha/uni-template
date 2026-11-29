<template>
  <view class="text-center m-4">
    <image class="h-40 w-40" src="@images/niwo.jpg" />
    <view class="my-4">
      <text class="text-gray-400 font-bold">{{ LYK }}</text>
    </view>
    <view class="text-center font-bold text-4xl">
      {{ countStore.count }}
    </view>
    <view class="flex my-4">
      <wd-button
        custom-class="mr-2"
        icon="plus"
        size="small"
        @click="handlePlus"
      >
        增加
      </wd-button>
      <wd-button
        custom-class="mr-2"
        icon="refresh"
        size="small"
        type="info"
        @click="handleReset"
      >
        重置
      </wd-button>
      <wd-button icon="minus" size="small" type="warning" @click="handleMinus">
        减少
      </wd-button>
    </view>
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
const LYK = ref("LTK");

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

<style lang="scss" scoped>
//
</style>
