<template>
  <view>
    <wd-navbar
      title="子页"
      left-arrow
      fixed
      placeholder
      bordered
      safe-area-inset-top
      @click-left="goBack"
    />

    <view class="p-4">
      <text class="mb-3 block text-xs text-faint">
        当前页：{{ currentPath }} ｜ 页面栈深度：{{ stackDepth }}
      </text>

      <view class="mb-3 rounded-2xl bg-white p-4">
        <text class="text-sm font-semibold text-ink">在子页触发反馈</text>
        <view class="mt-2 flex flex-wrap gap-2">
          <wd-button size="small" @click="toast.info('子页触发的 toast')">toast</wd-button>
          <wd-button size="small" @click="testDialog">dialog</wd-button>
          <wd-button size="small" @click="testLoading">loading 2s</wd-button>
        </view>
        <text class="mt-2 block text-xs leading-relaxed text-faint">
          期望：反馈只出现在本页。返回上一页后，上一页不应弹出这里触发的 toast / 弹窗。
        </text>
      </view>

      <view class="mb-3 rounded-2xl bg-white p-4">
        <text class="text-sm font-semibold text-ink">返回</text>
        <view class="mt-2 flex flex-wrap gap-2">
          <wd-button size="small" type="info" @click="goBack">返回上一页</wd-button>
        </view>
        <text class="mt-2 block text-xs leading-relaxed text-faint">
          若从本页触发了 toast / 弹窗后返回，上一页应当「什么都没有」。
          页面栈深度会减 1，说明 navigateBack 正常放行（不会被路由拦截器拦下）。
        </text>
      </view>

      <view class="rounded-2xl bg-white p-4">
        <view class="flex-between">
          <text class="text-sm font-semibold text-ink">日志</text>
          <wd-button size="small" type="info" @click="logs.length = 0">清空</wd-button>
        </view>
        <scroll-view scroll-y class="mt-2 h-[360rpx] rounded-xl bg-canvas p-3">
          <view v-for="(item, index) in logs" :key="index" class="mb-2 text-xs leading-relaxed">
            <text class="mr-1 text-faint">{{ item.time }}</text>
            <text class="font-semibold text-ink">{{ item.label }}</text>
            <text v-if="item.detail" class="mt-0.5 block break-all text-muted">{{ item.detail }}</text>
          </view>
          <view v-if="!logs.length" class="py-6 text-center text-xs text-faint">点击上方按钮开始测试</view>
        </scroll-view>
      </view>

      <AppFooter />
    </view>
  </view>
</template>

<script lang="ts" setup>
import dayjs from "dayjs";
import { useGlobalDialog, useGlobalLoading, useGlobalToast } from "@/store";

definePage({
  layout: "default",
  name: "FrameworkTestStack",
  style: {
    navigationStyle: "custom",
    navigationBarTitleText: "子页",
  },
});

defineOptions({ name: "FrameworkTestStack" });

const toast = useGlobalToast();
const dialog = useGlobalDialog();
const loading = useGlobalLoading();

const currentPath = ref("");
const stackDepth = ref(0);
const logs = ref<{ time: string; label: string; detail: string }[]>([]);

const log = (label: string, detail = "") => {
  logs.value.unshift({
    time: dayjs().format("HH:mm:ss"),
    label,
    detail: typeof detail === "string" ? detail : JSON.stringify(detail),
  });
  if (logs.value.length > 60) logs.value.pop();
};

const refreshStack = () => {
  const pages = getCurrentPages();
  stackDepth.value = pages.length;
  currentPath.value = (pages[pages.length - 1] as any)?.route || "";
};

onShow(refreshStack);

const testDialog = () => {
  dialog.alert({
    title: "子页弹窗",
    msg: "确认后返回上一页，上一页不应再出现我",
    success: () => log("dialog 已确认", "现在返回上一页"),
    fail: () => log("dialog 失败", ""),
  });
};

const testLoading = () => {
  const token = loading.show("子页 loading 2s");
  log("show", `token=${token} tokens=${loading.tokens.length}`);
  setTimeout(() => {
    loading.hide(token);
    log("hide", `tokens=${loading.tokens.length}`);
  }, 2000);
};

const goBack = () => {
  log("navigateBack", `返回前栈深度 ${getCurrentPages().length}`);
  uni.navigateBack();
};
</script>
