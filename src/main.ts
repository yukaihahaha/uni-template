import { createSSRApp } from "vue";
import App from "./App.vue";
import "virtual:uno.css";
import "@/styles/index.scss";
import store from "./store";
import {
  prototypeInterceptor,
  requestInterceptor,
  routeInterceptor,
} from "./interceptors";
import { authMixin } from "./mixins/authMixin";

export function createApp() {
  const app = createSSRApp(App);

  app.use(store);
  app.use(routeInterceptor);
  app.use(requestInterceptor);
  app.use(prototypeInterceptor);

  // 全局登录守卫：覆盖首屏直达、扫码进入等路由拦截覆盖不到的场景
  app.mixin(authMixin);

  // 这里可以添加其他插件或全局配置

  return {
    app,
  };
}
