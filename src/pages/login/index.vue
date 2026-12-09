<template>
  <view class="p-4">
    <view class="mb-5 mt-2">
      <text class="text-xl font-bold text-ink">欢迎回来</text>
      <text class="mt-1 block text-xs text-faint">请输入账号和密码登录</text>
    </view>

    <view class="rounded-2xl bg-white p-4">
      <wd-form ref="formRef" :model="form" :schema="schema" layout="vertical" error-type="message">
        <wd-form-item title="账号" prop="username">
          <wd-input
            v-model="form.username"
            placeholder="请输入账号"
            clearable
            :maxlength="30"
          />
        </wd-form-item>

        <wd-form-item title="密码" prop="password">
          <wd-input
            v-model="form.password"
            placeholder="请输入密码"
            show-password
            clearable
            :maxlength="64"
            @confirm="handleLogin"
          />
        </wd-form-item>
      </wd-form>

      <view class="mt-2">
        <wd-checkbox v-model="rememberMe">记住账号</wd-checkbox>
      </view>
    </view>

    <view class="mt-6">
      <wd-button block :loading="loading" @click="handleLogin">登录</wd-button>
    </view>

    <AppFooter />
  </view>
</template>

<script lang="ts" setup>
import type { FormSchema, FormSchemaIssue } from "@wot-ui/ui";
import { useGlobalToast, useUserStore } from "@/store";
import { LOGIN_PAGE } from "@/config/auth";
import {
  clearRememberedUsername,
  readRememberedUsername,
  saveRememberedUsername,
} from "@/utils/auth";
import { safeDecodeURIComponent } from "@/utils";

definePage({
  layout: "default",
  name: "Login",
  style: {
    navigationBarTitleText: "登录",
  },
});

defineOptions({
  name: "Login",
});

interface FormInstance {
  validate: () => Promise<{ valid: boolean; errors: { prop: string; message: string }[] }>;
}

const toast = useGlobalToast();
const userStore = useUserStore();
const formRef = ref<FormInstance>();
const form = reactive({ username: "", password: "" });
const rememberMe = ref(false);
const loading = ref(false);
const redirecting = ref(false);
const redirectUrl = ref("");

const schema: FormSchema = {
  validate(model) {
    const issues: FormSchemaIssue[] = [];
    if (!model.username?.trim()) {
      issues.push({ path: ["username"], message: "请输入账号" });
    }
    if (!model.password) {
      issues.push({ path: ["password"], message: "请输入密码" });
    }
    return issues;
  },
};

watch(rememberMe, (value) => {
  if (!value) clearRememberedUsername();
});

onLoad((options) => {
  const remembered = readRememberedUsername();
  if (remembered) {
    form.username = remembered;
    rememberMe.value = true;
  }
  const redirect = safeDecodeURIComponent(options?.redirect || "");
  // 只允许站内路径，并防止 redirect 指回登录页造成反复 reLaunch
  redirectUrl.value =
    redirect.startsWith("/") && redirect.split("?")[0] !== LOGIN_PAGE ? redirect : "";
  if (userStore.token) {
    uni.reLaunch({ url: redirectUrl.value || "/pages/index/index" });
  }
});

const handleLogin = async () => {
  if (loading.value || redirecting.value) return;
  const result = await formRef.value?.validate();
  if (!result?.valid) return;

  const username = form.username.trim();
  loading.value = true;
  try {
    await userStore.login({ username, password: form.password });
    if (rememberMe.value) {
      saveRememberedUsername(username);
    } else {
      clearRememberedUsername();
    }
    redirecting.value = true;
    toast.success("登录成功");
    setTimeout(() => {
      uni.reLaunch({
        url: redirectUrl.value || "/pages/index/index",
        complete: () => {
          redirecting.value = false;
          loading.value = false;
        },
      });
    }, 500);
  } catch (error: any) {
    // 登录接口 401 由页面提示，其它错误请求层已经统一提示
    if (error?.code === 401 || error?.message === "HTTP 401") {
      toast.error("账号或密码错误");
    }
  } finally {
    if (!redirecting.value) {
      loading.value = false;
    }
  }
};
</script>
