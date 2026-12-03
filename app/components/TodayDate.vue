<script setup lang="ts">
// The site is static: a date written in the HTML would be the day of the build, not the reader's.
// So the HTML has no date, and it appears after mount.
const isMounted = shallowRef(false)
onMounted(() => { isMounted.value = true })

const today = computed(() => formatDate(new Date(), { weekday: 'long' }))
</script>

<template>
  <!-- The invisible placeholder takes the space of the longest date: the header does not move when the date appears. -->
  <span class="relative inline-block before:invisible before:content-['mercoledì_30_settembre_2026']">
    <span v-if="isMounted" class="absolute left-0 top-0 whitespace-nowrap">{{ today }}</span>
  </span>
</template>
