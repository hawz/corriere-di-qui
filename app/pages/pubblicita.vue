<script setup lang="ts">
const page = await usePageData('pages/pubblicita')

usePageSeo({
  title: 'Pubblicità',
  description: page.value?.descrizione,
  path: CLASSIFIEDS_PAGE_PATH,
})
</script>

<template>
  <div v-if="page" class="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-10">

    <div class="border-b-[3px] border-ink pb-4 mb-8 text-center">
      <h2 class="font-serif text-3xl md:text-4xl font-black text-ink">{{ page.titolo }}</h2>
    </div>

    <!-- Not in the frame of the classifieds: this page shows none. -->
    <p class="font-body text-lg leading-relaxed text-ink border-l-4 border-newsred pl-4 mb-6">
      {{ page.avviso }}
    </p>

    <p v-for="paragraph in page.paragrafi" :key="paragraph" class="font-body text-lg leading-relaxed text-ink mb-6">
      {{ paragraph }}
    </p>

    <div v-if="page.listino" class="border-t border-b border-rule py-6 mb-6">
      <h3 class="font-serif text-2xl font-bold text-ink mb-4">{{ page.listino.titolo }}</h3>
      <dl class="flex flex-col gap-3">
        <div v-for="item in page.listino.voci" :key="item.spazio" class="flex flex-col sm:flex-row sm:justify-between">
          <dt class="font-serif font-bold text-ink">{{ item.spazio }}</dt>
          <dd class="font-body italic text-muted">{{ item.prezzo }}</dd>
        </div>
      </dl>
    </div>

    <p class="font-body italic text-lg leading-relaxed text-muted">{{ page.chiusura }}</p>

    <NuxtLink to="/" class="font-sans text-sm text-newsred mt-8 inline-block">← Torna alla Prima Pagina</NuxtLink>
  </div>
</template>
