<!-- The position of a classified. The frame is in the HTML at its final size, so nothing moves when the browser fills it
     after mount. Margins and the widths where it shows come from the page. -->
<script setup lang="ts">
import { NuxtLink } from '#components'
import type { ClassifiedPosition } from '~/utils/classifieds'

const props = defineProps<{ position: ClassifiedPosition }>()

// The texts are clamped inside fixed heights: with the limits of validateClassifieds no text is cut.
const SHAPES = {
  ear: {
    root: 'w-60',
    frame: 'h-[84px] items-center gap-2 px-2',
    image: 'w-11 h-11',
    textColumn: '',
    label: 'text-[7px] leading-[10px]',
    name: 'text-xs leading-[14px]',
    slogan: 'text-[9.5px] leading-3',
    // A square crops a 4:3 image at the sides: the widths are 4/3 of the side.
    sizes: '59px',
  },
  strip: {
    root: '',
    frame: 'h-32 items-center justify-center gap-3 md:gap-4 px-3',
    image: 'w-20 h-20',
    textColumn: '',
    label: 'text-[9px] leading-3',
    name: 'text-base md:text-lg leading-5',
    slogan: 'text-xs md:text-[13px] leading-4',
    sizes: '107px',
  },
  box: {
    root: '',
    frame: 'h-full flex-col justify-center gap-2 p-3 text-center',
    image: 'w-full aspect-[16/9]',
    textColumn: 'h-28 items-center',
    label: 'text-[9px] leading-3',
    name: 'text-base leading-[22px]',
    slogan: 'text-[13px] leading-[18px]',
    sizes: 'sm:100vw md:304px',
  },
}

const showsClassifieds = useShowsClassifieds()
const classified = useClassified(() => props.position)
const shape = computed(() => SHAPES[CLASSIFIED_POSITIONS[props.position]])
</script>

<template>
  <div v-if="showsClassifieds" :data-classified="position" :class="shape.root">
    <component :is="classified ? NuxtLink : 'div'" :to="classified ? CLASSIFIEDS_PAGE_PATH : undefined"
      class="group flex overflow-hidden bg-parchment border-4 border-double border-ink
             focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newsred"
      :class="shape.frame">
      <span class="block shrink-0 overflow-hidden" :class="shape.image">
        <!-- The name beside it says what it is: the image is decoration. Lazy, so that the ears hidden on a small
             screen are not downloaded. -->
        <NuxtImg v-if="classified" :src="classified.immagine" alt="" :sizes="shape.sizes" loading="lazy"
          class="w-full h-full object-cover" />
      </span>
      <span class="flex flex-col justify-center min-w-0" :class="shape.textColumn">
        <template v-if="classified">
          <span class="block uppercase tracking-[0.2em] font-sans font-medium text-muted" :class="shape.label">
            Pubblicità
          </span>
          <span class="font-serif font-bold text-ink line-clamp-2 group-hover:text-newsred transition-colors"
            :class="shape.name">
            {{ classified.nome }}
          </span>
          <span class="font-body italic text-muted line-clamp-3" :class="shape.slogan">
            {{ classified.slogan }}
          </span>
        </template>
      </span>
    </component>
  </div>
</template>
