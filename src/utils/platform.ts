export const platform = __UNI_PLATFORM__;
export const isH5 = __UNI_PLATFORM__ === "h5";
export const isApp = __UNI_PLATFORM__ === "app";
export const isMp = __UNI_PLATFORM__.startsWith("mp-");
export const isMpWeixin = __UNI_PLATFORM__ === "mp-weixin";
export const isMpAlipay = __UNI_PLATFORM__ === "mp-alipay";
export const isMpToutiao = __UNI_PLATFORM__ === "mp-toutiao";

const PLATFORM = {
  platform,
  isH5,
  isApp,
  isMp,
  isMpWeixin,
  isMpAlipay,
  isMpToutiao,
};
export default PLATFORM;
