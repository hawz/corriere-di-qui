<script setup lang="ts">
// Browsers and feed readers find the feed from any page.
const { siteName, siteUrl } = useSiteConfig()
useHead({
  link: [{ rel: 'alternate', type: 'application/rss+xml', title: siteName, href: `${siteUrl}${FEED_PATH}` }],
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
