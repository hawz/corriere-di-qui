<!-- The name of a section, in its color. Margins come from the page. -->
<script setup lang="ts">
defineProps<{
  /** The slug of the section. */
  section: string
}>()
</script>

<template>
  <span class="text-[10px] uppercase tracking-widest font-sans font-medium" :class="sectionTextClass(section)">
    {{ sectionName(section) }}
  </span>
</template>
