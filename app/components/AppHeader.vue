<script setup lang="ts">
import type { MenuEntry } from '~/utils/navigation'

const route = useRoute()
// Netlify serves `/about` as `/about/`: without the slash the menu would not know the page it is on.
const currentPath = computed(() => withoutTrailingSlash(route.path))
const currentSection = computed(() => route.query[SECTION_PARAM])
// RouterLink ignores the query, so on `/news` every Section link would be marked as the current page.
// 'false' replaces `page` on the links of the other Sections.
const ariaCurrent = ({ section }: MenuEntry) => (!section || currentSection.value === section ? 'page' : 'false')
// The entry the menus highlight: a section by the filter of the address, any other page by its path.
const isCurrent = ({ path, section }: MenuEntry) =>
  section ? currentSection.value === section : currentPath.value === path
const menuOpen = ref(false)

// Closes the menu on a route change
watch(() => route.path, () => { menuOpen.value = false })

// The build does not prerender the addresses with `?sezione=`: the page starts unfiltered, then Nuxt moves to the real
// address. Nuxt 4.7 does it as soon as the page is ready. The header, which does `await`, may hydrate later: it starts
// already from the real address, and in production Vue does not correct classes that differ from the HTML, so the
// active menu entry stays the one of the build.
// The `key` that changes on mount redraws the menu.
const isMounted = shallowRef(false)
onMounted(() => { isMounted.value = true })

const page = await usePageData('pages/home')
const tickerDuration = computed(() => `${tickerSeconds(page.value?.ticker)}s`)
const sections = await useSectionsWithArticles()
const entries = computed(() => menuEntries(sections.value))
</script>

<template>
  <header>
    <!-- Ticker -->
    <div class="bg-newsred text-white text-xs font-sans font-medium tracking-widest overflow-hidden">
      <div class="ticker-wrap py-1">
        <div class="ticker-content flex gap-8 whitespace-nowrap" :style="{ animationDuration: tickerDuration }">
          <!-- Twice: the animation scrolls by half, so the second copy takes the place of the first. -->
          <template v-for="copy in 2" :key="copy">
            <span v-for="(item, i) in page?.ticker" :key="i" class="flex items-center gap-3">
              <span class="opacity-60">■</span>{{ item }}
            </span>
          </template>
        </div>
      </div>
    </div>

    <!-- Masthead -->
    <div class="relative border-b-[3px] border-ink px-4 md:px-6 py-3 text-center">
      <!-- The ears: only where there is room beside title and motto, above the row with date and menu. -->
      <ClassifiedSlot position="ear-left" class="hidden lg:block absolute left-6 top-1" />
      <ClassifiedSlot position="ear-right" class="hidden lg:block absolute right-6 top-1" />

      <NuxtLink to="/">
        <h1 class="font-serif text-3xl md:text-5xl font-black tracking-tight leading-none text-ink">
          {{ SITE_NAME }}
        </h1>
      </NuxtLink>
      <p class="font-body italic text-xs md:text-sm text-newsred mt-1">
        {{ TAGLINE }}
      </p>

      <!-- Meta row desktop -->
      <div class="hidden md:flex justify-between items-center text-xs text-muted
                  border-t border-rule mt-2 pt-2 font-sans">
        <TodayDate />
        <nav :key="String(isMounted)" class="flex gap-5">
          <NuxtLink v-for="entry in entries" :key="entry.path" :to="entry.path"
            :aria-current-value="ariaCurrent(entry)"
            class="uppercase tracking-widest hover:text-newsred transition-colors"
            :class="{ 'text-newsred border-b border-newsred': isCurrent(entry) }">
            {{ entry.label }}
          </NuxtLink>
        </nav>
        <span>{{ page?.subtagline }}</span>
      </div>

      <!-- Meta row mobile: date + hamburger -->
      <div class="flex md:hidden justify-between items-center border-t border-rule mt-2 pt-2">
        <TodayDate class="text-xs text-muted font-sans" />
        <button class="text-ink p-1" :aria-expanded="menuOpen" aria-label="Apri menu" @click="menuOpen = !menuOpen">
          <!-- Hamburger icon -->
          <svg v-if="!menuOpen" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
            stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <!-- Close icon -->
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
            stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile menu dropdown -->
    <nav v-if="menuOpen" class="md:hidden border-b border-rule bg-white">
      <NuxtLink v-for="entry in entries" :key="entry.path" :to="entry.path"
        :aria-current-value="ariaCurrent(entry)" class="block px-4 py-3 text-xs uppercase tracking-widest font-sans
               border-b border-rule last:border-b-0 text-ink hover:text-newsred hover:bg-gray-50 transition-colors"
        :class="{ 'text-newsred': isCurrent(entry) }" @click="menuOpen = false">
        {{ entry.label }}
      </NuxtLink>
    </nav>
  </header>
</template>

<style scoped>
.ticker-wrap {
  width: 100%;
  overflow: hidden;
}

.ticker-content {
  display: inline-flex;
  animation: ticker linear infinite;
}

@keyframes ticker {
  0% {
    transform: translateX(0);
  }

  100% {
    transform: translateX(-50%);
  }
}
</style>
