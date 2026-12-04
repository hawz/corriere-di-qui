<script setup lang="ts">
import AppHeader from '~/components/AppHeader.vue'
import AppFooter from '~/components/AppFooter.vue'
import ScrollToTop from '~/components/ScrollToTop.vue'
import ClassifiedSlot from '~/components/ClassifiedSlot.vue'

await useClassifiedDraw()
</script>

<template>
  <div class="min-h-screen bg-white flex flex-col">
    <AppHeader />
    <main class="flex-1">
      <slot />
    </main>
    <div class="w-full max-w-5xl mx-auto px-4 md:px-6">
      <ClassifiedSlot position="footer" class="mt-4" />
    </div>
    <AppFooter />
    <ScrollToTop />
  </div>
</template>
