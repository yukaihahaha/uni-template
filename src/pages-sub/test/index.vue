<template>
  <view class="p-4">
    <view class="mb-3">
      <text class="text-base font-bold text-ink">框架能力自测</text>
      <text class="mt-1 block text-xs text-faint">
        当前页：{{ currentPath }} ｜ 页面栈深度：{{ stackDepth }}
      </text>
    </view>

    <view class="overflow-hidden rounded-2xl bg-white">
      <wd-collapse v-model="expandedGroups">
        <wd-collapse-item name="A" title="A. 全局 Toast" :border="false">
          <view class="flex flex-wrap gap-2">
            <wd-button size="small" @click="toast.success('success 提示')">success</wd-button>
            <wd-button size="small" @click="toast.info('info 提示')">info</wd-button>
            <wd-button size="small" @click="toast.warning('warning 提示')">warning</wd-button>
            <wd-button size="small" @click="toast.error('error 提示')">error</wd-button>
          </view>
          <view class="mt-2 flex flex-wrap gap-2">
            <wd-button size="small" type="info" @click="testToastDelay">
              2s 后弹 toast（期间可切页）
            </wd-button>
            <wd-button size="small" type="info" @click="testToastLong">
              5s 长 toast（立刻跳子页再返回）
            </wd-button>
          </view>
          <text class="mt-2 block text-xs leading-relaxed text-faint">
            期望：toast 只出现在触发它的那一页。切到子页时子页不应显示本页的 toast；返回本页也不应残留过期 toast。
          </text>
        </wd-collapse-item>

        <wd-collapse-item name="B" title="B. 全局 Dialog">
          <view class="flex flex-wrap gap-2">
            <wd-button size="small" @click="testDialogAlert">alert</wd-button>
            <wd-button size="small" @click="testDialogConfirm">confirm</wd-button>
            <wd-button size="small" @click="testDialogPrompt">prompt</wd-button>
          </view>
          <view class="mt-2 flex flex-wrap gap-2">
            <wd-button size="small" type="warning" @click="testDialogChain">
              链式：confirm 确认后再 alert
            </wd-button>
            <wd-button size="small" type="info" @click="testDialogJump">
              弹窗不关，2s 后自动跳子页
            </wd-button>
          </view>
          <text class="mt-2 block text-xs leading-relaxed text-faint">
            链式期望：点确认后「第二个弹窗」必须出现。跳子页期望：子页不显示弹窗，返回本页弹窗仍在（未交互过，不算过期）。
          </text>
        </wd-collapse-item>

        <wd-collapse-item name="C" title="C. 全局 Loading（令牌）">
          <view class="flex flex-wrap gap-2">
            <wd-button size="small" @click="testLoadingSingle">单个令牌 2s</wd-button>
            <wd-button size="small" type="info" @click="testLoadingConcurrent">
              并发两个令牌
            </wd-button>
          </view>
          <view class="mt-2 flex flex-wrap gap-2">
            <wd-button size="small" type="warning" @click="testLoadingLeak">
              show 后不 hide 直接跳子页
            </wd-button>
            <wd-button size="small" type="info" @click="testLoadingStale">
              旧令牌 hide 不应关新遮罩
            </wd-button>
          </view>
          <view class="mt-2 flex flex-wrap gap-2">
            <wd-button size="small" type="warning" @click="testLoadingMask">
              可见遮罩 loading 2s（mask: true）
            </wd-button>
          </view>
          <text class="mt-2 block text-xs leading-relaxed text-faint">
            并发期望：只出现一个遮罩，文案会更新为最新一次调用（并发 B），
            第一个 hide 后遮罩仍在，第二个 hide 后才关闭。
            跳子页期望：子页没有遮罩（路由拦截器兜底 reset）。
            旧令牌期望：第二个遮罩保持显示，不被第一个请求的 hide 关掉。
            可见遮罩期望：默认 loading 只有透明覆盖层（只拦截点击、不压暗页面），
            mask: true 时额外叠加一层深色遮罩，loading 结束后遮罩一起关闭。
          </text>
        </wd-collapse-item>

        <wd-collapse-item name="D" title="D. 请求层">
          <view class="flex flex-wrap gap-2">
            <wd-button size="small" @click="testRequestNormal">默认（带 loading）</wd-button>
            <wd-button size="small" @click="testRequestSilent">silent（不弹错误）</wd-button>
            <wd-button size="small" @click="testRequestNoLoading">showLoading: false</wd-button>
          </view>
          <view class="mt-2 flex flex-wrap gap-2">
            <wd-button size="small" type="warning" @click="testRequestNetwork">
              网络异常（isNetworkError）
            </wd-button>
            <wd-button size="small" type="warning" @click="testRequestHttp">
              HTTP 错误（error.code）
            </wd-button>
            <wd-button size="small" type="info" @click="testRequestRetry">重试 2 次（共 3 次请求）</wd-button>
          </view>
          <text class="mt-2 block text-xs leading-relaxed text-faint">
            silent 只静默「错误提示」，不管 loading —— 所以这一项请求期间仍会有遮罩。
            要完全静默需要 silent: true + showLoading: false。
            网络异常期望：isNetworkError 为 true、code 为 undefined。
            HTTP 错误期望：code 为具体状态码。默认请求期望：请求期间有遮罩，结束后自动关闭。
            重试 2 次期望：共发出 3 次请求（1 次初始 + 2 次重试）后才失败。
          </text>
        </wd-collapse-item>

        <wd-collapse-item name="E" title="E. 小程序强制更新">
          <view class="flex flex-wrap gap-2">
            <wd-button size="small" @click="testVersion">getAppVersion()</wd-button>
            <wd-button size="small" type="info" @click="testCheckUpdate">
              checkAppUpdate()
            </wd-button>
          </view>
          <text class="mt-2 block text-xs leading-relaxed text-faint">
            开发版 / 体验版取不到线上版本号，返回空字符串。H5 端不支持，会提示「当前环境不支持版本更新」。
            checkingUpdate 当前值：{{ checkingUpdate }}
          </text>
        </wd-collapse-item>

        <wd-collapse-item name="F" title="F. 路由拦截与登录守卫">
          <view class="flex flex-wrap gap-2">
            <wd-button size="small" @click="goStack">跳子页（压栈）</wd-button>
            <wd-button size="small" @click="goNeedLogin">跳 needLogin 页</wd-button>
          </view>
          <view class="mt-2 flex flex-wrap gap-2">
            <wd-button size="small" type="warning" @click="testLoadingThenBlocked">
              有在途 loading 时跳 needLogin
            </wd-button>
            <wd-button size="small" type="info" @click="testNavigateBack">navigateBack</wd-button>
          </view>
          <view class="mt-2 flex flex-wrap gap-2">
            <wd-button size="small" type="info" @click="goNeedLoginTab">
              switchTab 到「我的」（会关掉本页）
            </wd-button>
          </view>
          <text class="mt-2 block text-xs leading-relaxed text-faint">
            needLogin 页是 pages-sub/test/need-login（非 tabBar），用 navigateTo 压栈，本页会保留，返回后能看日志。
            未登录时跳它应被拦到登录页；已登录则正常进入。
            「在途 loading + 被拦截」期望：跳转被拦下时遮罩不应被提前清掉（reset 在鉴权之后），日志 tokens 应仍为 1。
            「switchTab 到我的」是 tabBar 场景，未登录同样会被拦到登录页，但 switchTab 会关掉本页，需要重新从首页进入。
          </text>
        </wd-collapse-item>

        <wd-collapse-item name="G" title="G. 记住账号（存储容错）">
          <view class="flex flex-wrap gap-2">
            <wd-button size="small" @click="testStorageSave">写入</wd-button>
            <wd-button size="small" @click="testStorageRead">读取</wd-button>
            <wd-button size="small" type="warning" @click="testStorageClear">清除</wd-button>
          </view>
        </wd-collapse-item>
      </wd-collapse>
    </view>

    <view class="mt-3 overflow-hidden rounded-2xl bg-white">
      <view class="flex-between px-4 py-3">
        <text class="text-sm font-semibold text-ink">日志</text>
        <wd-button size="small" type="info" @click="logs.length = 0">清空</wd-button>
      </view>
      <scroll-view scroll-y class="h-[420rpx] px-4 pb-4">
        <view v-for="(item, index) in logs" :key="index" class="mb-2 text-xs leading-relaxed">
          <text class="mr-1 text-faint">{{ item.time }}</text>
          <text class="font-semibold text-ink">{{ item.label }}</text>
          <text v-if="item.detail" class="mt-0.5 block break-all text-muted">{{ item.detail }}</text>
        </view>
        <view v-if="!logs.length" class="py-8 text-center text-xs text-faint">点击上方按钮开始测试</view>
      </scroll-view>
    </view>

    <AppFooter />
  </view>
