<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { fetchFiles } from './api';
import FileMenu from './components/FileMenu.vue';
import HtmlViewer from './components/HtmlViewer.vue';
import type { HtmlFileInfo } from './types';
import { prettify } from './utils';

const files = ref<HtmlFileInfo[]>([]);
const selectedName = ref<string | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const query = ref('');
const relaxedSandbox = ref(false);

const selectedFile = computed(
  () => files.value.find((file) => file.name === selectedName.value) ?? null,
);

const menuFiles = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return files.value;
  return files.value.filter(
    (file) =>
      file.name.toLowerCase().includes(q) ||
      prettify(file.name).toLowerCase().includes(q),
  );
});

function readHash(): string | null {
  const raw = location.hash.replace(/^#/, '');
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function select(name: string): void {
  selectedName.value = name;
  const hash = `#${encodeURIComponent(name)}`;
  if (location.hash !== hash) {
    history.replaceState(null, '', hash);
  }
}

/** Загружает список файлов; выбранный файл сохраняется, если он ещё существует. */
async function refresh(initial = false): Promise<void> {
  if (initial) loading.value = true;
  try {
    const list = await fetchFiles();
    files.value = list;
    error.value = null;

    const stillExists =
      selectedName.value !== null &&
      list.some((file) => file.name === selectedName.value);
    if (!stillExists) {
      const fromHash = readHash();
      const next =
        (fromHash ? list.find((file) => file.name === fromHash) : undefined) ??
        list[0];
      if (next) {
        select(next.name);
      } else {
        selectedName.value = null;
      }
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
}

function onHashChange(): void {
  const name = readHash();
  if (name && files.value.some((file) => file.name === name)) {
    selectedName.value = name;
  }
}

const onFocus = (): void => {
  void refresh();
};

let timer: number | undefined;

onMounted(() => {
  selectedName.value = readHash();
  void refresh(true);
  // Новые файлы подхватываются автоматически: при возврате вкладки в фокус
  // и раз в 30 секунд, плюс кнопка ручного обновления.
  window.addEventListener('focus', onFocus);
  window.addEventListener('hashchange', onHashChange);
  timer = window.setInterval(() => void refresh(), 30_000);
});

onBeforeUnmount(() => {
  window.removeEventListener('focus', onFocus);
  window.removeEventListener('hashchange', onHashChange);
  if (timer !== undefined) window.clearInterval(timer);
});
</script>

<template>
  <div class="app">
    <aside class="sidebar">
      <div class="sidebar-header">
        <h1>HTML-файлы</h1>
        <button
          class="icon-btn"
          type="button"
          title="Обновить список файлов"
          :disabled="loading"
          @click="refresh()"
        >
          ⟳
        </button>
      </div>

      <input
        v-model="query"
        class="search"
        type="search"
        placeholder="Поиск по имени…"
        aria-label="Поиск по имени файла"
      />

      <FileMenu :files="menuFiles" :selected="selectedName" @select="select" />

      <div class="sidebar-footer">
        <span v-if="loading">Загрузка…</span>
        <span v-else>Всего файлов: {{ files.length }}</span>
      </div>
    </aside>

    <main class="content">
      <div v-if="error" class="error-banner" role="alert">
        <span>Не удалось загрузить список файлов: {{ error }}</span>
        <button type="button" @click="refresh()">Повторить</button>
      </div>

      <HtmlViewer
        v-if="selectedFile"
        :file="selectedFile"
        v-model:relaxed="relaxedSandbox"
      />
      <div v-else class="placeholder">
        <p v-if="loading">Загрузка…</p>
        <p v-else-if="files.length === 0">В папке пока нет HTML-файлов.</p>
        <p v-else>Выберите файл в меню слева.</p>
      </div>
    </main>
  </div>
</template>
