import type { ToastOptions } from '@wot-ui/ui/components/wd-toast/types'
import { CommonUtil } from '@wot-ui/ui'
import { defineStore } from 'pinia'

interface GlobalLoadingState {
  loadingOptions: ToastOptions
}

const defaultOptions: ToastOptions = {
  show: false,
}

export const useGlobalLoading = defineStore('global-loading', {
  state: (): GlobalLoadingState => ({
    loadingOptions: { ...defaultOptions },
  }),
  actions: {
    loading(option: ToastOptions | string) {
      this.loadingOptions = CommonUtil.deepMerge({
        iconName: 'loading',
        duration: 0,
        cover: true,
        position: 'middle',
        show: true,
      }, typeof option === 'string' ? { msg: option } : option) as ToastOptions
    },
    close() {
      this.loadingOptions = { ...defaultOptions }
    },
  },
})
