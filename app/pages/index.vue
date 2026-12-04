<script setup lang="ts">
const articles = await useArticles(ARTICLES_ON_HOME)

const home = computed(() => arrangeHome(articles.value))
const lead = computed(() => home.value.lead)
const sidebar = computed(() => home.value.sidebar)
const grid = computed(() => home.value.grid)

const site = useSiteConfig()

usePageSeo({
  title: site.siteName,
  description: site.description,
  path: '/',
})
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 md:px-6 py-6 md:py-8">

    <!-- LEAD: main article + sidebar -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8
                border-b border-rule pb-6 md:pb-8 mb-6 md:mb-8">

      <!-- Lead article -->
      <div class="md:col-span-2 md:border-r md:border-rule md:pr-8">
        <template v-if="lead">
          <SectionLabel :section="lead.sezione" />
          <NuxtLink :to="articlePath(lead.stem)">
            <h2 class="font-serif text-2xl md:text-4xl font-black leading-tight
                       text-ink mt-1 mb-2 hover:text-newsred transition-colors">
              {{ lead.title }}
            </h2>
          </NuxtLink>
          <ArticleByline :article="lead" class="text-xs mb-3" />
          <ArticleImage :article="lead" sizes="sm:100vw md:60vw lg:607px" class="aspect-[16/9] bg-rule mb-4" />
          <p class="font-body italic text-base md:text-lg text-ink leading-relaxed mb-3">
            {{ lead.description }}
          </p>
          <NuxtLink :to="articlePath(lead.stem)" class="font-sans text-xs uppercase tracking-widest text-newsred
                           border-b border-newsred pb-0.5 hover:opacity-70 transition-opacity">
            Leggi l'articolo →
          </NuxtLink>
        </template>
      </div>

      <!-- Sidebar: below on mobile, on the right on desktop -->
      <aside class="flex flex-col gap-4 md:gap-6
                    border-t border-rule pt-4 md:border-t-0 md:pt-0">
        <article v-for="art in sidebar" :key="art.id"
          class="border-b border-rule pb-4 last-of-type:border-0 last-of-type:pb-0">
          <SectionLabel :section="art.sezione" />
          <NuxtLink :to="articlePath(art.stem)">
            <h3 class="font-serif text-sm md:text-base font-bold leading-snug
                       text-ink mt-1 hover:text-newsred transition-colors">
              {{ art.title }}
            </h3>
          </NuxtLink>
          <p class="font-body text-xs text-muted leading-relaxed mt-1 line-clamp-2">
            {{ art.description }}
          </p>
          <p class="text-xs font-sans text-muted mt-1">{{ formatDate(art.date) }}</p>
        </article>
        <!-- Not on a phone: there it would come right before the strip below. -->
        <ClassifiedSlot position="home-column" class="hidden md:block" />
      </aside>
    </div>

    <ClassifiedSlot position="home-strip" class="mb-6 md:mb-8" />

    <HoroscopeBox />

    <!-- 3-COLUMN GRID → 1 on mobile, 2 on tablet, 3 on desktop -->
    <ArticleGrid :articles="grid" classified-position="home-grid"
      class="border-b border-rule pb-6 md:pb-8 mb-6 md:mb-8" />

    <!-- Archive link -->
    <div class="text-center py-4">
      <NuxtLink to="/news" class="font-sans text-xs uppercase tracking-widest text-ink
                       border-b border-ink pb-0.5 hover:text-newsred
                       hover:border-newsred transition-colors">
        Tutti gli articoli →
      </NuxtLink>
    </div>

  </div>
</template>
