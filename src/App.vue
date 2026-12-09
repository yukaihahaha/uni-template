<script setup lang="ts">
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
import dayjs from "dayjs";
import "dayjs/locale/zh-cn";
import { setupAppUpdate } from "@/utils/update";

// 全局设置日期库为中文，页面里直接使用 dayjs().format 即可
dayjs.locale("zh-cn");

onLaunch(() => {
  // 小程序冷启动时检查新版本，下载完成后弹窗强制更新
  setupAppUpdate();
});
onShow(() => {
  console.log("App Show");
});
onHide(() => {
  console.log("App Hide");
});
</script>
