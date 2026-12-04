<!-- The cards of the articles: one column on a phone, two on a tablet, three on a desktop. A classified is the third
     tile, or the last one if the cards are fewer. -->
<script setup lang="ts">
import type { NewsCollectionItem } from '@nuxt/content'
import type { ClassifiedPosition } from '~/utils/classifieds'

const props = defineProps<{
  articles: NewsCollectionItem[]
  classifiedPosition?: ClassifiedPosition
}>()

const CARDS_BEFORE_CLASSIFIED = 2
const before = computed(() => props.articles.slice(0, CARDS_BEFORE_CLASSIFIED))
const after = computed(() => props.articles.slice(CARDS_BEFORE_CLASSIFIED))
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
    <BlogCard v-for="article in before" :key="article.id" :article="article" />
    <!-- With no cards after it, on a phone it would come right before the strip above the footer. -->
    <ClassifiedSlot v-if="classifiedPosition && articles.length" :position="classifiedPosition"
      :class="{ 'hidden sm:block': !after.length }" />
    <BlogCard v-for="article in after" :key="article.id" :article="article" />
  </div>
</template>
