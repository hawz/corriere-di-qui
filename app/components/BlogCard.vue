<script setup lang="ts">
import type { NewsCollectionItem } from '@nuxt/content'

defineProps<{ article: NewsCollectionItem }>()
</script>

<template>
  <article class="flex flex-col gap-2">
    <!-- Image -->
    <NuxtLink v-if="article.image" :to="articlePath(article.stem)">
      <ArticleImage :article="article" sizes="sm:100vw md:304px" zoom class="aspect-[16/9] bg-gray-100 rounded-sm" />
    </NuxtLink>

    <!-- Section -->
    <SectionLabel v-if="article.sezione" :section="article.sezione" />

    <!-- Title -->
    <NuxtLink :to="articlePath(article.stem)">
      <h3 class="font-serif text-base font-bold leading-tight text-ink hover:text-newsred transition-colors">
        {{ article.title }}
      </h3>
    </NuxtLink>

    <!-- Description -->
    <p v-if="article.description" class="font-body text-sm text-muted leading-relaxed line-clamp-3">
      {{ article.description }}
    </p>

    <!-- Byline -->
    <ArticleByline :article="article" class="text-xs" />
  </article>
</template>
