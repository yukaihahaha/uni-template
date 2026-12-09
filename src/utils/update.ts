/**
 * 小程序版本更新（基于 uni.getUpdateManager）
 *
 * - 冷启动时微信会自动检查并下载新版本，下载完成后弹窗强制更新（setupAppUpdate）
 * - 页面可调用 checkAppUpdate 手动触发检查，发现新版本后同样强制更新
 *
 * 注意：applyUpdate() 只有在新版本下载完成（onUpdateReady）后调用才生效，
 * 因此这里用模块级状态记住「已下载完成」，手动检查时可直接复用。
 */

import { ref } from "vue";
import { useGlobalToast } from "@/store";

interface AppUpdateManager {
  onCheckForUpdate(callback: (result: { hasUpdate: boolean }) => void): void;
  onUpdateReady(callback: () => void): void;
  onUpdateFailed(callback: (result: unknown) => void): void;
  applyUpdate(): void;
  /** 微信基础库 2.21.0+ 才支持主动检查，旧版本只能依赖冷启动自动检查 */
  checkForUpdate?: () => void;
}

/** 手动检查的超时兜底时间（毫秒），避免状态一直停在「检查中」 */
const CHECK_TIMEOUT = 10000;
/** 发现新版本后等待下载完成的兜底时间（毫秒），弱网大包不会一直无反馈 */
const DOWNLOAD_TIMEOUT = 120000;

let manager: AppUpdateManager | null = null;
let initialized = false;
/** 新版本已下载完成，可随时 applyUpdate */
let updateReady = false;
/** 是否有手动检查正在进行中 */
let manualChecking = false;
let checkTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * 手动检查进行中（含新版本下载中），页面据此展示状态。
 * 不占用全局 loading：请求层已有令牌管理的 loading，叠加会出现遮罩被提前关掉。
 */
export const checkingUpdate = ref(false);

const clearTimer = () => {
  if (!checkTimer) return;
  clearTimeout(checkTimer);
  checkTimer = null;
};

const getManager = (): AppUpdateManager | null => {
  if (manager) return manager;
  if (typeof uni.getUpdateManager !== 'function') return null;
  try {
    manager = uni.getUpdateManager() as unknown as AppUpdateManager;
  } catch (error) {
    console.error('[update] 获取版本更新管理器失败', error);
    manager = null;
  }
  return manager;
};

/**
 * 强制更新弹窗：只保留「立即更新」，点击后重启小程序应用新版本。
 * 刻意保留原生 uni.showModal：冷启动下载完成时可能还没有任何页面，
 * 全局 dialog 实例挂在 App 根组件上，此时 store 变化没人监听，弹窗会直接丢掉。
 */
const showForceUpdateModal = () => {
  clearTimer();
  manualChecking = false;
  checkingUpdate.value = false;
  uni.showModal({
    title: '发现新版本',
    content: '小程序已发布新版本，请立即更新后继续使用。',
    showCancel: false,
    confirmText: '立即更新',
    success: ({ confirm }) => {
      if (confirm) manager?.applyUpdate();
    },
  });
};

/** 结束手动检查并给出结果提示（手动检查由页面触发，此时页面已存在，走全局 toast） */
const finishManual = (title: string, tone: "info" | "warning" = "info") => {
  clearTimer();
  manualChecking = false;
  checkingUpdate.value = false;
  const toast = useGlobalToast();
  if (tone === "warning") toast.warning(title);
  else toast.info(title);
};

/**
 * 注册版本更新监听，建议在 App.vue 的 onLaunch 中调用一次
 * 冷启动时微信会自动检查新版本，下载完成后弹窗强制更新
 */
export function setupAppUpdate() {
  const current = getManager();
  if (!current || initialized) return;
  initialized = true;

  current.onCheckForUpdate((res) => {
    if (updateReady) {
      showForceUpdateModal();
      return;
    }
    if (!res?.hasUpdate) {
      if (manualChecking) finishManual('当前已是最新版本');
      return;
    }
    // 有新版本时微信会自动下载，等待 onUpdateReady 回调；
    // 换成下载阶段的兜底超时，避免沿用 10s 的检查超时先报「检查超时」
    if (manualChecking) {
      clearTimer();
      checkTimer = setTimeout(() => {
        if (manualChecking) finishManual('新版本下载超时，请退出小程序后重新进入', 'warning');
      }, DOWNLOAD_TIMEOUT);
    }
  });

  current.onUpdateReady(() => {
    updateReady = true;
    showForceUpdateModal();
  });

  current.onUpdateFailed(() => {
    updateReady = false;
    if (manualChecking) finishManual('新版本下载失败，请稍后重试', 'warning');
    // 冷启动自动下载失败时可能还没有任何页面，全局 toast 实例尚未挂载，保留原生提示
    else uni.showToast({ title: '新版本下载失败', icon: 'none' });
  });
}

/**
 * 手动检查更新（页面入口调用）
 * - 已有下载完成的新版本：直接弹窗强制更新
 * - 发现新版本：等待下载完成后弹窗强制更新
 * - 无新版本：提示当前已是最新版本
 */
export function checkAppUpdate() {
  setupAppUpdate();
  const current = manager;
  if (!current) {
    useGlobalToast().warning('当前环境不支持版本更新');
    return;
  }
  if (updateReady) {
    showForceUpdateModal();
    return;
  }
  if (typeof current.checkForUpdate !== 'function') {
    useGlobalToast().info('请退出小程序后重新进入以完成更新');
    return;
  }

  // 重入守卫：微信对主动检查有频率限制，重复触发可能收不到回调而白等超时
  if (manualChecking) return;

  manualChecking = true;
  checkingUpdate.value = true;
  clearTimer();
  checkTimer = setTimeout(() => {
    if (manualChecking) finishManual('检查超时，请稍后重试', 'warning');
  }, CHECK_TIMEOUT);
  current.checkForUpdate();
}

/**
 * 获取当前小程序线上版本号
 * 开发版 / 体验版取不到版本号时返回空字符串
 */
export function getAppVersion(): string {
  try {
    const info = (uni as unknown as { getAccountInfoSync?: () => any }).getAccountInfoSync?.();
    return (info?.miniProgram?.version as string) || '';
  } catch (error) {
    console.error('[update] 获取版本号失败', error);
    return '';
  }
}
