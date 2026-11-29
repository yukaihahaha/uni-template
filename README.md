<p align="center">
  <img width="160" src="./src/static/images/niwo.jpg" />
</p>

# uni-template

基于 **uni-app + Vue 3** 的移动端开发模板，集成 Wot UI v2、Pinia 持久化、UnoCSS、uni-helper 插件体系、`@uni-ku/root` 全局根组件与微信小程序分包优化，并内置「部分页面登录 / 全站登录」两种鉴权策略。

## 技术栈

| 类别 | 方案 |
| --- | --- |
| 框架 | uni-app（Vue 3）+ Vite 6 |
| UI | Wot UI v2（`@wot-ui/ui`） |
| 状态管理 | Pinia 4 + `pinia-plugin-persistedstate` |
| 样式 | UnoCSS 66 + `@uni-helper/unocss-preset-uni` |
| 路由/页面 | `@uni-helper/vite-plugin-uni-pages`（`definePage` 宏） |
| 类型 | TypeScript 6 + vue-tsc 3 |
| 请求 | 基于 `uni.request` 封装的请求层 + 拦截器 |
| 全局根组件 | `@uni-ku/root`（`src/App.ku.vue`） |
| 分包优化 | `@uni-ku/bundle-optimizer`（微信小程序） |
| 图表 | ECharts 6 + `uni-echarts`（已安装，暂未接入页面） |
| 其他 | z-paging、qs、vue-i18n（依赖保留，暂未启用） |

## 环境要求

- **Node.js >= 22.22.2**（推荐 Node 24 LTS）
- **pnpm >= 10**（当前使用 pnpm 12）
- HBuilderX（仅 App 打包需要，建议使用最新版）
- 微信开发者工具（小程序调试）

> 最新版 uni-helper 插件要求 Node ^22.22.2 或 24 LTS，Node 22.4 等旧版本会不满足 engines。

## 快速开始

```bash
# 安装依赖
pnpm install

# H5 开发
pnpm dev:h5

# 微信小程序开发
pnpm dev:mp-weixin

# 类型检查
pnpm type-check

# 生产构建
pnpm build:h5
pnpm build:mp-weixin
```

H5 端口取 `env/.env` 里的 `VITE_APP_PORT`，启动后访问对应地址即可。

## 目录结构

```text
src/
├── apis/                 # 接口分层占位目录（可按业务补充）
├── components/           # 全局组件：GlobalToast / GlobalLoading / GlobalDialog / PrivacyPopup
├── config/
│   └── auth.ts           # 登录策略配置
├── hooks/
│   └── useRequest.ts     # 可选的请求 Hook
├── interceptors/         # 路由、请求、原型拦截器
├── layouts/              # default / tabbar 布局
├── mixins/
│   └── authMixin.ts      # 全局登录守卫
├── pages/                # 主包页面
├── pages-sub/            # 分包页面
├── static/               # 静态资源
├── store/
│   └── modules/          # 业务 store 与全局弹层 store
├── style/                # 全局样式、Wot 主题变量
├── types/                # 自动生成的类型声明
├── utils/                # 请求、路由、平台、工具函数
├── App.ku.vue            # @uni-ku/root 全局根组件
├── App.vue
├── main.ts
├── manifest.json         # 由 manifest.config.ts 生成
└── pages.json            # 由 uni-pages 生成
```

`src/types/*.d.ts`、`src/pages.json`、`src/manifest.json`、`src/uni-layouts.d.ts` 都是构建时自动生成的文件，一般不要手动修改。

## 登录鉴权

### 切换策略

统一在 [src/config/auth.ts](./src/config/auth.ts) 配置：

```ts
export const AUTH_MODE: "partial" | "all" = "partial";

export const LOGIN_PAGE = "/pages/login/index";

/** 全站登录模式下无需登录的白名单 */
export const AUTH_WHITELIST: string[] = [LOGIN_PAGE];
```

- `partial`：部分页面登录，按页面 `needLogin` 拦截
- `all`：全站登录，只放行 `AUTH_WHITELIST` 中的页面

### 部分页面登录

在需要登录的页面 `definePage` 中加 `needLogin: true`：

```ts
definePage({
  needLogin: true,
  layout: "default",
  name: "My",
  style: {
    navigationBarTitleText: "My",
  },
});
```

`src/pages/my/index.vue` 已经作为示例开启。未登录直接打开该页面，或点击 My 标签，都会被送到登录页。

### 全站登录

把 `AUTH_MODE` 改成 `"all"` 即可。注册页、协议页等公开页面加入 `AUTH_WHITELIST`。

### 拦截链路

