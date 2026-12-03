<script setup lang="ts">
import AppHeader from '~/components/AppHeader.vue'
import AppFooter from '~/components/AppFooter.vue'
import ScrollToTop from '~/components/ScrollToTop.vue'
</script>

<template>
  <div class="min-h-screen bg-white flex flex-col">
    <AppHeader />
    <main class="flex-1">
      <slot />
    </main>
    <AppFooter />
    <ScrollToTop />
  </div>
</template>
