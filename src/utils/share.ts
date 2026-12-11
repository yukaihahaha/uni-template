import pagesConfig from "@/pages.json";
import type { SharePageConfig } from "@/config/share";
import { SHARE_CONFIG } from "@/config/share";
import { getUrlObj } from "@/utils";

interface PageConfig {
  path: string;
  style?: { navigationBarTitleText?: string };
  share?: SharePageConfig;
}

interface SubPackageConfig {
  root: string;
  pages: PageConfig[];
}

export interface ShareInfo {
  title: string;
  imageUrl: string;
  path: string;
  query: string;
}

export interface ShareAppMessagePayload {
  title: string;
  path: string;
  imageUrl?: string;
}

export interface ShareTimelinePayload {
  title: string;
  query: string;
  imageUrl?: string;
}

const { pages = [], subPackages = [] } = pagesConfig as unknown as {
  pages?: PageConfig[];
  subPackages?: SubPackageConfig[];
};

const normalizePath = (path: string) => (path.startsWith("/") ? path : `/${path}`);

// path -> 页面配置，用于读取页面标题和 definePage({ share })
const pageConfigMap = new Map<string, PageConfig>();
pages.forEach((page) => {
  pageConfigMap.set(normalizePath(page.path), page);
});
subPackages.forEach(({ root, pages: subPages }) => {
  subPages.forEach((page) => {
    pageConfigMap.set(normalizePath(`${root}/${page.path}`), page);
  });
});

/** 当前页完整路径（带参数），用于好友分享落地 */
const getCurrentFullPath = () => {
  const stack = getCurrentPages();
  const currentPage = stack[stack.length - 1] as any;
  const fullPath = currentPage?.$page?.fullPath || currentPage?.route || "";
  return fullPath ? normalizePath(fullPath) : "";
};

/** 合并默认配置、definePage 静态配置和 useShare 动态配置 */
export const resolveShareInfo = (override?: SharePageConfig): ShareInfo => {
  const fullPath = getCurrentFullPath();
  const { path: routePath } = getUrlObj(fullPath);
  const pageConfig = pageConfigMap.get(routePath);
  const pageShare = pageConfig?.share || {};

  return {
    title:
      override?.title ||
      pageShare.title ||
      pageConfig?.style?.navigationBarTitleText ||
      SHARE_CONFIG.title,
    imageUrl: override?.imageUrl ?? pageShare.imageUrl ?? SHARE_CONFIG.imageUrl,
    path: override?.path || pageShare.path || fullPath,
    query: override?.query ?? pageShare.query ?? (fullPath.split("?")[1] || ""),
  };
};

export const buildShareAppMessage = (override?: SharePageConfig): ShareAppMessagePayload => {
  const { title, path, imageUrl } = resolveShareInfo(override);
  return { title, path, imageUrl };
};

export const buildShareTimeline = (override?: SharePageConfig): ShareTimelinePayload => {
  const { title, query, imageUrl } = resolveShareInfo(override);
  return { title, query, imageUrl };
};

// 动态分享配置：key 为页面实例，页面销毁后自动回收
const shareOverrides = new WeakMap<object, () => SharePageConfig>();

export const setShareOverride = (target: object, getConfig: () => SharePageConfig) => {
  shareOverrides.set(target, getConfig);
};

export const getShareOverride = (target?: object) => {
  return target ? shareOverrides.get(target)?.() : undefined;
};
