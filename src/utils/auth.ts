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
  try {
    const value = uni.getStorageSync(REMEMBERED_USERNAME_KEY);
    return typeof value === "string" ? value : "";
  } catch (error) {
    console.warn("[Auth] 读取账号缓存失败", error);
    return "";
  }
};

/** 保存记住的账号 */
export const saveRememberedUsername = (username: string) => {
  try {
    uni.setStorageSync(REMEMBERED_USERNAME_KEY, username);
  } catch (error) {
    // 缓存失败不影响登录流程
    console.warn("[Auth] 保存账号缓存失败", error);
  }
};

/** 清除记住的账号 */
export const clearRememberedUsername = () => {
  try {
    uni.removeStorageSync(REMEMBERED_USERNAME_KEY);
  } catch (error) {
    console.warn("[Auth] 清除账号缓存失败", error);
  }
};

/**
 * 构造登录页地址，并携带登录成功后的回跳地址
 */
export const buildLoginUrl = (redirectUrl?: string) =>
  redirectUrl
    ? `${LOGIN_PAGE}?redirect=${encodeURIComponent(redirectUrl)}`
    : LOGIN_PAGE;