</template>

<script lang="ts" setup>
import dayjs from "dayjs";
import { useGlobalDialog, useGlobalLoading, useGlobalToast, useUserStore } from "@/store";
import request, { isNetworkError } from "@/utils/request";
import { checkAppUpdate, checkingUpdate, getAppVersion } from "@/utils/update";
import {
  clearRememberedUsername,
  readRememberedUsername,
  saveRememberedUsername,
} from "@/utils/auth";

definePage({
  layout: "default",
  name: "FrameworkTest",
  style: {
    navigationBarTitleText: "框架自测",
  },
});

defineOptions({ name: "FrameworkTest" });

const toast = useGlobalToast();
const dialog = useGlobalDialog();
const loading = useGlobalLoading();
const userStore = useUserStore();

const currentPath = ref("");
const stackDepth = ref(0);
const logs = ref<{ time: string; label: string; detail: string }[]>([]);
const expandedGroups = ref<string[]>(["A"]);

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

const testToastDelay = () => {
  log("A2 延时 toast", "2s 后触发，期间可跳子页");
  setTimeout(() => {
    toast.info("延时 toast（应显示在触发页）");
    log("A2 已触发", `触发时所在页：${getCurrentPages().pop()?.route}`);
  }, 2000);
};

const testToastLong = () => {
  toast.show({ msg: "5s 长 toast", duration: 5000 });
  log("A3 长 toast", "已触发，立刻跳子页再返回，本页不应残留");
  setTimeout(() => uni.navigateTo({ url: "/pages-sub/test/stack" }), 300);
};

