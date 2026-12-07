<template>
  <view class="p-4">
    <text class="text-base text-ink">我的</text>

    <view class="mt-4">
      <wd-button type="danger" :loading="loggingOut" @click="handleLogout">退出登录</wd-button>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useUserStore } from "@/store";

definePage({
  needLogin: true,
  layout: "default",
  name: "My",
  style: {
    navigationBarTitleText: "我的",
  },
});

defineOptions({
  name: "My",
});

const userStore = useUserStore();
const loggingOut = ref(false);

const handleLogout = async () => {
  if (loggingOut.value) return;
  loggingOut.value = true;
  await userStore.logout();
  loggingOut.value = false;
};
</script>
