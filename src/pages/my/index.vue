<template>
  <view class="p-4">
    <view class="overflow-hidden rounded-2xl bg-white">
      <wd-cell
        title="版本更新"
        :value="versionText"
        is-link
        clickable
        @click="handleCheckUpdate"
      />
    </view>

    <view class="mt-4">
      <wd-button type="danger" block :loading="loggingOut" @click="handleLogout">退出登录</wd-button>
    </view>

    <AppFooter />
  </view>
</template>

<script lang="ts" setup>
import { useUserStore } from "@/store";
import { checkAppUpdate, checkingUpdate, getAppVersion } from "@/utils/update";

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

// 检查中优先展示进度；开发版 / 体验版取不到线上版本号，展示为「开发版」
const versionText = computed(() => {
  if (checkingUpdate.value) return "检查中...";
  const version = getAppVersion();
  return version ? `v${version}` : "开发版";
});

/** 手动检查更新：发现新版本后弹窗强制更新 */
const handleCheckUpdate = () => {
  if (checkingUpdate.value) return;
  checkAppUpdate();
};

const handleLogout = async () => {
  if (loggingOut.value) return;
  loggingOut.value = true;
  await userStore.logout();
  loggingOut.value = false;
};
</script>
