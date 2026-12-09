import type { ToastOptions } from '@wot-ui/ui/components/wd-toast/types'
import { CommonUtil } from '@wot-ui/ui'
import { defineStore } from 'pinia'
import { getCurrentPath } from '@/utils'

interface GlobalLoadingState {
  loadingOptions: ToastOptions
  /** 是否展示可见的深色遮罩（wd-toast 自带的 cover 是透明的，只拦截点击） */
  maskVisible: boolean
  /** 触发显示时所在的页面路径，组件实例据此判断是否由自己展示 */
  currentPage: string
  /**
   * 仍在显示中的调用令牌。
   * 用令牌而不是简单计数：路由切换会 reset() 清空令牌，
   * 此时旧页面在途请求的 hide() 必须被丢弃，否则会关掉新页面刚打开的遮罩。
   */
  tokens: number[]
}

/** 全局 loading 配置：在 wd-toast 基础上增加可见遮罩开关 */
export interface GlobalLoadingOptions extends ToastOptions {
  /** 是否显示可见的深色遮罩，默认 false */
  mask?: boolean
}

const defaultOptions: ToastOptions = {
  show: false,
}

/** 令牌自增种子，不放进 state，避免持久化/序列化 */
let tokenSeed = 0

export const useGlobalLoading = defineStore('global-loading', {
  state: (): GlobalLoadingState => ({
    loadingOptions: { ...defaultOptions },
    maskVisible: false,
    currentPage: '',
    tokens: [],
  }),
  actions: {
    /**
     * 申请显示，返回本次调用的令牌。
     * 并发调用共用一个遮罩：只有第一个令牌会真正 show，
     * 后续令牌只登记，并把文案更新为最新一次调用（遮罩不重开、不闪烁）。
     */
    show(option: GlobalLoadingOptions | string): number {
      const token = ++tokenSeed
      this.tokens.push(token)

      const { mask = false, ...toastOption } = typeof option === "string" ? { msg: option } : option

      if (this.tokens.length > 1) {
        if (toastOption.msg) {
          this.loadingOptions = { ...this.loadingOptions, msg: toastOption.msg }
        }
        return token
      }

      this.currentPage = getCurrentPath()
      this.maskVisible = mask
      this.loadingOptions = CommonUtil.deepMerge({
        iconName: 'loading',
        duration: 0,
        cover: true,
        position: 'middle',
        show: true,
      }, toastOption) as ToastOptions

      return token
    },

    /** 凭令牌归还；令牌已被 reset() 清掉时直接丢弃，不会误关新页面的遮罩 */
    hide(token: number) {
      const index = this.tokens.indexOf(token)
      if (index === -1) return
      this.tokens.splice(index, 1)
      if (this.tokens.length === 0) this.reset()
    },

    /**
     * 强制清空并关闭。
     * 路由切换兜底用：请求可能还在飞行中，页面已经销毁；
     * 同时也是 wd-toast 自身关闭时的回调，保证 store 与实例状态一致。
     */
    reset() {
      this.tokens = []
      this.loadingOptions = { ...defaultOptions }
      this.maskVisible = false
      this.currentPage = ''
    },
  },
})
