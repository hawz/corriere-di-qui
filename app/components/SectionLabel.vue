<!-- The name of a Sezione, in its color. Margins come from the page. -->
<script setup lang="ts">
defineProps<{
  /** The slug of the Sezione. */
  section: string
}>()
</script>

<template>
  <span class="text-[10px] uppercase tracking-widest font-sans font-medium" :class="sezioneTextClass(section)">
    {{ sezioneLabel(section) }}
  </span>
</template>
