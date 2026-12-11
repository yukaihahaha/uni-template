/*
 * @Author: lyk 208004590@qq.com
 * @Date: 2026-12-09 16:29:00
 * @LastEditors: lyk 208004590@qq.com
 * @LastEditTime: 2026-12-11 08:57:39
 * @FilePath: \MtProject\plc项目\uni-template\src\config\share.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/** 页面级分享配置，可在 definePage({ share }) 或 useShare() 中覆盖默认值 */
export interface SharePageConfig {
  /** 分享标题，默认取页面 navigationBarTitleText */
  title?: string;
  /** 分享封面，默认取 SHARE_CONFIG.imageUrl；传空字符串时使用微信页面截图 */
  imageUrl?: string;
  /** 好友分享落地路径，默认当前页完整路径（含参数） */
  path?: string;
  /** 朋友圈分享参数，默认取当前页 query */
  query?: string;
}

/** 全局默认分享配置 */
export const SHARE_CONFIG = {
  /** 页面没有标题时的兜底标题 */
  title: import.meta.env.VITE_APP_TITLE,
  /** 默认封面，建议替换为 5:4 的品牌图（如 500x400） */
  imageUrl: "/static/app/icons/192x192.png",
};
