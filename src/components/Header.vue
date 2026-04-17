<script setup lang="ts">
defineProps<{
  isDark: boolean
  openTasks: number
  completedPomodoros: number
}>()

const emit = defineEmits<{
  toggleTheme: []
}>()
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/90">
    <div class="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      <a href="#top" class="flex min-w-0 items-center gap-3" aria-label="FocusFlow home">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-zinc-950 text-sm font-black text-white shadow-sm dark:bg-zinc-50 dark:text-zinc-950">
          FF
        </span>
        <span class="min-w-0">
          <span class="block text-base font-bold text-zinc-950 dark:text-zinc-50">FocusFlow</span>
          <span class="block text-xs font-medium text-zinc-500 dark:text-zinc-400">Focused work, visible progress</span>
        </span>
      </a>

      <nav class="hidden items-center gap-2 md:flex" aria-label="Primary navigation">
        <a class="rounded-md px-3 py-2 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50" href="#timer">
          Timer
        </a>
        <a class="rounded-md px-3 py-2 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50" href="#tasks">
          Tasks
        </a>
        <a class="rounded-md px-3 py-2 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50" href="#stats">
          Stats
        </a>
      </nav>

      <div class="flex items-center gap-2">
        <div class="hidden items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-600 shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 sm:flex">
          <span>{{ openTasks }} open</span>
          <span class="h-1 w-1 rounded bg-zinc-300 dark:bg-zinc-700" aria-hidden="true"></span>
          <span>{{ completedPomodoros }} sessions</span>
        </div>
        <button
          class="grid h-10 w-10 place-items-center rounded-lg border border-zinc-200 bg-white text-zinc-700 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-zinc-300 hover:text-zinc-950 active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50 dark:focus:ring-offset-zinc-900"
          type="button"
          :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="emit('toggleTheme')"
        >
          <svg v-if="isDark" class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 3v2.5M12 18.5V21M4.93 4.93 6.7 6.7M17.3 17.3l1.77 1.77M3 12h2.5M18.5 12H21M4.93 19.07 6.7 17.3M17.3 6.7l1.77-1.77" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            <circle cx="12" cy="12" r="4.25" stroke="currentColor" stroke-width="1.8" />
          </svg>
          <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20.25 14.28A7.7 7.7 0 0 1 9.72 3.75 8.35 8.35 0 1 0 20.25 14.28Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  </header>
</template>
