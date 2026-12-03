<script setup lang="ts">
import type { Horoscope } from '~/utils/horoscope'

const page = await usePageData('pages/oroscopo')
const predictions = computed(() => page.value?.previsioni ?? [])

// The site is static: a horoscope drawn during the build would be the same for every reader.
// So the HTML has only the box, and the browser draws after mount, at every visit of the home.
const horoscope = shallowRef<Horoscope | null>(null)
onMounted(() => { horoscope.value = drawHoroscope(page.value?.segni ?? [], predictions.value) })
</script>

<template>
  <section v-if="predictions.length" aria-label="Oroscopo"
           class="bg-parchment border border-newsamber rounded-sm px-4 md:px-6 py-4 mb-6 md:mb-8">
    <p class="text-[10px] uppercase tracking-widest font-sans font-medium text-newsamber mb-1">⚑ Oroscopo</p>
    <h3 class="font-serif text-xl md:text-2xl font-bold italic text-ink h-7 md:h-8">{{ horoscope?.sign }}</h3>
    <!-- All the predictions, invisible and one on top of the other, take the space of the tallest at this width: the
         grid below does not move when the drawn one appears. They are attributes: the text of the HTML has none. -->
    <div class="grid font-body text-sm text-muted mt-1">
      <span v-for="prediction in predictions" :key="prediction" :data-placeholder="prediction"
            class="invisible before:content-[attr(data-placeholder)] [grid-area:1/1]" />
      <p class="[grid-area:1/1]">{{ horoscope?.prediction }}</p>
    </div>
  </section>
</template>
