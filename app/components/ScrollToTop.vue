<script setup lang="ts">
// How far down the page (in px) the reader has to scroll before the button shows up.
const SHOW_AFTER_PX = 400

const visible = shallowRef(false)

// Only touches `window` in the browser: the listeners are added in `onMounted`,
// which never runs during `nuxt generate`.
function updateVisibility() {
  visible.value = window.scrollY > SHOW_AFTER_PX
}

function scrollToTop() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', updateVisibility, { passive: true })
  // The page may already be scrolled (reload, back navigation).
  updateVisibility()
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateVisibility)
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
