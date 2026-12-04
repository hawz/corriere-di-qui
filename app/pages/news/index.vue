<script setup lang="ts">
const route = useRoute()
const router = useRouter()

const page = await usePageData('pages/news')

const articles = await useArticles()
const sections = await useSectionsWithArticles()

// Always read from the URL, not from a local ref
const activeSection = computed(() => route.query[SECTION_PARAM] ?? null)

// Updates the URL when the section changes
function setSection(slug: string | null) {
  router.push({
    query: slug ? { [SECTION_PARAM]: slug } : {},
  })
}

const filtered = computed(() => {
  if (!activeSection.value) return articles.value
  return articles.value.filter(a => a.sezione === activeSection.value)
})

const featured = computed(() => filtered.value[0] ?? null)
const rest = computed(() => filtered.value.slice(1))

usePageSeo({
  title: 'News',
  description: page.value?.hero?.subheading,
  path: '/news',
})
</script>

<template>
  <div class="max-w-5xl mx-auto px-6 py-8">

    <!-- Section heading -->
    <div class="border-b-[3px] border-ink pb-4 mb-8">
      <h2 class="font-serif text-4xl font-black text-ink">{{ page?.title }}</h2>
      <p class="font-body italic text-muted text-sm mt-1">
        {{ page?.hero?.subheading }}
      </p>
    </div>

    <!-- Section filters -->
    <div class="flex gap-4 mb-8 flex-wrap">
      <button class="text-xs uppercase tracking-widest font-sans pb-0.5 transition-colors" :class="activeSection === null
        ? 'text-ink border-b-2 border-ink'
        : 'text-muted hover:text-ink'" @click="setSection(null)">
        Tutti
      </button>
      <button v-for="section in sections" :key="section.slug"
        class="text-xs uppercase tracking-widest font-sans pb-0.5 transition-colors" :class="activeSection === section.slug
          ? `${section.textClass} border-b-2 ${section.borderClass}`
          : 'text-muted hover:text-ink'" @click="setSection(section.slug)">
        {{ section.label }}
      </button>
    </div>

    <!-- Featured article -->
    <div v-if="featured" class="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8
            border-b border-rule pb-6 md:pb-8 mb-6 md:mb-8">
      <!-- The 4:3 box crops a landscape image at the sides: `sizes` follows the image, about 1.4 times the box. -->
      <ArticleImage :article="featured" sizes="sm:140vw md:63vw lg:649px" zoom class="aspect-[4/3] bg-rule" />
      <div class="flex flex-col justify-center">
        <SectionLabel :section="featured.sezione" class="mb-2" />
        <NuxtLink :to="articlePath(featured.stem)">
          <h3 class="font-serif text-2xl md:text-3xl font-black leading-tight
                 text-ink hover:text-newsred transition-colors mb-3">
            {{ featured.title }}
          </h3>
        </NuxtLink>
        <p class="font-body italic text-muted leading-relaxed text-sm mb-4">
          {{ featured.description }}
        </p>
        <ArticleByline :article="featured" class="text-xs" />
      </div>
    </div>

    <!-- With no cards it would come right before the strip above the footer. -->
    <ClassifiedSlot v-if="rest.length" position="news-strip" class="mb-6 md:mb-8" />

    <!-- Article grid -->
    <ArticleGrid :articles="rest" classified-position="news-grid" />

    <!-- No results -->
    <div v-if="filtered.length === 0" class="text-center py-20 text-muted font-body italic">
      Nessun articolo trovato in questa sezione.
    </div>

  </div>
</template>
