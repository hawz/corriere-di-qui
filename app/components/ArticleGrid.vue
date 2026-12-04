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
const cardsBefore = computed(() => props.articles.slice(0, CARDS_BEFORE_CLASSIFIED))
const cardsAfter = computed(() => props.articles.slice(CARDS_BEFORE_CLASSIFIED))

// A classified with no cards after it, alone in the last row, would come right before the strip above the footer:
// there it does not show. With one card it is alone in one column; with two, also in two columns.
const classifiedClass = computed(() => {
  if (cardsAfter.value.length) return ''
  return cardsBefore.value.length < CARDS_BEFORE_CLASSIFIED ? 'hidden sm:block' : 'hidden md:block'
})
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
    <BlogCard v-for="article in cardsBefore" :key="article.id" :article="article" />
    <ClassifiedSlot v-if="classifiedPosition && articles.length" :position="classifiedPosition"
      :class="classifiedClass" />
    <BlogCard v-for="article in cardsAfter" :key="article.id" :article="article" />
  </div>
</template>
