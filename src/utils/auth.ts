import { LOGIN_PAGE } from "@/config/auth";

/** 登录请求期间跳过 401 自动跳登录，避免密码错误被当成登录过期 */
let skipAuthRedirect = false;

export const setSkipAuthRedirect = (value: boolean) => {
  skipAuthRedirect = value;
};

export const isAuthRedirectSkipped = () => skipAuthRedirect;

/**
 * 构造登录页地址，并携带登录成功后的回跳地址
 */
export const buildLoginUrl = (redirectUrl?: string) =>
  redirectUrl
    ? `${LOGIN_PAGE}?redirect=${encodeURIComponent(redirectUrl)}`
    : LOGIN_PAGE;