const testDialogAlert = () => {
  dialog.alert({
    title: "alert",
    msg: "只有一个确认按钮",
    success: (res) => log("B1 alert 确认", `action=${res.action}`),
    fail: (res) => log("B1 alert 失败", `action=${res.action}`),
  });
};

const testDialogConfirm = () => {
  dialog.confirm({
    title: "confirm",
    msg: "确认或取消都会写日志",
    success: (res) => log("B1 confirm 确认", `action=${res.action}`),
    fail: (res) => log("B1 confirm 取消", `action=${res.action}`),
  });
};

const testDialogPrompt = () => {
  dialog.prompt({
    title: "prompt",
    msg: "输入内容后确认",
    inputValue: "默认值",
    success: (res) => log("B1 prompt 确认", `action=${res.action} value=${res.value}`),
    fail: (res) => log("B1 prompt 取消", `action=${res.action}`),
  });
};

/** 链式弹窗：回调里再开一个，验证不会被回写清掉 */
const testDialogChain = () => {
  dialog.confirm({
    title: "第 1 个弹窗",
    msg: "点确认后应再弹出第 2 个",
    success: () => {
      log("B2 第 1 个已确认", "现在应弹出第 2 个");
      dialog.alert({
        title: "第 2 个弹窗",
        msg: "如果看到我，说明链式正常",
        success: () => log("B2 第 2 个已确认", "链式正常"),
      });
    },
    fail: () => log("B2 第 1 个被取消", "链式中断"),
  });
};

