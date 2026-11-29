<!--
 * @Author: lyk 208004590@qq.com
 * @Date: 2026-11-29 14:43:43
 * @LastEditors: lyk 208004590@qq.com
 * @LastEditTime: 2026-11-29 17:03:35
 * @FilePath: \plc项目\uni-template\src\pages\index\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <view class="text-center">
    <image class="h-40 w-40" src="@images/niwo.jpg" />
    <view class="my-4">
      <text class="text-gray-400 font-bold">{{ LYK }}</text>
    </view>
    <wd-button v-if="!userStore.token" @click="goLogin">登录</wd-button>
    <wd-button v-else type="danger" @click="handleLogout">退出登录</wd-button>
  </view>
</template>

<script lang="ts" setup>
import { useUserStore } from "@/store";

definePage({
  type: "home",
  layout: "default",
  name: "Home",
  style: {
    navigationBarTitleText: "Home",
  },
});

defineOptions({
  name: "Home",
});

const userStore = useUserStore();

const LYK = ref("LTK");

const goLogin = () => {
  uni.navigateTo({ url: "/pages/login/index" });
};

const handleLogout = async () => {
  await userStore.logout();
};
</script>

<style lang="scss" scoped>
//
</style>
