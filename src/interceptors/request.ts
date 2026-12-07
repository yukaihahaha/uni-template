import qs from 'qs';
import { useUserStore } from '@/store';
import { LOGIN_PAGE } from '@/config/auth';
import { platform } from '@/utils/platform';
import { buildLoginUrl, isAuthRedirectSkipped } from '@/utils/auth';

// 防止重复的登录重定向
let isRedirectingToLogin = false;

const httpInterceptor = {
  invoke(
    options: (UniApp.RequestOptions | UniApp.UploadFileOption) & {
      query?: Record<string, any>;
    },
  ) {
    // 接口请求支持通过 query 参数配置 queryString
    if (options.query) {
      const queryStr = qs.stringify(options.query);
      options.url += options.url.includes('?') ? `&${queryStr}` : `?${queryStr}`;
    }

    const userStore = useUserStore();
    const headers: Record<string, string> = {
      platform, // 所在平台信息
      ...(options.header as Record<string, string> | undefined),
    };

    // 未显式传递 Authorization 时，自动补上 Bearer Token
    if (userStore.token && !headers.Authorization) {
      headers.Authorization = `Bearer ${userStore.token}`;
    }

    options.header = headers;
  },

  fail(err: any) {
    // 网络错误由 request 工具统一提示，这里只记录日志，避免重复 toast
    console.warn('请求被拦截或配置失败:', err);
  },

  complete(response: UniApp.RequestSuccessCallbackResult) {
    const { statusCode } = response;
    const body = response.data as { code?: number | string } | undefined;
    const businessCode = Number(body?.code);
    // 部分后端会返回 HTTP 200 + body.code=401
    const unauthorized = statusCode === 401 || businessCode === 401;

    // 401：登录过期，清理状态并跳转登录页；登录请求本身失败时不跳转
    if (unauthorized && !isRedirectingToLogin && !isAuthRedirectSkipped()) {
      const currentPage = getCurrentPages().pop() as any;
      const currentRoute = currentPage?.route;
      // 已经在登录页时不再重复跳转
      if (currentRoute && `/${currentRoute}` === LOGIN_PAGE) {
        return;
      }

      // 记录当前完整路径，重新登录后回到原页面
      const rawPath = currentPage?.$page?.fullPath || currentRoute || '';
      const currentFullPath = rawPath && !rawPath.startsWith('/') ? `/${rawPath}` : rawPath;
      isRedirectingToLogin = true;

      // 先关闭 loading，避免提示被 hideLoading 一并关掉
      uni.hideLoading();
      setTimeout(() => {
        uni.showToast({
          title: '登录已过期，请重新登录',
          icon: 'none',
          duration: 1500,
        });
      }, 0);

      setTimeout(() => {
        const userStore = useUserStore();
        userStore.clearAuth();

        // 用户已手动回到登录页时不再重复 reLaunch
        const route = getCurrentPages().pop()?.route;
        if (route && `/${route}` === LOGIN_PAGE) {
          isRedirectingToLogin = false;
          return;
        }

        uni.reLaunch({
          url: buildLoginUrl(currentFullPath),
          complete: () => {
            isRedirectingToLogin = false;
          },
        });
      }, 1500);
      return;
    }

    // 403：仅提示无权限，不跳转登录
    if (statusCode === 403) {
      // 先关闭 loading，避免提示被 hideLoading 一并关掉
      uni.hideLoading();
      setTimeout(() => {
        uni.showToast({
          title: '无权限访问',
          icon: 'none',
          duration: 2000,
        });
      }, 0);
    }
  },
};

// 拦截器安装方法
export const requestInterceptor = {
  install() {
    // 请求拦截器（request、uploadFile）
    uni.addInterceptor('request', httpInterceptor);
    uni.addInterceptor('uploadFile', httpInterceptor);
  },
};
