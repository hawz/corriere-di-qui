<script setup lang="ts">
const page = await usePageData('pages/home')
const sections = await useSectionsWithArticles()
const entries = computed(() => menuEntries(sections.value))

// The HTML has the year of the build and the browser writes the current one: they differ only after New Year.
// `data-allow-mismatch` on the text avoids the hydration error, and Vue corrects the year.
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t-[3px] border-ink mt-12">
    <div class="max-w-5xl mx-auto px-4 md:px-6 py-6 flex flex-col gap-6 md:flex-row md:justify-between md:items-start">

      <!-- Brand -->
      <div>
        <p class="font-serif text-2xl font-black text-ink">{{ SITE_NAME }}</p>
        <p class="font-body italic text-sm text-newsred mt-1">
          {{ TAGLINE }}
        </p>
      </div>

      <!-- Sections -->
      <nav class="flex flex-col gap-1 text-sm font-sans text-muted md:shrink-0">
        <NuxtLink v-for="entry in entries" :key="entry.path" :to="entry.path"
          class="hover:text-newsred transition-colors">
          {{ entry.label }}
        </NuxtLink>
      </nav>

      <!-- Info -->
      <div class="text-xs font-sans text-muted space-y-1">
        <p>{{ page?.subtagline }}</p>
        <p>{{ SATIRE_NOTICE }}</p>
        <p data-allow-mismatch="text">© {{ year }} {{ SITE_NAME }}</p>
        <!-- A plain link: the feed is a file, not a route of the app. -->
        <p><a :href="FEED_PATH" class="hover:text-newsred transition-colors">Feed RSS</a></p>
      </div>

    </div>
  </footer>
</template>
