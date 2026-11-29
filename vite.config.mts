import { defineConfig, loadEnv, type ConfigEnv } from "vite";
import UniModule from "@dcloudio/vite-plugin-uni";
import * as path from "node:path";
import UnoCSS from "unocss/vite";
import AutoImport from "unplugin-auto-import/vite"; // 自动导入Vue、uni-app相关API插件。
import Components from "@uni-helper/vite-plugin-uni-components";
import { WotV2Resolver } from "@uni-helper/vite-plugin-uni-components/resolvers"; // Wot UI v2 组件解析器

// @see https://github.com/antfu/vite-plugin-restart?tab=readme-ov-file#readme   监听文件来重启 Vite 服务器
import ViteRestart from "vite-plugin-restart"; //只在h5生效
// @see https://uni-helper.js.org/vite-plugin-uni-pages  让你无需手动配置pages.json 页面配置router自动生成。
import UniPages from "@uni-helper/vite-plugin-uni-pages";
// @see https://github.com/uni-helper/vite-plugin-uni-manifest  uni 插件，支持 manifest.config.ts 编写 manifest.json
import UniManifest from "@uni-helper/vite-plugin-uni-manifest";
// @see https://github.com/uni-helper/vite-plugin-uni-platform  基于文件名 (.<h5|mp-weixin|app>.) 的按平台编译插件，需配合vite-plugin-uni-pages使用。
import UniPlatform from "@uni-helper/vite-plugin-uni-platform";
// @see https://uni-helper.js.org/vite-plugin-uni-layouts 自动生成页面布局插件，使用layouts文件夹配置。
import UniLayouts from "@uni-helper/vite-plugin-uni-layouts";
import Optimization from "@uni-ku/bundle-optimizer";
import UniKuRoot from "@uni-ku/root";

// CJS/ESM 互操作：兼容不同模块解析方式
const Uni =
  (UniModule as unknown as { default?: typeof UniModule }).default || UniModule;

// https://vitejs.dev/config/
export default ({ mode }: ConfigEnv) => {
  const env = loadEnv(mode, path.resolve(process.cwd(), "env"));
  const { UNI_PLATFORM } = process.env; // 从环境变量中获取UNI_PLATFORM  得到 mp-weixin, h5, app 等
  const {
    VITE_APP_PORT,
    VITE_SERVER_BASEURL,
    VITE_DELETE_CONSOLE,
    VITE_SHOW_SOURCEMAP,
    VITE_APP_PROXY_PREFIX,
  } = env;
  console.log(`[env] mode=${mode}, platform=${UNI_PLATFORM}`);
  return defineConfig({
    envDir: "./env", // 自定义env目录
    resolve: {
      alias: {
        "@": path.join(process.cwd(), "./src"),
        "@images": path.join(process.cwd(), "./src/static/images"),
      },
    },
    define: {
      __UNI_PLATFORM__: JSON.stringify(UNI_PLATFORM),
    },
    // Wot UI 的国际化基于 reactive 共享数据，npm 引入时需要排除预构建，避免 dev 阶段语言包数据不一致
    optimizeDeps: {
      exclude: ["@wot-ui/ui"],
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: "modern-compiler",
          silenceDeprecations: ["legacy-js-api"],
        },
      },
    },
    server: {
      host: "0.0.0.0",
      hmr: true,
      port: Number.parseInt(VITE_APP_PORT, 10),
      // 仅 H5 端生效，其他端不生效（其他端走build，不走devServer)
      proxy: {
        [VITE_APP_PROXY_PREFIX]: {
          target: VITE_SERVER_BASEURL,
          changeOrigin: true,
          rewrite: (path) =>
            path.replace(new RegExp(`^${VITE_APP_PROXY_PREFIX}`), ""),
        },
      },
    },
    build: {
      sourcemap: VITE_SHOW_SOURCEMAP === 'true',
      target: "es6",
      // 开发环境不用压缩
      minify: mode === "development" ? false : "terser",
      terserOptions: {
        compress: {
          drop_console: VITE_DELETE_CONSOLE === "true",
          drop_debugger: true,
        },
      },
    },
    plugins: [
      UnoCSS(),
      UniManifest(),
      UniPlatform(),
      UniLayouts(),
      UniPages({
        dts: "src/types/uni-pages.d.ts",
        exclude: ["**/components/**/**.*"],
        // homePage 通过页面内 definePage({ type: "home" }) 设定
        // pages 目录为 src/pages，分包目录不能配置在pages目录下
        subPackages: ["src/pages-sub"], // 是个数组，可以配置多个，但是不能为pages里面的目录
      }),
      Components({
        resolvers: [
          WotV2Resolver(), // Wot UI v2 组件库的解析器，自动导入组件
        ],
        extensions: ["vue"],
        deep: true, // 是否递归扫描子目录，
        directoryAsNamespace: false, // 是否把目录名作为命名空间前缀，true 时组件名为 目录名+组件名，
        dts: "src/types/components.d.ts", // 自动生成的组件类型声明文件路径（用于 TypeScript 支持）
      }),
      ViteRestart({
        restart: ["vite.config.mts"], // 监听vite配置文件修改,无需重启
      }),
      AutoImport({
        imports: ["vue", "uni-app"],
        dts: "src/types/auto-import.d.ts",
        dirs: ["src/hooks"], // 自动导入 hooks
        vueTemplate: true, // default false
      }),
      UniKuRoot(),
      Uni(),
      Optimization({
        enable: UNI_PLATFORM === "mp-weixin",
        logger: false,
      }),
    ],
  });
};
