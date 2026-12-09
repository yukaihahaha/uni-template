// store/modules/useUserStore.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';
import request from '@/utils/request';
import { LOGIN_PAGE } from '@/config/auth';
import { setSkipAuthRedirect } from '@/utils/auth';

export const useUserStore = defineStore(
  'user',
  () => {
    /** Token */
    const token = ref('');

    /** 设置 Token */
    const setToken = (val: string) => {
      token.value = val;
    };

    /** 清除登录态 */
    const clearAuth = () => {
      token.value = '';
    };

    /** 登录：只负责拿 token */
    const login = async (data: { username: string; password: string }) => {
      // 登录请求返回 401 时表示账号密码错误，不应触发“登录过期”跳转
      setSkipAuthRedirect(true);
      try {
        const res = await request<{ token: string }>({
          url: '/login',
          method: 'POST',
          data,
          // 登录页按钮已有 loading，避免再弹全局 loading
          showLoading: false,
        });
        setToken(res.data.token);
      } finally {
        setSkipAuthRedirect(false);
      }
    };

    /** 退出登录 */
    const logout = async () => {
      // 退出接口自身返回 401 时，不再触发全局“登录过期”跳转，由这里统一处理
      setSkipAuthRedirect(true);
      try {
        await request({
          url: '/logout',
          method: 'POST',
          showLoading: false,
          silent: true,
          // 退出接口不需要等满默认 10s：弱网下会让按钮 loading 卡很久，超时后仍会清理本地登录态
          timeout: 3000,
        });
      } catch {
        // 忽略退出接口错误，本地状态仍需清理
      } finally {
        setSkipAuthRedirect(false);
        clearAuth();
        uni.reLaunch({ url: LOGIN_PAGE });
      }
    };

    return {
      token,
      setToken,
      clearAuth,
      login,
      logout,
    };
  },
  {
    persist: true, // 开启持久化
  },
);
