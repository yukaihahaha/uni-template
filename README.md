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
| 日期 | dayjs |
| 样式 | UnoCSS 66 + `@uni-helper/unocss-preset-uni` |
| 路由/页面 | `@uni-helper/vite-plugin-uni-pages`（`definePage` 宏） |
| 类型 | TypeScript 6 + vue-tsc 3 |
| 请求 | 基于 `uni.request` 封装的请求层 + 拦截器 |
| 全局根组件 | `@uni-ku/root`（`src/App.ku.vue`） |
| 分包优化 | `@uni-ku/bundle-optimizer`（微信小程序） |
| 图表 | ECharts 6 + `uni-echarts`（已安装，暂未接入页面） |
| 其他 | qs（请求 query 序列化）、z-paging、vue-i18n（后两者依赖保留，暂未启用） |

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
├── components/           # 全局组件：GlobalToast / GlobalLoading / GlobalDialog / PrivacyPopup / AppFooter
├── config/
│   └── auth.ts           # 登录策略配置
├── hooks/
│   ├── useNavBar.ts      # 自定义导航栏状态栏高度
│   └── useRequest.ts     # 可选的请求 Hook
├── interceptors/         # 路由、请求、原型拦截器
├── layouts/              # default / tabbar 布局
├── mixins/
│   └── authMixin.ts      # 全局登录守卫
├── pages/                # 主包页面（仅保留首页、登录、我的占位）
├── pages-sub/            # 分包示例（demo1 / demo2 / test 自测页，可按需删除）
├── static/               # 静态资源
├── store/
│   └── modules/          # 全局弹层、用户状态与示例 store
├── styles/
│   ├── index.scss        # 样式总入口
│   ├── theme.scss        # 品牌主题（主色唯一来源 + Wot 色阶）
│   └── base.scss         # 页面级基础样式
├── types/                # 自动生成的类型声明
├── utils/                # 请求、路由、平台、版本更新与工具函数
├── uni.scss              # uni 内置变量（保留，不参与品牌主题）
├── App.ku.vue            # @uni-ku/root 全局根组件
├── App.vue
├── main.ts
├── manifest.json         # 由 manifest.config.ts 生成
└── pages.json            # 由 uni-pages 生成
```

`src/types/*.d.ts`、`src/pages.json`、`src/manifest.json`、`src/uni-layouts.d.ts` 都是构建时自动生成的文件，一般不要手动修改。其中 `pages.json` 由 `pages.config.mts` 和页面里的 `definePage` 生成，`manifest.json` 由 `manifest.config.ts` 生成。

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
    navigationBarTitleText: "我的",
  },
});
```

`src/pages/my/index.vue` 已经作为示例开启。未登录直接打开该页面，或点击“我的”标签，都会被送到登录页。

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
POST /logout
```

如果需要用户信息，可在 `src/store/modules/useUserStore.ts` 中按业务自行增加 `GET /user/info`。

如果你的后端字段不同，修改 `src/store/modules/useUserStore.ts` 即可。

> 接口成功码当前统一为 **200**。如果后端使用 0，请同时修改：
> - `src/utils/request.ts` 的 `code === 200`
> - `src/hooks/useRequest.ts` 的 `res.code === 200`

## 请求层

- 开发环境 H5 自动走 Vite 代理：请求 `/api/xxx`，代理去掉 `/api` 后转发到 `VITE_SERVER_BASEURL`
- 生产环境 / 小程序 / App 直连 `VITE_SERVER_BASEURL`
- 因此业务接口路径 **不要带 `/api`**，例如 `/login`、`/logout`
- 自动附带 `Authorization: Bearer <token>`
- 全局 loading 走 `useGlobalLoading`（wd-toast），与 Toast / Dialog 同一套主题；默认只有透明覆盖层（拦截点击、不压暗页面），传 `mask: true` 可叠加可见的深色遮罩；路由切换时自动兜底关闭，不会把遮罩带到下一页
- 支持网络失败重试、统一错误提示
- 支持 `silent: true` 静默模式，退出登录等场景不弹错误提示
- 业务成功响应统一从 `data` 读取；后端把字段放在顶层时也会自动映射到 `data`
- 业务错误提示兼容 `message` 与 `msg` 两种字段
- HTTP 401 与 `body.code = 401` 都会触发登录过期处理
- 登录接口自身返回 401 时不会触发“登录过期”跳转，而是由登录页提示账号密码错误

请求配置在 `src/utils/request.ts`，拦截器在 `src/interceptors/request.ts`。

### 请求泛型

`request<T, D>` 的两个泛型分别是响应体类型和请求体类型，请求体不再退化成 `any`：

```ts
const res = await request<{ token: string }, LoginParams>({
  url: "/login",
  method: "POST",
  data: { username, password },
});
```

### 错误对象

失败时 reject 的 `Error` 上挂了两个字段，页面按需判断，不要靠 `message.includes(...)` 猜：

| 字段 | 含义 |
| --- | --- |
| `code` | 业务码或 HTTP 状态码；网络异常时为 `undefined` |
| `isNetworkError` | 是否网络层失败（超时、断网、域名解析失败） |

```ts
import { isNetworkError } from "@/utils/request";

try {
  await doSomething();
} catch (error) {
  if (error?.code === 401) {
    // 由请求拦截器统一提示并跳转，页面不重复弹
  } else if (isNetworkError(error)) {
    toast.error("网络异常，请稍后重试");
  }
}
```

## 常用工具

- `src/utils/nav.ts`：`goBack(fallbackUrl)` 统一返回逻辑，兼容分享、扫码直达等栈底场景
- `src/utils/auth.ts`：登录跳转跳过、登录页地址构造、记住账号缓存
- `src/utils/update.ts`：小程序版本更新（自动 + 手动检查），见下文

## 框架自测页

`src/pages-sub/test` 是框架能力的自测页，首页有入口，方便验证：

- `test/index.vue`：Toast / Dialog / Loading / 请求层 / 版本更新 / 路由拦截 / 记住账号，A–G 分组折叠展示，底部为操作日志
- `test/stack.vue`：压栈验证，使用 `wd-navbar` 自定义导航栏，触发反馈后返回上一页确认不残留
- `test/need-login.vue`：`needLogin: true` 的非 tabBar 页面，验证登录守卫与回跳

不需要时删除 `src/pages-sub/test` 目录，并移除首页与测试页中的入口即可。

## 小程序版本更新

`src/utils/update.ts` 基于 `uni.getUpdateManager` 封装，只在微信小程序生效；其它平台自动检查静默跳过，手动 `checkAppUpdate` 会提示「当前环境不支持版本更新」。

- **自动**：`App.vue` 的 `onLaunch` 已调用 `setupAppUpdate()`，冷启动时微信会自动检查并下载新版本，下载完成后弹窗强制更新（只有「立即更新」，点击后重启应用新版本）
- **手动**：页面调用 `checkAppUpdate()` 主动检查。发现新版本同样强制更新；无新版本提示「当前已是最新版本」；不支持主动检查的旧基础库会提示重新进入小程序

```ts
import { checkAppUpdate, checkingUpdate, getAppVersion } from "@/utils/update";

// 检查中（含新版本下载中）为 true，可用于按钮 loading 或文案
const versionText = computed(() =>
  checkingUpdate.value ? "检查中..." : getAppVersion() ? `v${getAppVersion()}` : "开发版",
);

const handleCheckUpdate = () => {
  if (checkingUpdate.value) return;
  checkAppUpdate();
};
```

`src/pages/my/index.vue` 已作为示例接入。

实现要点：

- `applyUpdate()` 只有在新版本下载完成（`onUpdateReady`）后才生效，因此用模块级状态记住「已下载完成」，手动检查时可直接复用
- 强制更新弹窗刻意用原生 `uni.showModal`：冷启动下载完成时可能还没有任何页面，全局 dialog 实例挂在 `App.ku.vue` 上，此时 store 变化没人监听，弹窗会直接丢掉
- 手动检查有 10s 超时兜底，发现新版本后换成 120s 下载兜底，不会一直停在「检查中」
- 检查状态用独立的 `checkingUpdate` ref，不占用全局 loading，避免与请求层的令牌互相干扰

> 强制更新要真正生效，需要在小程序后台把新版本发布为线上版本；开发版 / 体验版取不到线上版本号，`getAppVersion()` 返回空字符串。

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

全局 loading 用令牌管理：并发调用共用一个遮罩，凭令牌归还，避免「旧请求关掉新遮罩」。

```ts
const loading = useGlobalLoading();

const token = loading.show("提交中...");
try {
  await doSomething();
} finally {
  loading.hide(token);
}

// 需要可见的深色遮罩时传 mask: true
const masked = loading.show({ msg: "提交中...", mask: true });

// 强制清空并关闭（路由切换已自动兜底）
loading.reset();
```

- 并发调用只有第一个令牌真正显示，后续令牌只登记，并把文案更新为最新一次调用
- 全部令牌归还后才关闭遮罩，先结束的请求不会提前关掉仍在进行的 loading
- `mask: true` 会在 loading 下方叠加一层 `rgba(0, 0, 0, 0.45)` 的遮罩；默认的 `cover` 是透明的，只拦截点击

请求层已经自动管理 loading（`showLoading` 默认开启），页面通常不需要手动调用。

如果只是页面内临时使用，也可以继续用 `useToast()` / `useDialog()`，但需要在当前页面放置对应的 `<wd-toast />` / `<wd-dialog />`。项目内推荐统一使用全局版本。

### 只在触发页面展示

`@uni-ku/root` 会让页面栈里**每一页**都挂一份 `App.ku.vue`，也就是每页都有 `GlobalToast` / `GlobalLoading` / `GlobalDialog` 实例。因此三个 store 都记录了触发时所在的页面路径 `currentPage`，三个组件在 setup 时捕获自己的 `currentPath`，只有两者相等才真正 show：

```ts
// store
show(option) {
  this.currentPage = getCurrentPath()
  // ...
}

// 组件
const currentPath = getCurrentPath()
watch(() => toastOptions.value, (newVal) => {
  if (newVal?.show) {
    if (currentPage.value === currentPath) toast.show(newVal)
  }
})
```

没有这层守卫的话，页面栈里所有实例都会 show：隐藏页的弹层虽然看不见，但会残留 `show` 状态，**切回该页时会弹出早已过期的 toast / 弹窗**。

> 弹窗交互结束后**不要**回写 store（`close()`）。非触发页实例从未 show 过，不存在过期弹窗；回写反而会吃掉 `success` / `fail` 回调里紧接着打开的下一个弹窗——`dialog.confirm({ success: () => dialog.alert('完成') })` 这种链式写法会失效。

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

样式链路只有一条：

```text
main.ts
  → src/styles/index.scss（样式总入口）
    → theme.scss（主色唯一来源，生成 Wot 品牌色阶）
    → base.scss（页面级基础样式）
  → unocss.config.mts（把 Wot 变量映射为语义类名）
```

- 全局主色只改 `src/styles/theme.scss` 的 `$brand-primary`
- `theme.scss` 自动生成 Wot 10 级色阶，`pages.config.mts` 也从同一变量读取 tabBar 选中色
- `unocss.config.mts` 统一维护预设、转换器、设计令牌、快捷类和 rpx 规则
- 不使用全局字号缩放，字号直接用 `text-xs` / `text-sm` / `text-base` / `text-lg` / `text-xl` / `text-2xl` / `text-3xl`，或精确指定 `text-rpx-28`
- 当前只保留一套亮色主题，不启用暗黑模式/主题切换

### 页面排版约定

- 页面根节点统一使用 `p-4`（32rpx 内边距）
- 页面底色为 `#F8F8F8`（`pages.config.mts` 的 `globalStyle.backgroundColor`），内容使用白色圆角卡片：`rounded-2xl bg-white`
- 卡片之间用 `mb-3` / `mt-3` 等间距，不再叠加边框
- 页面底部统一放置 `<AppFooter />`，短页面也不会显得突兀

### 设计令牌

UnoCSS 已把常用语义色映射到 Wot 主题变量，页面里优先使用语义类名，不要直接写死颜色：

```html
<view class="bg-canvas text-ink border border-line">
  <text class="text-muted">次要说明</text>
  <text class="text-faint">辅助说明</text>
</view>
```

- `ink` / `muted` / `faint`：主文字 / 次要文字 / 辅助文字
- `line` / `canvas` / `tint`：分割线 / 页面底色 / 主题浅色底
- `danger` / `success` / `warning`：状态色，`danger-soft` 为浅色背景
- `primary` / `primary-light` / `primary-deep` / `primary-soft` / `primary-mist`：品牌色阶
- 快捷类：`flex-center` / `flex-between` / `flex-around` / `flex-start` / `flex-end`、`absolute-center` / `fixed-center`、`text-overflow-1` / `text-overflow-2`

### 可复用边界

模板只包含框架能力：登录鉴权、请求封装、拦截器、主题与设计令牌、全局反馈组件、隐私弹窗、布局和工具函数。

不包含业务页面、业务接口、业务 store 和业务视觉皮肤。`src/pages` 中的首页、登录、我的只是保证路由、tabBar 和登录守卫可运行的最小占位；`src/pages-sub` 中的 demo1 / demo2 用于演示分包与 Pinia，`test` 为框架自测页，新项目均可直接删除或替换。

### 自定义导航栏

小程序端默认使用原生导航栏。需要自定义标题栏时，在 `definePage` 中声明 `navigationStyle: "custom"`，并放置 `wd-navbar`（自带状态栏安全区适配）：

```ts
definePage({
  style: {
    navigationStyle: "custom",
    navigationBarTitleText: "子页",
  },
});
```

```html
<wd-navbar title="子页" left-arrow fixed placeholder safe-area-inset-top @click-left="goBack" />
```

参考 `src/pages-sub/test/stack.vue`。也可以使用 `useNavBar`（`src/hooks`，已在 `vite.config.mts` 中自动导入）只获取状态栏高度：

```ts
const { navStyle } = useNavBar();
```

```html
<view :style="navStyle">页面内容</view>
```

H5 端在 `pages.config.mts` 中默认开启了 `navigationStyle: "custom"`，页面需要自行放置导航栏；不需要时删除该配置即可恢复 H5 原生标题栏。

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
VITE_SERVER_BASEURL = 'https://example.com/api'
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
- `src/apis` 目前只有空文件占位，接口可以直接放这里，也可以继续使用 Store 内的请求

## 常见问题

**Q：`.vue` 文件里 `definePage` / `ref` / `onLoad` 爆红？**  
A：优先检查是否启用了 Vetur。禁用 Vetur、重载窗口，并确保用 Volar 打开项目。

**Q：接口 401 一直跳登录页？**  
A：确认登录接口失败时后端返回的状态码。模板已对登录请求跳过 401 自动跳转；如果后端登录失败返回 200 + 业务码，则不会触发跳转。

**Q：接口路径到底带不带 `/api`？**  
A：业务路径不带 `/api`。开发环境由 Vite 用 `/api` 作为代理前缀，转发时自动去掉；生产环境直接拼接 `VITE_SERVER_BASEURL`。

**Q：`pnpm install` 报 Node 版本错误？**  
A：升级到 Node 24 LTS 或 >= 22.22.2，再执行 `pnpm install`。
