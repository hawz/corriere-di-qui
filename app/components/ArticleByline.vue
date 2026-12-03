<!-- The byline and the date of an article. Text size and margins come from the page; the default slot follows the date. -->
<script setup lang="ts">
import type { NewsCollectionItem } from '@nuxt/content'

defineProps<{
  article: NewsCollectionItem
  /** Classes for the byline, where it stands out from the date. */
  nameClass?: string
}>()
</script>

<template>
  <div class="flex items-center gap-2 font-sans text-muted">
    <span v-if="article.firma" :class="nameClass">{{ article.firma }}</span>
    <span v-if="article.firma" class="w-1 h-1 bg-newsred rounded-full inline-block" />
    <span>{{ formatDate(article.date) }}</span>
    <slot />
  </div>
</template>
