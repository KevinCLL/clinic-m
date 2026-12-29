<template>
  <div class="flex flex-col min-h-screen">
    <SiteHeader />
    <main class="flex-grow overflow-hidden">
      <router-view v-slot="{ Component, route }">
        <component :is="Component" :key="route.path" class="page-view" />
      </router-view>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
import SiteHeader from '@/components/layout/SiteHeader.vue';
import SiteFooter from '@/components/layout/SiteFooter.vue';
import { useSiteHead } from '@/composables/useSiteHead.js';

useSiteHead();
</script>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .page-view {
    animation: page-enter 180ms ease-out;
  }
}

@keyframes page-enter {
  from { opacity: 0.8; }
  to { opacity: 1; }
}
</style>
