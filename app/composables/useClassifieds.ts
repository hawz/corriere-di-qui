// composables/useClassifieds.ts
import type { Classified, ClassifiedPosition } from '~/utils/classifieds'

/** The classified drawn for each position of the page being read. */
const useDrawnClassifieds = () =>useState<Partial<Record<ClassifiedPosition, Classified>>>('classified-draw', () => ({}))

/** Whether the page being read has classifieds: all but theirs and the error page. */
export function useShowsClassifieds() {
  const route = useRoute()
  const error = useError()
  // Netlify serves `/pubblicita` also as `/pubblicita/`.
  return computed(() => !error.value && withoutTrailingSlash(route.path) !== CLASSIFIEDS_PAGE_PATH)
}

/** The classified of a position; none until the component is mounted. */
export function useClassified(position: MaybeRefOrGetter<ClassifiedPosition>) {
  const drawn = useDrawnClassifieds()
  // The site is static: the HTML has only the empty positions. A component may hydrate after the draw: it waits for its
  // own mount, so that it starts like the HTML.
  const isMounted = shallowRef(false)
  onMounted(() => { isMounted.value = true })
  return computed(() => isMounted.value ? drawn.value[toValue(position)] : undefined)
}

/** Draws the classifieds after mount and at every change of page. The layout calls it, once for all the positions. */
export async function useClassifiedDraw() {
  const drawn = useDrawnClassifieds()
  const route = useRoute()
  // What needs the component goes before the `await`. The component mounts only after it: by then the data are here.
  let classifieds: Classified[] = []
  const draw = () => {
    drawn.value = drawClassifieds(classifieds, Object.keys(CLASSIFIED_POSITIONS) as ClassifiedPosition[])
  }
  onMounted(draw)
  // The filter of /news changes the query, not the page: the classifieds stay.
  watch(() => withoutTrailingSlash(route.path), draw)

  const page = await usePageData('pages/inserzioni')
  classifieds = page.value?.inserzioni ?? []
}
