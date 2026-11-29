/*
 * @Author: lyk 208004590@qq.com
 * @Date: 2026-11-29 15:52:32
 * @LastEditors: lyk 208004590@qq.com
 * @LastEditTime: 2026-11-29 16:56:03
 * @FilePath: \plc项目\uni-template\src\config\auth.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 登录拦截策略：
 * - partial：按页面 definePage({ needLogin: true }) 拦截，适合只有部分页面需要登录
 * - all：全站登录，仅 AUTH_WHITELIST 中的页面放行
 *
 * 后续开发时只需要改这里的 AUTH_MODE 即可切换策略。
 */
export const AUTH_MODE: "partial" | "all" = "partial";

/** 登录页路径 */
export const LOGIN_PAGE = "/pages/login/index";

/** 全站登录模式下无需登录的白名单 */
export const AUTH_WHITELIST: string[] = [LOGIN_PAGE];