const testDialogJump = () => {
  dialog.alert({
    title: "不关弹窗",
    msg: "2s 后自动跳子页，返回时我应还在",
    success: () => log("B4 弹窗确认", "已交互"),
  });
  log("B4 弹窗已打开", "2s 后自动跳子页");
  setTimeout(() => uni.navigateTo({ url: "/pages-sub/test/stack" }), 2000);
};

const testLoadingSingle = () => {
  const token = loading.show("单个令牌 2s");
  log("C1 show", `token=${token} tokens=${loading.tokens.length}`);
  setTimeout(() => {
    loading.hide(token);
    log("C1 hide", `token=${token} tokens=${loading.tokens.length}`);
  }, 2000);
};

const testLoadingConcurrent = () => {
  const tokenA = loading.show("并发 A");
  const tokenB = loading.show("并发 B");
  log("C2 并发 show", `A=${tokenA} B=${tokenB} tokens=${loading.tokens.length}（应只有 1 个遮罩）`);

  setTimeout(() => {
    loading.hide(tokenA);
    log("C2 hide A", `tokens=${loading.tokens.length}（遮罩应仍在）`);
  }, 1500);

  setTimeout(() => {
    loading.hide(tokenB);
    log("C2 hide B", `tokens=${loading.tokens.length}（遮罩应关闭）`);
  }, 3500);
};

const testLoadingLeak = () => {
  loading.show("不 hide，直接跳子页");
  log("C3 show 后跳子页", "子页不应有遮罩（路由拦截器兜底 reset）");
  setTimeout(() => uni.navigateTo({ url: "/pages-sub/test/stack" }), 300);
};

const testLoadingStale = () => {
  const staleToken = loading.show("旧请求遮罩");
  log("C4 旧令牌", `staleToken=${staleToken}`);

  // 模拟路由切换把旧令牌清掉
  loading.reset();
  log("C4 已 reset", `tokens=${loading.tokens.length}`);

  const freshToken = loading.show("新请求遮罩");
  log("C4 新令牌", `freshToken=${freshToken} tokens=${loading.tokens.length}`);

  setTimeout(() => {
    loading.hide(staleToken);
    log("C4 旧令牌 hide", `tokens=${loading.tokens.length}（新遮罩应保持显示）`);
  }, 1200);

  setTimeout(() => {
    loading.hide(freshToken);
    log("C4 新令牌 hide", `tokens=${loading.tokens.length}（遮罩应关闭）`);
  }, 3000);
};

/** C5 可见遮罩示例：默认 loading 只有透明覆盖层，mask: true 时叠加深色遮罩 */
const testLoadingMask = () => {
  const token = loading.show({ msg: "可见遮罩 loading 2s", mask: true });
  log("C5 可见遮罩 show", `token=${token} tokens=${loading.tokens.length}`);
  setTimeout(() => {
    loading.hide(token);
    log("C5 可见遮罩 hide", `tokens=${loading.tokens.length}（遮罩应一起关闭）`);
  }, 2000);
};

const testRequestNormal = async () => {
  log("D1 开始", "默认带 loading");
  try {
    const res = await request<any>({ url: "/captchaImage", method: "GET" });
    log("D1 成功", `code=${res.code}`);
  } catch (error: any) {
    log("D1 失败", `code=${error?.code} isNetworkError=${isNetworkError(error)} msg=${error?.message}`);
  }
};

const testRequestSilent = async () => {
  log("D2 开始", "silent: true 只静默错误提示，loading 仍会显示");
  try {
    const res = await request<any>({ url: "/captchaImage", method: "GET", silent: true });
    log("D2 成功", `code=${res.code}`);
  } catch (error: any) {
    log("D2 失败", `code=${error?.code} isNetworkError=${isNetworkError(error)}（不应有错误 toast）`);
  }
};

