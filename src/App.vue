<script setup lang="ts">
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
import dayjs from "dayjs";
import "dayjs/locale/zh-cn";

// 全局设置日期库为中文，页面里直接使用 dayjs().format 即可
dayjs.locale("zh-cn");

onLaunch(() => {
  console.log("App Launch");
});
onShow(() => {
  console.log("App Show");
});
onHide(() => {
  console.log("App Hide");
});
</script>
