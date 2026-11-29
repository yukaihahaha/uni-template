import { createPinia } from 'pinia';
import { createPersistedState } from 'pinia-plugin-persistedstate'; // 数据持久化

const store = createPinia();
store.use(
  createPersistedState({
    storage: {
      getItem: (key) => uni.getStorageSync(key) || null,
      setItem: (key, value) => uni.setStorageSync(key, value),
    },
  }),
);

export default store;

// 模块统一导出
export * from './modules/useCountStore';
export * from './modules/useGlobalDialog';
export * from './modules/useGlobalLoading';
export * from './modules/useGlobalToast';
export * from './modules/useUserStore';
