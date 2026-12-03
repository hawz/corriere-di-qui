// composables/useSectionsWithArticles.ts
export async function useSectionsWithArticles() {
  const { data } = await useAsyncData('sections-with-articles', () =>
    queryCollection('news').select('sezione').all()
  )
  return computed(() => sectionsWithArticles(data.value ?? []))
}
