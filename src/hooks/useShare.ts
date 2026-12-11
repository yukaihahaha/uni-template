import { getCurrentInstance } from "vue";
import type { SharePageConfig } from "@/config/share";
import { setShareOverride } from "@/utils/share";

/**
 * 页面内动态覆盖分享配置，优先级高于 definePage({ share })。
 * 仅在页面 setup 中调用生效；配置函数在分享时执行，可返回最新数据。
 */
export function useShare(getConfig: () => SharePageConfig) {
  const proxy = getCurrentInstance()?.proxy;
  if (proxy) setShareOverride(proxy, getConfig);
}