const testRequestNoLoading = async () => {
  log("D3 开始", "showLoading: false，不应有遮罩");
  try {
    const res = await request<any>({ url: "/captchaImage", method: "GET", showLoading: false });
    log("D3 成功", `code=${res.code}`);
  } catch (error: any) {
    log("D3 失败", `code=${error?.code} isNetworkError=${isNetworkError(error)}`);
  }
};

const testRequestNetwork = async () => {
  log("D4 开始", "请求不可达域名");
  try {
    await request<any>({ url: "https://invalid.domain.test/api/ping", method: "GET", timeout: 3000 });
    log("D4 意外成功", "不应出现");
  } catch (error: any) {
    log(
      "D4 结果",
      `isNetworkError=${isNetworkError(error)}（应为 true） code=${error?.code}（应为 undefined）`,
    );
  }
};

const testRequestHttp = async () => {
  log("D5 开始", "请求不存在的路径，期望拿到 HTTP 状态码");
  try {
    await request<any>({ url: "/__not_exist__", method: "GET" });
    log("D5 意外成功", "不应出现");
  } catch (error: any) {
    log("D5 结果", `code=${error?.code} isNetworkError=${isNetworkError(error)} msg=${error?.message}`);
  }
};

const testRequestRetry = async () => {
  log("D6 开始", "retryCount: 2，观察是否重试 3 次");
  try {
    await request<any>({
      url: "https://invalid.domain.test/api/ping",
      method: "GET",
      timeout: 2000,
      retryCount: 2,
      retryDelay: 500,
    });
    log("D6 意外成功", "不应出现");
  } catch (error: any) {
    log("D6 结果", `isNetworkError=${isNetworkError(error)}（共尝试 3 次）`);
  }
};

const testVersion = () => {
  const version = getAppVersion();
  log("E1 getAppVersion", version ? `v${version}` : "空字符串（开发版 / 体验版 / 非小程序）");
};

const testCheckUpdate = () => {
  log("E2 checkAppUpdate", `调用前 checkingUpdate=${checkingUpdate.value}`);
  checkAppUpdate();
  log("E2 已调用", `checkingUpdate=${checkingUpdate.value}`);
};

const goStack = () => uni.navigateTo({ url: "/pages-sub/test/stack" });

const goNeedLogin = () => {
  log("F2 跳 needLogin", `token=${userStore.token ? "有" : "无"}`);
  uni.navigateTo({ url: "/pages-sub/test/need-login" });
};

const goNeedLoginTab = () => {
  log("F5 switchTab 到我的", `token=${userStore.token ? "有" : "无"}（会关掉本页）`);
  uni.switchTab({ url: "/pages/my/index" });
};

const testLoadingThenBlocked = () => {
  const token = loading.show("在途 loading");
  log("F3 show", `token=${token}，0.5s 后跳 needLogin 页`);
  setTimeout(() => {
    log("F3 跳转前", `tokens=${loading.tokens.length}`);
    uni.navigateTo({ url: "/pages-sub/test/need-login" });
    log("F3 跳转后", `tokens=${loading.tokens.length}（未登录被拦时，遮罩应仍在）`);
  }, 500);
  setTimeout(() => {
    loading.hide(token);
    log("F3 hide", `tokens=${loading.tokens.length}`);
  }, 3000);
};

const testNavigateBack = () => {
  log("F4 navigateBack", `当前栈深度 ${getCurrentPages().length}`);
  uni.navigateBack();
};

const testStorageSave = () => {
  saveRememberedUsername("test_user");
  log("G1 写入", "test_user");
};

const testStorageRead = () => {
  log("G2 读取", readRememberedUsername() || "（空）");
};

const testStorageClear = () => {
  clearRememberedUsername();
  log("G3 清除", "已清除");
};
</script>
