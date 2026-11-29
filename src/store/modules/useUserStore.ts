// store/modules/useUserStore.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';
import request from '@/utils/request';
import { LOGIN_PAGE } from '@/config/auth';
import { setSkipAuthRedirect } from '@/utils/auth';

interface UserInfo {
  name: string;
  avatar?: string;
}

export const useUserStore = defineStore(
  'user',
  () => {
    /** 用户信息 */
    const userInfo = ref<UserInfo | null>(null);

    /** Token */
    const token = ref('');

    /** 设置用户信息 */
    const setUserInfo = (val: UserInfo) => {
      userInfo.value = val;
    };

    /** 设置 Token */
    const setToken = (val: string) => {
      token.value = val;
    };

    /** 清除用户信息和 Token */
    const removeUserInfo = () => {
      userInfo.value = null;
      token.value = '';
    };

    /** 登录 */
    const login = async (data: { username: string; password: string }) => {
      // 登录请求返回 401 时表示账号密码错误，不应触发“登录过期”跳转
      setSkipAuthRedirect(true);
      try {
        const res = await request<{ token: string }>({
          url: '/login',
          method: 'POST',
          data,
          showLoading: true,
        });
        setToken(res.data.token);

        try {
          await getUserInfo();
        } catch (error) {
          // 用户信息获取失败时回滚 token，保证登录状态原子性
          removeUserInfo();
          throw error;
        }
      } finally {
        setSkipAuthRedirect(false);
      }
    };

    /** 获取用户信息（Authorization 由请求拦截器统一注入） */
    const getUserInfo = async () => {
      const res = await request<UserInfo>({
        url: '/user/info',
        method: 'GET',
        showLoading: false,
      });
      setUserInfo(res.data);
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
        });
      } catch {
        // 忽略退出接口错误，本地状态仍需清理
      } finally {
        setSkipAuthRedirect(false);
        removeUserInfo();
        uni.reLaunch({ url: LOGIN_PAGE });
      }
    };

    return {
      userInfo,
      token,
      setUserInfo,
      setToken,
      removeUserInfo,
      login,
      getUserInfo,
      logout,
    };
  },
  {
    persist: true, // 开启持久化
  },
);
