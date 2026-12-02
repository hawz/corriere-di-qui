<script setup lang="ts">
// Distance from the bottom of the page (in px) within which the button shows up.
const SHOW_WITHIN_PX = 100

const visible = shallowRef(false)

// Only touches `window` and `document` in the browser: the listeners are added in
// `onMounted`, which never runs during `nuxt generate`.
function updateVisibility() {
  const viewportHeight = window.innerHeight
  const pageHeight = document.documentElement.scrollHeight
  const isScrollable = pageHeight > viewportHeight
  const isNearBottom = window.scrollY + viewportHeight >= pageHeight - SHOW_WITHIN_PX
  // A page that fits in the viewport has nowhere to scroll back to.
  visible.value = isScrollable && isNearBottom
}

function scrollToTop() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', updateVisibility, { passive: true })
  window.addEventListener('resize', updateVisibility, { passive: true })
  // The page may already be scrolled (reload, back navigation) or short.
  updateVisibility()
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateVisibility)
  window.removeEventListener('resize', updateVisibility)
})
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-[400ms] motion-reduce:transition-none"
    leave-active-class="transition-opacity duration-[400ms] motion-reduce:transition-none"
    enter-from-class="opacity-0"
    leave-to-class="opacity-0"
  >
    <button
      v-if="visible"
      type="button"
      aria-label="Torna in cima"
      class="fixed bottom-8 right-8 z-50 flex h-11 w-11 items-center justify-center border border-ink bg-white font-sans text-lg leading-none text-ink transition-colors hover:border-newsred hover:text-newsred focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newsred"
      @click="scrollToTop"
    >
      <span aria-hidden="true">↑</span>
    </button>
  </Transition>
</template>
