/**
 * 返回上一页；当前已是栈底时回到 fallbackUrl，
 * 避免从分享、扫码等直达场景进入详情页后无法返回。
 */
export const goBack = (fallbackUrl?: string) => {
  if (getCurrentPages().length > 1) {
    uni.navigateBack();
    return;
  }
  if (fallbackUrl) {
    uni.reLaunch({ url: fallbackUrl });
  }
};
