<!-- The position of a classified. The frame is in the HTML at its final size, so nothing moves when the browser fills it
     after mount. Margins and the widths where it shows come from the page. -->
<script setup lang="ts">
import { NuxtLink } from '#components'
import type { ClassifiedPosition } from '~/utils/classifieds'

const props = defineProps<{ position: ClassifiedPosition }>()

// The image fills the frame edge to edge: the left side in ears and strips, the top in boxes. The texts are clamped
// inside fixed heights: today's classifieds fit whole at every width, a text at the limits of validateClassifieds may
// be cut on the narrowest frames.
const SHAPES = {
  ear: {
    root: 'w-60',
    frame: 'h-[84px]',
    // As wide as the frame is high inside its border.
    image: 'w-[76px]',
    // Left aligned explicitly: the masthead around the ears centres its text.
    textColumn: 'flex-1 px-2 text-left',
    label: 'text-[7px] leading-[10px]',
    name: 'text-xs leading-[14px]',
    slogan: 'text-[9.5px] leading-3 line-clamp-3',
    // A square crops a 4:3 image at the sides: the widths are 4/3 of the side.
    sizes: '102px',
  },
  strip: {
    root: '',
    frame: 'h-32',
    // Cropped on a phone, to leave room for the text: square, narrower on the smallest ones; whole from a tablet.
    image: 'w-24 min-[360px]:w-[120px] sm:w-40',
    textColumn: 'flex-1 px-2 sm:px-3 md:px-4 text-left',
    label: 'text-[9px] leading-3',
    name: 'text-base md:text-lg leading-5',
    slogan: 'text-xs md:text-[13px] leading-4 line-clamp-4',
    sizes: '160px',
  },
  box: {
    root: '',
    frame: 'h-full flex-col',
    image: 'w-full aspect-[4/3]',
    // Grows when the grid stretches the box to the height of the cards.
    textColumn: 'h-36 shrink-0 grow items-center px-3 text-center',
    label: 'text-[9px] leading-3',
    name: 'text-xl leading-6',
    slogan: 'text-[15px] leading-5 mt-1 line-clamp-4',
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
      <span class="relative block shrink-0 overflow-hidden" :class="shape.image">
        <!-- The name beside it says what it is: the image is decoration. Lazy, so that the ears hidden on a small
             screen are not downloaded. Out of the flow, so that its own proportions do not resize the frame. -->
        <NuxtImg v-if="classified" :src="classified.immagine" alt="" :sizes="shape.sizes" loading="lazy"
          class="absolute inset-0 w-full h-full object-cover" />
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
          <span class="font-body italic text-muted" :class="shape.slogan">
            {{ classified.slogan }}
          </span>
        </template>
      </span>
    </component>
  </div>
</template>
