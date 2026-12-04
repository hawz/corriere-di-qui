<script setup lang="ts">
const route = useRoute()
const stem = articleStem(String(route.params.slug))

const { data: found } = await useAsyncData(`article-${route.params.slug}`, () =>
  queryCollection('news').where('stem', '=', stem).first()
)

// An article that does not exist is a real 404: app/error.vue shows the page.
if (!found.value) {
  throw createError({ statusCode: 404, statusMessage: 'Articolo non trovato', fatal: true })
}
// After the check the article is there, for the type too.
const article = computed(() => found.value!)

// The body cut in two around the classified in the text. If nothing follows the cut, the second part is empty and the
// classified after the text is enough.
const PARAGRAPHS_BEFORE_CLASSIFIED = 2
const bodyParts = computed(() => {
  const { body } = article.value
  const [head, tail] = splitAfterParagraph(body.value, PARAGRAPHS_BEFORE_CLASSIFIED)
  const withNodes = (value: typeof head) => ({ ...article.value, body: { ...body, value } })
  return { head: withNodes(head), tail: tail.length ? withNodes(tail) : null }
})

const allArticles = await useArticles()

const currentIndex = computed(() => allArticles.value.findIndex(a => a.stem === stem))
const prev = computed(() => allArticles.value[currentIndex.value + 1] ?? null)
const next = computed(() => allArticles.value[currentIndex.value - 1] ?? null)

usePageSeo({
  title: article.value.title,
  description: article.value.description,
  image: article.value.image,
  path: articlePath(stem),
  type: 'article',
  publishedAt: article.value.date,
  byline: article.value.firma,
})
</script>

<template>
  <div class="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-10">

    <!-- Section + date -->
    <div class="flex items-center gap-3 mb-4">
      <SectionLabel :section="article.sezione" />
      <span class="w-1 h-1 bg-rule rounded-full inline-block" />
      <span class="text-xs font-sans text-muted">{{ formatDate(article.date) }}</span>
    </div>

    <!-- Title -->
    <h1 class="font-serif text-3xl md:text-5xl font-black leading-tight text-ink mb-4">
      {{ article.title }}
    </h1>

    <!-- Subtitle / description -->
    <p class="font-body italic text-lg md:text-xl text-muted leading-relaxed mb-6">
      {{ article.description }}
    </p>

    <!-- Byline -->
    <ArticleByline :article="article" name-class="font-medium text-ink"
      class="flex-wrap text-sm border-t border-b border-rule py-3 mb-8">
      <span v-if="article.tags?.length" class="flex flex-wrap gap-2 w-full sm:w-auto sm:ml-auto sm:justify-end">
        <span v-for="tag in article.tags" :key="tag"
          class="text-[10px] uppercase tracking-wider bg-rule px-2 py-0.5 rounded-sm">
          {{ tag }}
        </span>
      </span>
    </ArticleByline>

    <!-- Hero image -->
    <ArticleImage :article="article" :sizes="ARTICLE_COLUMN_SIZES" class="aspect-[16/9] bg-rule mb-8" />

    <!-- Article body. The classified stays outside `prose-article`, whose styles would reach its link and image. -->
    <div class="prose-article">
      <ContentRenderer :value="bodyParts.head" />
    </div>
    <template v-if="bodyParts.tail">
      <ClassifiedSlot position="article-text" class="mt-2 mb-8" />
      <div class="prose-article">
        <ContentRenderer :value="bodyParts.tail" />
      </div>
    </template>

    <ClassifiedSlot position="article-end" class="mt-10" />

    <!-- Article navigation -->
    <div class="grid grid-cols-2 gap-6 border-t border-rule mt-12 pt-8">
      <NuxtLink v-if="prev" :to="articlePath(prev.stem)" class="group flex flex-col gap-1">
        <span class="text-xs font-sans uppercase tracking-widest text-muted">← Precedente</span>
        <span class="font-serif font-bold text-ink group-hover:text-newsred transition-colors leading-snug">
          {{ prev.title }}
        </span>
      </NuxtLink>
      <NuxtLink v-if="next" :to="articlePath(next.stem)" class="group flex flex-col gap-1 text-right ml-auto">
        <span class="text-xs font-sans uppercase tracking-widest text-muted">Successivo →</span>
        <span class="font-serif font-bold text-ink group-hover:text-newsred transition-colors leading-snug">
          {{ next.title }}
        </span>
      </NuxtLink>
    </div>

  </div>
</template>

<style>
.prose-article {
  font-family: theme('fontFamily.body');
  font-size: 1.05rem;
  line-height: 1.85;
  color: #222;
}

.prose-article h2 {
  font-family: theme('fontFamily.serif');
  font-size: 1.6rem;
  font-weight: 700;
  margin: 2.5rem 0 1rem;
  color: theme('colors.ink');
}

.prose-article h3 {
  font-family: theme('fontFamily.serif');
  font-size: 1.25rem;
  font-weight: 700;
  margin: 2rem 0 0.75rem;
  color: theme('colors.ink');
}

.prose-article p {
  margin-bottom: 1.5rem;
}

.prose-article strong {
  font-weight: 600;
  color: theme('colors.ink');
}

.prose-article em {
  font-style: italic;
  color: #444;
}

.prose-article blockquote {
  border-left: 3px solid theme('colors.newsred');
  padding-left: 1.25rem;
  margin: 2rem 0;
  font-style: italic;
  color: #555;
}

.prose-article a {
  color: theme('colors.newsred');
  text-decoration: underline;
  text-underline-offset: 3px;
}

.prose-article ul,
.prose-article ol {
  padding-left: 1.5rem;
  margin-bottom: 1.5rem;
}

.prose-article li {
  margin-bottom: 0.4rem;
}

.prose-article img {
  width: 100%;
  margin: 2rem 0;
}

.prose-article code {
  font-family: 'Fira Code', monospace;
  font-size: 0.85em;
  background: #f4f4f4;
  padding: 0.15em 0.4em;
  border-radius: 3px;
}

.prose-article pre {
  background: #1e1e1e;
  color: #d4d4d4;
  padding: 1.25rem;
  border-radius: 4px;
  overflow-x: auto;
  margin: 2rem 0;
  font-size: 0.875rem;
}
</style>