- **路由跳转**：`src/interceptors/route.ts` 拦截 `navigateTo / redirectTo / switchTab / reLaunch`
- **首屏直达**：`src/mixins/authMixin.ts` 已在 `main.ts` 全局注册，覆盖直接打开页面、扫码进入等路由拦截覆盖不到的场景
- **请求兜底**：`src/interceptors/request.ts` 收到 401 时清理登录状态并跳登录页；403 只提示无权限
- **登录回跳**：登录页会读取 `?redirect=`，登录成功后 `reLaunch` 回原页面
- **退出登录**：清理本地状态后 `reLaunch` 到 `LOGIN_PAGE`，从 tabBar 页面退出也能正常回到登录页

### 登录接口约定

Store 中的默认约定如下：

```text
POST /login          { username, password }  -> { code: 200, data: { token } }
GET  /user/info                              -> { code: 200, data: { name, avatar? } }
POST /logout
```

如果你的后端字段不同，修改 `src/store/modules/useUserStore.ts` 即可。

> 接口成功码当前统一为 **200**。如果后端使用 0，请同时修改：
> - `src/utils/request.ts` 的 `Number(result?.code) === 200`
> - `src/hooks/useRequest.ts` 的 `res.code === 200`

## 请求层

- 开发环境 H5 自动走 Vite 代理：请求 `/api/xxx`，代理去掉 `/api` 后转发到 `VITE_SERVER_BASEURL`
- 生产环境 / 小程序 / App 直连 `VITE_SERVER_BASEURL`
- 因此业务接口路径 **不要带 `/api`**，例如 `/login`、`/user/info`
- 自动附带 `Authorization: Bearer <token>`
- 支持 loading 计数、网络失败重试、统一错误提示
- 支持 `silent: true` 静默模式，退出登录等场景不弹错误提示
- 登录接口自身返回 401 时不会触发“登录过期”跳转，而是由登录页提示账号密码错误

请求配置在 `src/utils/request.ts`，拦截器在 `src/interceptors/request.ts`。

## 页面开发

### 新增页面

直接创建 `src/pages/xxx/index.vue`，使用 `definePage` 宏声明页面配置：

```ts
definePage({
  // type: "home" 仅首页需要
  layout: "default",
  name: "Xxx",
  needLogin: false,
  style: {
    navigationBarTitleText: "Xxx",
  },
});
```

> uni-pages 0.4+ 已移除 `<route>` 块，不要再用 `<route lang="json5">`，统一使用 `definePage`。

### 分包

分包目录为 `src/pages-sub`，在 `vite.config.mts` 的 `UniPages` 中配置：

```ts
UniPages({
  subPackages: ["src/pages-sub"],
});
```

### 布局

`src/layouts/default.vue` 和 `src/layouts/tabbar.vue` 通过 `definePage({ layout: "default" })` 使用。

### Wot UI 组件

组件通过 `WotV2Resolver` 自动导入，直接在模板中使用即可：

```vue
<wd-button type="primary" icon="plus">新增</wd-button>
<wd-input v-model="value" placeholder="请输入" />
```

Toast / Dialog / Loading 已经全局挂在 `src/App.ku.vue`，页面里不需要再放 `<wd-toast />` / `<wd-dialog />`：

```ts
import { useGlobalDialog, useGlobalLoading, useGlobalToast } from "@/store";

const toast = useGlobalToast();
toast.success("保存成功");

const loading = useGlobalLoading();
loading.loading("提交中...");
loading.close();

const dialog = useGlobalDialog();
dialog.confirm({
  title: "提示",
  msg: "确定删除吗？",
  success: () => {
    // 确认
  },
  fail: () => {
    // 取消
  },
});
```

如果只是页面内临时使用，也可以继续用 `useToast()` / `useDialog()`，但需要在当前页面放置对应的 `<wd-toast />` / `<wd-dialog />`。项目内推荐统一使用全局版本。

## 全局根组件与微信隐私弹窗

`@uni-ku/root` 提供 `src/App.ku.vue`，所有页面都会包在 `wd-config-provider` 中，并统一挂载全局弹层：

- `GlobalToast`：`useGlobalToast()`
- `GlobalLoading`：`useGlobalLoading()`
- `GlobalDialog`：`useGlobalDialog()`
- `PrivacyPopup`：仅微信小程序，配合 `manifest.config.ts` 的 `__usePrivacyCheck__: true` 使用

微信隐私弹窗要真正触发，还需要在小程序后台配置「用户隐私保护指引」。

## 小程序分包优化

已接入 `@uni-ku/bundle-optimizer`，并在 `manifest.config.ts` 开启 `mp-weixin.optimization.subPackages`。构建日志会显示：

```text
uni-ku:bundle-optimizer [INFO] [optimization] 分包优化开启状态: true
```

