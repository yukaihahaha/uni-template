// 全局自定义参数
declare const __UNI_PLATFORM__:
  | 'h5'
  | 'app'
  | 'mp-alipay'
  | 'mp-baidu'
  | 'mp-jd'
  | 'mp-kuaishou'
  | 'mp-lark'
  | 'mp-qq'
  | 'mp-toutiao'
  | 'mp-weixin'
  | 'quickapp-webview'
  | 'quickapp-webview-huawei'
  | 'quickapp-webview-union'

// 环境变量类型提示，与 env/.env 保持一致
interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_APP_PORT: string
  readonly VITE_UNI_APPID: string
  readonly VITE_WX_APPID: string
  readonly VITE_APP_PUBLIC_BASE: string
  readonly VITE_SERVER_BASEURL: string
  readonly VITE_UPLOAD_BASEURL: string
  readonly VITE_APP_PROXY_PREFIX: string
  readonly VITE_ENV_FILE: string
  readonly VITE_FALLBACK_LOCALE: string
  readonly VITE_DELETE_CONSOLE?: string
  readonly VITE_SHOW_SOURCEMAP?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
