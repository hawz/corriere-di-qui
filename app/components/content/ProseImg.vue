<!-- The images in the text of an article. Replaces the ProseImg of MDC, which uses NuxtImg but without `sizes`. -->
<script setup lang="ts">
const { src = '', alt = '', width = undefined, height = undefined } = defineProps<{
  src?: string
  alt?: string
  width?: string | number
  height?: string | number
}>()
</script>

<template>
  <NuxtImg :src="src" :alt="alt" :width="width" :height="height" :sizes="ARTICLE_COLUMN_SIZES" />
</template>
