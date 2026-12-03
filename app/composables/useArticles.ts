// The Articoli for a page, newest first; with `limit`, only the newest ones.
// The cut is made inside the handler, so the page carries only the Articoli it asked for.
export async function useArticles(limit?: number) {
  const { data } = await useAsyncData(`articles-${limit ?? 'all'}`, async () =>
    sortNewestFirst(await queryCollection('news').all()).slice(0, limit)
  )
  return computed(() => data.value ?? [])
}
