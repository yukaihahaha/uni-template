import { useGlobalLoading, useUserStore } from "@/store";
import { LOGIN_PAGE } from "@/config/auth";
import { needLoginPages, getUrlObj } from "@/utils";
import { buildLoginUrl } from "@/utils/auth";

type NavigateOptions =
  | UniApp.NavigateToOptions
  | UniApp.RedirectToOptions
  | UniApp.SwitchTabOptions
  | UniApp.ReLaunchOptions
  | UniApp.NavigateBackOptions;

const navigateInterceptor = {
  invoke(options: NavigateOptions) {
    const userStore = useUserStore();
    const token = userStore.token;
    const url = "url" in options && options.url ? String(options.url) : "";

    if (url) {
      // 获取页面路径，去除查询参数，并统一成带前导斜杠的形式
      const { "path": routePath } = getUrlObj(url);
      const targetPath = routePath.startsWith("/") ? routePath : `/${routePath}`;

      // 判断是否是需要登录的页面
      const needAuth = needLoginPages.includes(targetPath);

      if (needAuth && !token) {
        const currentRoute = getCurrentPages().pop()?.route;
        // 已经在登录页时不再重复打开登录页
        if (currentRoute && `/${currentRoute}` === LOGIN_PAGE) {
          return false;
        }

        // 未登录时跳转登录页，并带上回跳地址
        const redirectUrl = url.startsWith("/") ? url : `/${url}`;
        uni.navigateTo({ "url": buildLoginUrl(redirectUrl) });

        return false; // 阻止本次跳转
      }
    }

    // 跳转确实会发生时，才兜底关闭全局 loading：遮罩不会随页面销毁自动清理，
    // 不关会把上一页的遮罩带到新页面。用 reset 而不是只关遮罩：
    // 请求可能还在飞行中，令牌不清零会让新页面的请求拿不到 loading。
    // 放在鉴权之后，避免被拦截的跳转把当前页仍在途的遮罩提前清掉。
    useGlobalLoading().reset();
  },
};

export const routeInterceptor = {
  install() {
    uni.addInterceptor("navigateTo", navigateInterceptor);
    uni.addInterceptor("redirectTo", navigateInterceptor);
    uni.addInterceptor("switchTab", navigateInterceptor);
    uni.addInterceptor("reLaunch", navigateInterceptor);
    // navigateBack 没有 url：跳过鉴权后直接走 loading 兜底
    uni.addInterceptor("navigateBack", navigateInterceptor);
  },
};
