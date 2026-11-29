import { defineUniPages } from "@uni-helper/vite-plugin-uni-pages";
import fs from "node:fs";
import path from "node:path";
import { name } from "./package.json";

// 原生 tabBar 不支持 CSS 变量，从主题 SCSS 中读取同一个主色，保证只维护一处
const themeScss = fs.readFileSync(path.resolve(process.cwd(), "src/style/index.scss"), "utf-8");
const themeColor = themeScss.match(/\$primary-color:\s*(#[0-9a-fA-F]{6})/)?.[1] || "#0957de";

export default defineUniPages({
  globalStyle: {
    navigationStyle: "default",
    navigationBarTitleText: name,
    navigationBarBackgroundColor: "#f8f8f8",
    navigationBarTextStyle: "black",
    backgroundColor: "#FFFFFF",
    h5: {
      navigationStyle: "custom",
    },
  },
  easycom: {
    autoscan: true,
    custom: {
      "^(?!z-paging-refresh|z-paging-load-more)z-paging(.*)":
        "z-paging/components/z-paging$1/z-paging$1.vue",
    },
  },
  tabBar: {
    color: "#999999",
    selectedColor: themeColor,
    backgroundColor: "#F8F8F8",
    borderStyle: "black",
    height: "50px",
    fontSize: "10px",
    iconWidth: "24px",
    spacing: "3px",
    list: [
      {
        iconPath: "/static/tabbar/home_default.png",
        selectedIconPath: "/static/tabbar/home_active.png",
        pagePath: "pages/index/index",
        text: "Home",
      },
      {
        iconPath: "/static/tabbar/my_default.png",
        selectedIconPath: "/static/tabbar/my_active.png",
        pagePath: "pages/my/index",
        text: "My",
      },
    ],
  },
});
