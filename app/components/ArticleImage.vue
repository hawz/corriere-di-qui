<!-- The image of an Articolo, cropped to fill its box. Proportions, background and margins of the box come from the page. -->
<script setup lang="ts">
import type { NewsCollectionItem } from '@nuxt/content'

defineProps<{
  article: NewsCollectionItem
  /** The widths the image is drawn at, for the browser to choose the file. */
  sizes: string
  /** Whether the image grows under the pointer. */
  zoom?: boolean
}>()
</script>

<template>
  <div v-if="article.image" class="overflow-hidden">
    <NuxtImg :src="article.image" :alt="article.title" :sizes="sizes" class="w-full h-full object-cover"
      :class="{ 'hover:scale-105 transition-transform duration-500': zoom }" />
  </div>
</template>
