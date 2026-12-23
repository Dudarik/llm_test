<script setup lang="ts">
import type { HtmlFileInfo } from '../types';
import { formatSize, prettify } from '../utils';

defineProps<{
  files: HtmlFileInfo[];
  selected: string | null;
}>();

defineEmits<{
  (e: 'select', name: string): void;
}>();
</script>

<template>
  <nav class="menu" aria-label="Список HTML-файлов">
    <p v-if="files.length === 0" class="menu-empty">Ничего не найдено</p>
    <button
      v-for="file in files"
      :key="file.name"
      type="button"
      class="menu-item"
      :class="{ active: file.name === selected }"
      :title="file.name"
      @click="$emit('select', file.name)"
    >
      <span class="menu-label">{{ prettify(file.name) }}</span>
      <span class="menu-size">{{ formatSize(file.size) }}</span>
    </button>
  </nav>
</template>
