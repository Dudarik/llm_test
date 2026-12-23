<script setup lang="ts">
import { computed } from 'vue';
import { fileUrl } from '../api';
import type { HtmlFileInfo } from '../types';
import { prettify } from '../utils';

const props = defineProps<{
  file: HtmlFileInfo;
  relaxed: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:relaxed', value: boolean): void;
}>();

/**
 * По умолчанию iframe изолирован (sandbox без allow-same-origin):
 * скрипты страницы не могут добраться до интерфейса просмотрщика.
 * «Полный доступ» добавляет allow-same-origin — нужно страницам,
 * которые используют localStorage/cookies и т.п.
 */
const sandbox = computed(() =>
  props.relaxed
    ? 'allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads'
    : 'allow-scripts allow-forms allow-popups allow-modals allow-downloads',
);

/** Пересоздаём iframe при смене файла, его содержимого или режима песочницы. */
const frameKey = computed(
  () => `${props.file.name}:${props.file.modifiedAt}:${props.relaxed}`,
);

function onToggle(event: Event): void {
  emit('update:relaxed', (event.target as HTMLInputElement).checked);
}
</script>

<template>
  <section class="viewer">
    <div class="toolbar">
      <div class="toolbar-title">
        <span class="toolbar-name">{{ prettify(file.name) }}</span>
        <span class="toolbar-file">{{ file.name }}</span>
      </div>
      <label
        class="sandbox-toggle"
        title="Снять изоляцию iframe. Нужно страницам, которые используют localStorage и т.п."
      >
        <input type="checkbox" :checked="relaxed" @change="onToggle" />
        Полный доступ
      </label>
      <a
        class="open-external"
        :href="fileUrl(file.name)"
        target="_blank"
        rel="noopener"
      >
        Открыть в новой вкладке ↗
      </a>
    </div>
    <iframe
      :key="frameKey"
      class="frame"
      :src="fileUrl(file.name)"
      :sandbox="sandbox"
      title="Просмотр HTML-файла"
    ></iframe>
  </section>
</template>
