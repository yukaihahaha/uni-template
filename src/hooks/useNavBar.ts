/**
 * 自定义导航栏（navigationStyle: custom）时获取状态栏高度，
 * 用于页面顶部安全区留白，避免内容被状态栏遮挡。
 */
export function useNavBar() {
  // getWindowInfo 是新 API，旧基础库回退到 getSystemInfoSync
  const windowInfo =
    typeof uni.getWindowInfo === "function" ? uni.getWindowInfo() : uni.getSystemInfoSync();
  const statusBarHeight = windowInfo.statusBarHeight || 0;
  return {
    statusBarHeight,
    navStyle: `padding-top:${statusBarHeight}px`,
  };
}
