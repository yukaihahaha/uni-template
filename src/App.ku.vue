<script setup lang="ts">
import GlobalDialog from '@/components/GlobalDialog.vue'
import GlobalLoading from '@/components/GlobalLoading.vue'
import GlobalToast from '@/components/GlobalToast.vue'
import PrivacyPopup from '@/components/PrivacyPopup.vue'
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
