import type { DialogOptions, DialogResult } from '@wot-ui/ui/components/wd-dialog/types'
import { CommonUtil } from '@wot-ui/ui'
import { defineStore } from 'pinia'
import { getCurrentPath } from '@/utils'

export type GlobalDialogOptions = DialogOptions & {
  success?: (res: DialogResult) => void
  fail?: (res: DialogResult) => void
}

interface GlobalDialogState {
  dialogOptions: GlobalDialogOptions | null
  /** 触发显示时所在的页面路径，组件实例据此判断是否由自己展示 */
  currentPage: string
}

type DialogType = NonNullable<DialogOptions['type']>

function isButtonPropsObject(value: unknown): value is Record<string, any> {
  return value !== null && CommonUtil.isObj(value)
}

function normalizeButtonProps(props: unknown, text?: string) {
  if (props === null) {
    return null
  }

  if (isButtonPropsObject(props)) {
    return {
      ...props,
      ...(text ? { text } : {}),
    }
  }

  if (CommonUtil.isString(props)) {
    return {
      text: text || props,
    }
  }

  if (text) {
    return { text }
  }

  if (props === undefined) {
    return {}
  }

  return props
}

function withDefaultTypeOptions(option: GlobalDialogOptions, type?: DialogType): GlobalDialogOptions {
  const next: GlobalDialogOptions = {
    ...option,
    ...(type ? { type } : {}),
  }

  if (next.showCancelButton === undefined) {
    if (next.type === 'alert') {
      next.showCancelButton = false
    }
    else if (next.type === 'confirm' || next.type === 'prompt') {
      next.showCancelButton = true
    }
  }

  return next
}

function normalizeDialogOptions(option: GlobalDialogOptions, type?: DialogType): GlobalDialogOptions {
  const next = withDefaultTypeOptions(option, type)

  next.confirmButtonProps = normalizeButtonProps(next.confirmButtonProps, next.confirmButtonText) as DialogOptions['confirmButtonProps']

  if (next.showCancelButton === false) {
    next.cancelButtonProps = null
  }
  else if (next.showCancelButton === true || next.cancelButtonProps !== undefined || next.cancelButtonText) {
    next.cancelButtonProps = normalizeButtonProps(next.cancelButtonProps, next.cancelButtonText) as DialogOptions['cancelButtonProps']
  }

  return next
}

function normalizeOption(option: GlobalDialogOptions | string, type?: DialogType): GlobalDialogOptions {
  return normalizeDialogOptions(CommonUtil.isString(option) ? { title: option } : option, type)
}

export const useGlobalDialog = defineStore('global-dialog', {
  state: (): GlobalDialogState => ({
    dialogOptions: null,
    currentPage: '',
  }),
  actions: {
    show(option: GlobalDialogOptions | string, type?: DialogType) {
      this.currentPage = getCurrentPath()
      this.dialogOptions = normalizeOption(option, type)
    },
    alert(option: GlobalDialogOptions | string) {
      this.show(option, 'alert')
    },
    confirm(option: GlobalDialogOptions | string) {
      this.show(option, 'confirm')
    },
    prompt(option: GlobalDialogOptions | string) {
      this.show(option, 'prompt')
    },
    close() {
      this.dialogOptions = null
      this.currentPage = ''
    },
  },
})
