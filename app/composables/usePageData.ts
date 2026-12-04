// composables/usePageData.ts
import type { Classified } from '~/utils/classifieds'

/** The data of the pages in `content/pages/`, one per file. */
interface PageData {
  'pages/home': {
    subtagline?: string
    ticker?: string[]
  }
  'pages/news': {
    title?: string
    hero?: { heading?: string, subheading?: string }
  }
  'pages/oroscopo': {
    segni?: string[]
    previsioni?: string[]
  }
  'pages/inserzioni': {
    inserzioni?: Classified[]
  }
  'pages/pubblicita': {
    titolo?: string
    descrizione?: string
    avviso?: string
    paragrafi?: string[]
    listino?: { titolo?: string, voci?: { spazio: string, prezzo: string }[] }
    chiusura?: string
  }
  'pages/about': {
    title?: string
    hero?: { heading?: string, image?: string }
    bio?: { paragraphs?: string[] }
    team?: { heading?: string, items?: { name: string, role: string, note: string }[] }
    mission?: { heading?: string, text?: string }
  }
}

export async function usePageData<Stem extends keyof PageData>(stem: Stem) {
  const { data } = await useAsyncData(`page-${stem}`, () =>
    queryCollection('pages').where('stem', '=', stem).first()
  )
  // The schema of the `pages` collection is empty: the fields of the file arrive in `meta`, untyped.
  // The type above is a declaration: nothing checks at run time that the file respects it.
  return computed(() => (data.value?.meta ?? null) as PageData[Stem] | null)
}
