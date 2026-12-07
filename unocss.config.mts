import { presetUni } from "@uni-helper/unocss-preset-uni";
import {
  defineConfig,
  transformerDirectives, // 指令转换器
  transformerVariantGroup, // 群组转换器
} from "unocss";

export default defineConfig({
  presets: [
    // uni-app 预设：内置 wind3、rpx 换算与平台变体
    // 不启用 attributify，避免与 Wot UI 组件同名属性冲突
    presetUni({ attributify: false }),
  ],

  transformers: [
    // 支持 CSS 中的 @apply
    transformerDirectives(),
    // 支持 hover:(bg-blue-400 text-white) 群组写法
    transformerVariantGroup(),
  ],

  shortcuts: {
    // 居中布局
    "flex-center": "flex justify-center items-center",
    // 两端对齐
    "flex-between": "flex justify-between items-center",
    // 均匀分布
    "flex-around": "flex justify-around items-center",
    // 左对齐
    "flex-start": "flex justify-start items-center",
    // 右对齐
    "flex-end": "flex justify-end items-center",

    // 绝对定位居中
    "absolute-center":
      "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2",
    // 固定定位居中
    "fixed-center":
      "fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2",

    // 单行文本省略
    "text-overflow-1": "overflow-hidden whitespace-nowrap text-ellipsis",
    // 两行文本省略
    "text-overflow-2": "overflow-hidden text-ellipsis break-all line-clamp-2",
  },

  rules: [
    // 安全区适配
    [
      "p-safe",
      {
        padding:
          "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)",
      },
    ],
    ["pt-safe", { "padding-top": "env(safe-area-inset-top)" }],
    ["pb-safe", { "padding-bottom": "env(safe-area-inset-bottom)" }],

    // rpx-100 => width/height: 100rpx
    [/^rpx-(\d+)$/, ([, d]) => ({ width: `${d}rpx`, height: `${d}rpx` })],
    // w-rpx-100 => width: 100rpx
    [/^w-rpx-(\d+)$/, ([, d]) => ({ width: `${d}rpx` })],
    // h-rpx-100 => height: 100rpx
    [/^h-rpx-(\d+)$/, ([, d]) => ({ height: `${d}rpx` })],
    // text-rpx-28 => font-size: 28rpx
    [/^text-rpx-(\d+)$/, ([, d]) => ({ "font-size": `${d}rpx` })],
  ],

  theme: {
    colors: {
      // 品牌色阶，跟随 Wot 主题主色
      primary: {
        DEFAULT: "var(--wot-primary-6)",
        light: "var(--wot-primary-5)",
        deep: "var(--wot-primary-7)",
        soft: "var(--wot-primary-2)",
        mist: "var(--wot-primary-1)",
      },

      // 页面语义色
      ink: "var(--wot-text-main)",
      muted: "var(--wot-text-secondary)",
      faint: "var(--wot-text-auxiliary)",
      line: "var(--wot-border-main)",
      canvas: "var(--wot-filled-bottom)",
      tint: "var(--wot-primary-1)",

      // 状态色
      danger: {
        DEFAULT: "var(--wot-danger-main)",
        soft: "var(--wot-danger-surface)",
      },
      success: "var(--wot-success-main)",
      warning: "var(--wot-warning-main)",
    },

    /** [font-size, line-height]，统一使用 rpx */
    fontSize: {
      xs: ["24rpx", "32rpx"],
      sm: ["28rpx", "36rpx"],
      base: ["32rpx", "40rpx"],
      lg: ["36rpx", "44rpx"],
      xl: ["40rpx", "48rpx"],
      "2xl": ["48rpx", "56rpx"],
      "3xl": ["56rpx", "64rpx"],
    },
  },
});
