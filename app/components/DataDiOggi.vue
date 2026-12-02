<script setup lang="ts">
// Il sito è statico: la data scritta nell'HTML sarebbe quella della build, non quella di chi legge.
// Quindi l'HTML non ha la data, e compare dopo il montaggio.
const montata = shallowRef(false)
onMounted(() => { montata.value = true })

const oggi = computed(() => formatDate(new Date(), { weekday: 'long' }))
</script>

<template>
  <!-- Il segnaposto invisibile occupa lo spazio della data più lunga: la testata non si sposta quando la data compare. -->
  <span class="relative inline-block before:invisible before:content-['mercoledì_30_settembre_2026']">
    <span v-if="montata" class="absolute left-0 top-0 whitespace-nowrap">{{ oggi }}</span>
  </span>
</template>