注意：

- 只对微信小程序生效，App 平台不支持
- 异步组件使用 `componentPlaceholder`，不要用 `import('./Xxx.vue')` 动态导入 Vue 文件
- 构建后建议用微信开发者工具的「代码依赖分析」确认主包体积

## 样式

- 使用 UnoCSS，class 直接写在模板里
- 单位换算由 `presetUni` 处理，小程序端默认转换为 rpx
- 未开启 attributify，避免与 Wot 组件同名属性冲突
- 当前只保留一套亮色主题，不启用暗黑模式/主题切换
- 主题主色统一在 `src/style/index.scss` 顶部的 `$primary-color` 修改
- 10 级色阶会由主色自动生成，Wot UI 组件、UnoCSS `text-primary` / `bg-primary` 会一起生效
- 原生 tabBar 不支持 CSS 变量，`pages.config.mts` 会从同一个 `$primary-color` 读取选中色，无需改两处

```scss
$primary-color: #0957de;
```

UnoCSS 的 `primary` 映射到了 `--wot-primary-6`，可以直接使用 `text-primary`、`bg-primary`。

## 环境变量

环境文件位于 `env/`：

- `env/.env`：公共配置
- `env/.env.development`：开发环境覆盖
- `env/.env.production`：生产环境覆盖
- `env/.env.test`：测试环境覆盖

常用变量：

```env
VITE_APP_TITLE = 'uni-template'
VITE_APP_PORT = 8888
VITE_SERVER_BASEURL = 'https://example.com/api-base'
VITE_APP_PROXY_PREFIX = '/api'
VITE_DELETE_CONSOLE = true
VITE_SHOW_SOURCEMAP = false
VITE_FALLBACK_LOCALE = 'zh-Hans'
```

## IDE 配置

- 必须使用 **Vue - Official（Volar）**
- **不要同时启用 Vetur**，否则 `definePage`、`ref`、`onLoad` 会出现误报红线
- 建议把 `uni-template` 文件夹直接作为工作区打开，这样 `tsconfig.json` 和 `.vscode/settings.json` 才会生效
- 出现类型红线时，执行 `Ctrl + Shift + P` → `TypeScript: Restart TS Server`，或重启窗口

## 构建与发布

```bash
pnpm build:h5          # 产物：dist/build/h5
pnpm build:mp-weixin   # 产物：dist/build/mp-weixin
```

小程序：用微信开发者工具导入 `dist/build/mp-weixin`。项目已开启微信小程序分包优化。

App：使用 HBuilderX 导入项目后打包。正式发布前请检查 `manifest.config.ts` 中的：

- Android `targetSdkVersion`（当前模板仍为 30，建议按商店要求升级）
- Android 权限列表（当前包含相机、日志、账号、电话状态等，按实际业务裁剪）

## 已知事项

- uni-app 当前内置的 `@vitejs/plugin-vue` 只支持 Vite 5/6，因此 Vite 固定在 6.x，暂不能升到 7/8
- pnpm 使用 `nodeLinker: hoisted`（见 `pnpm-workspace.yaml`），因为 uni-app 固定了 `preserveSymlinks: true`；不要删除该配置
- 微信小程序构建会出现 UnoCSS `virtual:uno.css` 重复导入警告，不影响产物
- `@uni-ku/root@1.5.0` 的 peer 声明仍为 Vite ^5，项目使用 Vite 6；当前 type-check、H5 和微信小程序构建均正常，等官方更新 peer 范围
- `echarts` 与 `uni-echarts` 已安装，但暂未在 `vite.config.mts` 注册 `UniEcharts()` 插件和 resolver，后续做图表时再接入
- `vue-i18n` 依赖已保留但暂未初始化，后续需要国际化时再接入
- `src/apis` 目前是空目录占位，接口可以直接放这里，也可以继续使用 Store 内的请求

## 常见问题

**Q：`.vue` 文件里 `definePage` / `ref` / `onLoad` 爆红？**  
A：优先检查是否启用了 Vetur。禁用 Vetur、重载窗口，并确保用 Volar 打开项目。

**Q：接口 401 一直跳登录页？**  
A：确认登录接口失败时后端返回的状态码。模板已对登录请求跳过 401 自动跳转；如果后端登录失败返回 200 + 业务码，则不会触发跳转。

**Q：接口路径到底带不带 `/api`？**  
A：业务路径不带 `/api`。开发环境由 Vite 用 `/api` 作为代理前缀，转发时自动去掉；生产环境直接拼接 `VITE_SERVER_BASEURL`。

**Q：`pnpm install` 报 Node 版本错误？**  
A：升级到 Node 24 LTS 或 >= 22.22.2，再执行 `pnpm install`。
