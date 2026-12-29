<template>
  <div class="flex flex-col min-h-screen">
    <SiteHeader />
    <main class="flex-grow overflow-hidden">
      <router-view v-slot="{ Component, route }">
        <Transition mode="out-in" :css="false" @leave="leavePage" @enter="enterPage">
          <component :is="Component" :key="route.path" />
        </Transition>
      </router-view>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
import SiteHeader from '@/components/layout/SiteHeader.vue';
import SiteFooter from '@/components/layout/SiteFooter.vue';
import { useSiteHead } from '@/composables/useSiteHead.js';
import { enterPage, leavePage } from '@/router/pageTransition.js';

useSiteHead();
</script>
