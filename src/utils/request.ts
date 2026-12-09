import { isH5 } from "@/utils/platform";
import { useGlobalLoading, useGlobalToast } from "@/store";

interface RequestOptions<D = any> {
  url: string;
  method?: UniApp.RequestOptions["method"];
  data?: D;
  header?: Record<string, string>;
  timeout?: number;
  showLoading?: boolean;
  loadingTitle?: string;
  silent?: boolean;// 是否静默处理错误提示，默认 false
  retryCount?: number;// 重试次数，默认 0 不重试
  retryDelay?: number; // 重试间隔，默认 1000ms
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 开发环境 H5 走 Vite 代理，其它平台/生产环境直连后端地址
const BASE_URL = (
  import.meta.env.DEV && isH5
    ? import.meta.env.VITE_APP_PROXY_PREFIX
    : import.meta.env.VITE_SERVER_BASEURL
) || "";

/**
 * 拼接 URL，兼容绝对地址与 base 末尾斜杠
 */
const joinURL = (base: string, path: string) => {
  if (/^https?:\/\//i.test(path)) return path;
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
};

/** 网络层失败（超时、断网、域名解析失败等），页面可据此区分网络异常与业务失败 */
export const NETWORK_ERROR_MESSAGE = "网络异常，请稍后重试";

// 业务码与 HTTP 状态码统一挂在 error.code 上，便于调用方区分 401 等场景
type RequestError = Error & { code?: number; isNetworkError?: true };

const createError = (message: string, code?: number): RequestError => {
  const error = new Error(message) as RequestError;
  error.code = code;
  return error;
};

const createNetworkError = (): RequestError => {
  const error = createError(NETWORK_ERROR_MESSAGE);
  error.isNetworkError = true;
  return error;
};

/** 判断是否网络层失败，避免页面靠 message.includes("fail") 这类脆弱匹配 */
export const isNetworkError = (error: unknown) =>
  Boolean((error as { isNetworkError?: boolean } | null)?.isNetworkError);

// loading 的归属放在 useGlobalLoading 里：路由切换需要「关遮罩 + 清令牌」原子完成，
// 计数留在本模块会出现「新页面请求拿不到 loading」或「旧请求关掉新遮罩」的错位
const openLoading = (title: string) => useGlobalLoading().show(title);

const closeLoading = (token: number) => useGlobalLoading().hide(token);

function showError(message: string) {
  useGlobalToast().error(message);
}

const request = <T = any, D = any>(options: RequestOptions<D>): Promise<ApiResponse<T>> => {
  const {
    url,
    method = "GET",
    data,
    timeout = 10000,
    header = {},
    showLoading: needLoading = true,
    loadingTitle = "加载中...",
    silent = false,
    retryCount = 0,
    retryDelay = 1000,
  } = options;

  // 令牌按请求持有：路由切换 reset() 后，旧请求的归还会被安全丢弃
  let loadingToken = 0;
  if (needLoading) loadingToken = openLoading(loadingTitle);

  const attemptRequest = (retryLeft: number): Promise<ApiResponse<T>> => {
    return new Promise((resolve, reject) => {
      uni.request({
        url: joinURL(BASE_URL, url),
        method,
        // 泛型入参无法直接满足 uni.request 的 data 约束，这里按请求体原样透传
        data: data as UniApp.RequestOptions["data"],
        timeout,
        header: {
          "Content-Type": "application/json",
          ...header,
        },
        success: (res) => {
          const { statusCode } = res;
          const result = res.data as ApiResponse<T>;

          if (statusCode >= 200 && statusCode < 300) {
            const code = Number(result?.code);
            if (code === 200) {
              // 兼容业务字段位于顶层的返回结构，页面统一从 data 读取
              resolve({
                ...result,
                data: result?.data !== undefined ? result.data : result,
              } as ApiResponse<T>);
            } else {
              const message = result?.message || (result as { msg?: string })?.msg || "业务异常";
              // 业务 401 由请求拦截器统一提示并跳转登录
              if (!silent && code !== 401) showError(message);
              reject(createError(message, code));
            }
            return;
          }

          // 401/403 由请求拦截器统一处理，避免重复提示
          if (!silent && statusCode !== 401 && statusCode !== 403) {
            showError(`请求失败（${statusCode}）`);
          }
          reject(createError(`HTTP ${statusCode}`, statusCode));
        },
        fail: () => {
          // 网络异常才重试
          if (retryLeft > 0) {
            delay(retryDelay)
              .then(() => attemptRequest(retryLeft - 1))
              .then(resolve)
              .catch(reject);
          } else {
            if (!silent) showError(NETWORK_ERROR_MESSAGE);
            reject(createNetworkError());
          }
        },
      });
    });
  };

  const finish = () => {
    if (needLoading) closeLoading(loadingToken);
  };

  return attemptRequest(retryCount).then(
    (res) => {
      finish();
      return res;
    },
    (err) => {
      finish();
      throw err;
    },
  );
};

export default request;
