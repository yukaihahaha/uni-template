import { useUserStore } from "@/store";
import { getUrlObj, needLoginPages } from "@/utils";
import { buildLoginUrl } from "@/utils/auth";

export const authMixin = {
  onLoad() {
    const userStore = useUserStore();
    const token = userStore.token;
    // 获取当前页面的完整路径
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    if (!currentPage) return;
    const currentRoute = (currentPage as any).$page?.fullPath || (currentPage as any)?.route || "";

    // 获取页面路径，去除查询参数，并统一成带前导斜杠的形式
    const { "path": routePath } = getUrlObj(currentRoute);
    const targetPath = routePath.startsWith("/") ? routePath : `/${routePath}`;

    // 判断当前页面是否需要登录（覆盖直接打开首屏、扫码进入等场景）
    const needAuth = needLoginPages.includes(targetPath);

    if (needAuth && !token) {
      // 统一成带前导斜杠的路径，保证登录页能正确回跳
      const redirectUrl = currentRoute.startsWith("/") ? currentRoute : `/${currentRoute}`;
      uni.reLaunch({ "url": buildLoginUrl(redirectUrl) });
    }
  },
};
