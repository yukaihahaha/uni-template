import { LOGIN_PAGE } from "@/config/auth";

/** 登录请求期间跳过 401 自动跳登录，避免密码错误被当成登录过期 */
let skipAuthRedirect = false;

/** 记住账号的本地缓存 key */
const REMEMBERED_USERNAME_KEY = "app_remembered_username";

export const setSkipAuthRedirect = (value: boolean) => {
  skipAuthRedirect = value;
};

export const isAuthRedirectSkipped = () => skipAuthRedirect;

/** 读取本地记住的账号 */
export const readRememberedUsername = () => {
  const value = uni.getStorageSync(REMEMBERED_USERNAME_KEY);
  return typeof value === "string" ? value : "";
};

/** 保存记住的账号 */
export const saveRememberedUsername = (username: string) => {
  uni.setStorageSync(REMEMBERED_USERNAME_KEY, username);
};

/** 清除记住的账号 */
export const clearRememberedUsername = () => {
  uni.removeStorageSync(REMEMBERED_USERNAME_KEY);
};

/**
 * 构造登录页地址，并携带登录成功后的回跳地址
 */
export const buildLoginUrl = (redirectUrl?: string) =>
  redirectUrl
    ? `${LOGIN_PAGE}?redirect=${encodeURIComponent(redirectUrl)}`
    : LOGIN_PAGE;
