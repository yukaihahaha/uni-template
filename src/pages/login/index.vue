<template>
  <view class="p-4">
    <view class="mb-3">
      <wd-input v-model="form.username" placeholder="请输入用户名" clearable />
    </view>
    <view class="mb-3">
      <wd-input
        v-model="form.password"
        placeholder="请输入密码"
        show-password
        clearable
        @confirm="handleLogin"
      />
    </view>
    <wd-button block :loading="loading" @click="handleLogin">登录</wd-button>
  </view>
</template>

<script lang="ts" setup>
import { useGlobalToast, useUserStore } from "@/store";
import { safeDecodeURIComponent } from "@/utils";

definePage({
  layout: "default",
  name: "Login",
  style: {
    navigationBarTitleText: "Login",
  },
});

defineOptions({
  name: "Login",
});

const toast = useGlobalToast();
const userStore = useUserStore();

const form = reactive({
  username: "",
  password: "",
});

const loading = ref(false);
const redirecting = ref(false);
const redirectUrl = ref("");

onLoad((options) => {
  if (options?.redirect) {
    // H5 下 uni 路由可能对 redirect 再编码一次，这里循环解码兼容
    redirectUrl.value = safeDecodeURIComponent(options.redirect);
  }
});

const handleLogin = async () => {
  const username = form.username.trim();
  const password = form.password;

  if (!username || !password) {
    toast.warning("请输入用户名和密码");
    return;
  }
  if (loading.value || redirecting.value) return;

  loading.value = true;
  try {
    await userStore.login({ username, password });
    redirecting.value = true;
    toast.success("登录成功");
    // 给全局 Toast 一点展示时间，再关闭登录页
    setTimeout(() => {
      uni.reLaunch({
        url: redirectUrl.value || "/pages/index/index",
        complete: () => {
          redirecting.value = false;
          loading.value = false;
        },
      });
    }, 600);
  } catch (error: any) {
    // 登录接口返回 401 时由页面提示，其它错误请求层已经统一提示
    if (error?.message === "HTTP 401") {
      toast.error("用户名或密码错误");
    }
  } finally {
    if (!redirecting.value) {
      loading.value = false;
    }
  }
};
</script>

<style lang="scss" scoped>
//
</style>
