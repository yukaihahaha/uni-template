<script setup lang="ts">
import GlobalDialog from '@/components/GlobalDialog.vue'
import GlobalLoading from '@/components/GlobalLoading.vue'
import GlobalToast from '@/components/GlobalToast.vue'
// #ifdef MP-WEIXIN
import PrivacyPopup from '@/components/PrivacyPopup.vue'
// #endif
</script>

<template>
  <wd-config-provider custom-class="page-wrapper">
    <ku-root-view />
    <GlobalLoading />
    <GlobalToast />
    <GlobalDialog />
    <!-- #ifdef MP-WEIXIN -->
    <PrivacyPopup />
    <!-- #endif -->
  </wd-config-provider>
</template>
