<!-- The cards of the articles: one column on a phone, two on a tablet, three on a desktop. -->
<script setup lang="ts">
import type { NewsCollectionItem } from '@nuxt/content'

defineProps<{ articles: NewsCollectionItem[] }>()
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
    <BlogCard v-for="article in articles" :key="article.id" :article="article" />
  </div>
</template>
