<script lang="ts" setup>
import { onBeforeMount, ref } from 'vue'

interface Props {
  title?: string
  desc?: string
  subDesc?: string
  protocol?: string
}

withDefaults(defineProps<Props>(), {
  title: '用户隐私保护提示',
  desc: '感谢您使用本应用，您使用本应用的服务之前请仔细阅读并同意',
  subDesc: '。当您点击同意并开始使用产品服务时，即表示您已理解并同意该条款内容，该条款将对您产生法律约束力。如您拒绝，将无法使用相应服务。',
  protocol: '《用户隐私保护指引》',
})

const emit = defineEmits(['agree', 'disagree'])
const showPopup = ref(false)
const privacyResolves = ref(new Set<(payload: any) => void>())

// 非微信端或低版本基础库没有该 API，做兼容处理
const wxApi = typeof wx !== 'undefined' ? (wx as any) : null

function privacyHandler(resolve: (payload: any) => void) {
  showPopup.value = true
  privacyResolves.value.add(resolve)
}

onBeforeMount(() => {
  if (wxApi?.onNeedPrivacyAuthorization) {
    wxApi.onNeedPrivacyAuthorization((resolve: (payload: any) => void) => {
      privacyHandler(resolve)
    })
  }
})

function handleAgree() {
  showPopup.value = false
  privacyResolves.value.forEach((resolve) => {
    resolve({
      event: 'agree',
      buttonId: 'agree-btn',
    })
  })
  privacyResolves.value.clear()
  emit('agree')
}

function handleDisagree() {
  showPopup.value = false
  privacyResolves.value.forEach((resolve) => {
    resolve({
      event: 'disagree',
    })
  })
  privacyResolves.value.clear()
  emit('disagree')
}

function openPrivacyContract() {
  wxApi?.openPrivacyContract?.({})
}

function handleClose() {
  // 弹窗被关闭时兜底 resolve，避免微信侧等待中的授权 Promise 一直挂起
  privacyResolves.value.forEach((resolve) => {
    resolve({ event: 'disagree' })
  })
  privacyResolves.value.clear()
}
</script>

<script lang="ts">
export default {
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
}
</script>

<template>
  <view>
    <wd-popup v-model="showPopup" :close-on-click-modal="false" custom-class="wd-privacy-popup" @close="handleClose">
      <view class="wd-privacy-popup__header">
        <view class="wd-picker__title">
          {{ title }}
        </view>
      </view>
      <view class="wd-privacy-popup__container">
        <text>{{ desc }}</text>
        <text class="wd-privacy-popup__container-protocol" @click="openPrivacyContract">
          {{ protocol }}
        </text>
        <text>{{ subDesc }}</text>
      </view>
      <view class="wd-privacy-popup__footer">
        <button id="disagree-btn" class="is-block is-round is-medium is-plain wd-privacy-popup__footer-disagree wd-button" @click="handleDisagree">
          拒绝
        </button>
        <button
          id="agree-btn"
          class="wd-button is-block is-round is-medium is-primary wd-privacy-popup__footer-agree"
          open-type="agreePrivacyAuthorization"
          @agreeprivacyauthorization="handleAgree"
        >
          同意
        </button>
      </view>
    </wd-popup>
  </view>
</template>

<style lang="scss" scoped>
:deep(.wd-privacy-popup) {
  width: 600rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
  border-radius: 32rpx;
  overflow: hidden;
}

.wd-privacy-popup {
  &__header {
    width: 100%;
    height: 128rpx;
    line-height: 128rpx;
    color: rgba(0, 0, 0, 0.85);
    font-size: 30rpx;
    padding: 0 12rpx;
    box-sizing: border-box;
  }

  &__container {
    width: 100%;
    box-sizing: border-box;
    padding: 0 12rpx;
    margin-bottom: 32rpx;

    font-size: 28rpx;
    line-height: 1.8;
    color: #3e3e3e;
    text-align: left;
    font-weight: 550;

    &-protocol {
      color: var(--wot-primary-6, #0957de);
    }
  }

  &__footer {
    display: flex;
    justify-content: space-between;
    padding-bottom: 36rpx;

    button {
      border: none;
      outline: none;
    }
  }
}
</style>
