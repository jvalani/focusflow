<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Header from './components/Header.vue'
import Stats from './components/Stats.vue'
import TaskList from './components/TaskList.vue'
import Timer from './components/Timer.vue'
import type { FocusStats, Task, TimerSessionComplete } from './types'
import { addDays, getDateKey } from './utils/date'
import { readStorage, writeStorage } from './utils/storage'

const TASKS_STORAGE_KEY = 'focusflow.tasks'
const STATS_STORAGE_KEY = 'focusflow.stats'
const THEME_STORAGE_KEY = 'focusflow.darkMode'
const ACTIVE_TASK_STORAGE_KEY = 'focusflow.activeTask'

function createId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
}

function createTask(title: string): Task {
  return {
    id: createId(),
    title,
    done: false,
    createdAt: Date.now(),
    focusBlocks: 0,
  }
}

function seedTasks(): Task[] {
  return [
    createTask('Plan the highest leverage work block'),
    createTask('Ship one meaningful improvement'),
    createTask('Review the next focus queue'),
  ]
}

function normalizeTasks(tasks: Task[]): Task[] {
  return tasks.map((task) => ({
    ...task,
    focusBlocks: task.focusBlocks ?? 0,
  }))
}

function defaultStats(): FocusStats {
  return {
    completedPomodoros: 0,
    totalFocusMinutes: 0,
    currentStreak: 0,
    lastFocusDate: null,
    dailyMinutes: {},
    dailySessions: {},
  }
}

function loadStats(): FocusStats {
  const storedStats = readStorage<Partial<FocusStats>>(STATS_STORAGE_KEY, {})

  return {
    ...defaultStats(),
    ...storedStats,
    dailyMinutes: storedStats.dailyMinutes ?? {},
    dailySessions: storedStats.dailySessions ?? {},
  }
}

function getInitialTheme(): boolean {
  const savedTheme = readStorage<boolean | null>(THEME_STORAGE_KEY, null)
  if (savedTheme !== null) return savedTheme

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}

const tasks = ref<Task[]>(normalizeTasks(readStorage(TASKS_STORAGE_KEY, seedTasks())))
const stats = ref<FocusStats>(loadStats())
const activeTaskId = ref<string | null>(readStorage(ACTIVE_TASK_STORAGE_KEY, null))
const isDark = ref(getInitialTheme())

const openTasks = computed(() => tasks.value.filter((task) => !task.done))
const activeTask = computed(() => {
  const selectedTask = tasks.value.find((task) => task.id === activeTaskId.value)
  return selectedTask && !selectedTask.done ? selectedTask : openTasks.value[0] ?? null
})

watch(
  tasks,
  (nextTasks) => {
    writeStorage(TASKS_STORAGE_KEY, nextTasks)
  },
  { deep: true },
)

watch(
  stats,
  (nextStats) => {
    writeStorage(STATS_STORAGE_KEY, nextStats)
  },
  { deep: true },
)

watch(activeTask, (task) => {
  activeTaskId.value = task?.id ?? null
})

watch(activeTaskId, (taskId) => {
  writeStorage(ACTIVE_TASK_STORAGE_KEY, taskId)
})

watch(
  isDark,
  (enabled) => {
    document.documentElement.classList.toggle('dark', enabled)
    writeStorage(THEME_STORAGE_KEY, enabled)
  },
  { immediate: true },
)

function addTask(title: string): void {
  const task = createTask(title)
  tasks.value = [task, ...tasks.value]
  activeTaskId.value = task.id
}

function toggleTask(taskId: string): void {
  tasks.value = tasks.value.map((task) => (task.id === taskId ? { ...task, done: !task.done } : task))
}

function removeTask(taskId: string): void {
  tasks.value = tasks.value.filter((task) => task.id !== taskId)
}

function selectTask(taskId: string): void {
  const task = tasks.value.find((candidate) => candidate.id === taskId)
  if (task && !task.done) {
    activeTaskId.value = task.id
  }
}

function clearCompleted(): void {
  tasks.value = tasks.value.filter((task) => !task.done)
}

function reorderTasks(payload: { fromId: string; toId: string }): void {
  const fromIndex = tasks.value.findIndex((task) => task.id === payload.fromId)
  const toIndex = tasks.value.findIndex((task) => task.id === payload.toId)

  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return

  const nextTasks = [...tasks.value]
  const [movedTask] = nextTasks.splice(fromIndex, 1)
  nextTasks.splice(toIndex, 0, movedTask)
  tasks.value = nextTasks
}

function updateStatsForFocusSession(durationMinutes: number): void {
  const today = getDateKey()
  const yesterday = getDateKey(addDays(new Date(), -1))
  const lastFocusDate = stats.value.lastFocusDate
  const currentStreak =
    lastFocusDate === today ? stats.value.currentStreak : lastFocusDate === yesterday ? stats.value.currentStreak + 1 : 1

  stats.value = {
    ...stats.value,
    completedPomodoros: stats.value.completedPomodoros + 1,
    totalFocusMinutes: stats.value.totalFocusMinutes + durationMinutes,
    currentStreak,
    lastFocusDate: today,
    dailyMinutes: {
      ...stats.value.dailyMinutes,
      [today]: (stats.value.dailyMinutes[today] ?? 0) + durationMinutes,
    },
    dailySessions: {
      ...stats.value.dailySessions,
      [today]: (stats.value.dailySessions[today] ?? 0) + 1,
    },
  }
}

function addFocusBlockToActiveTask(): void {
  const taskId = activeTask.value?.id
  if (!taskId) return

  tasks.value = tasks.value.map((task) => (task.id === taskId ? { ...task, focusBlocks: task.focusBlocks + 1 } : task))
}

function handleSessionComplete(payload: TimerSessionComplete): void {
  if (payload.mode !== 'focus') return

  updateStatsForFocusSession(payload.durationMinutes)
  addFocusBlockToActiveTask()
}
</script>

<template>
  <div id="top" class="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50">
    <Header
      :is-dark="isDark"
      :open-tasks="openTasks.length"
      :completed-pomodoros="stats.completedPomodoros"
      @toggle-theme="isDark = !isDark"
    />

    <main>
      <section class="border-b border-zinc-200 bg-[linear-gradient(135deg,#f8fafc_0%,#f2fbf7_46%,#eff8ff_100%)] dark:border-zinc-800 dark:bg-[linear-gradient(135deg,#18181b_0%,#17211d_48%,#17202a_100%)]">
        <div class="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-14">
          <div class="flex flex-col justify-center">
            <p class="inline-flex w-fit rounded-md border border-emerald-200 bg-white/80 px-3 py-1.5 text-sm font-bold text-emerald-700 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
              Premium focus operating system
            </p>
            <h1 class="mt-5 max-w-3xl text-4xl font-black leading-[1.02] text-zinc-950 dark:text-zinc-50 sm:mt-6 sm:text-6xl">
              FocusFlow
            </h1>
            <p class="mt-4 max-w-2xl text-base font-medium leading-7 text-zinc-600 dark:text-zinc-300 sm:mt-5 sm:text-lg sm:leading-8">
              Run focused work blocks, keep the task queue honest, and see the progress that compounds across the week.
            </p>

            <div class="mt-8 hidden max-w-xl grid-cols-3 gap-3 sm:grid">
              <div class="rounded-lg border border-zinc-200 bg-white/80 p-4 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/75">
                <p class="text-2xl font-black text-zinc-950 dark:text-zinc-50">{{ openTasks.length }}</p>
                <p class="mt-1 text-sm font-bold text-zinc-500 dark:text-zinc-400">Open tasks</p>
              </div>
              <div class="rounded-lg border border-zinc-200 bg-white/80 p-4 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/75">
                <p class="text-2xl font-black text-emerald-600 dark:text-emerald-400">{{ stats.completedPomodoros }}</p>
                <p class="mt-1 text-sm font-bold text-zinc-500 dark:text-zinc-400">Pomodoros</p>
              </div>
              <div class="rounded-lg border border-zinc-200 bg-white/80 p-4 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/75">
                <p class="text-2xl font-black text-sky-600 dark:text-sky-400">{{ stats.totalFocusMinutes }}m</p>
                <p class="mt-1 text-sm font-bold text-zinc-500 dark:text-zinc-400">Focus time</p>
              </div>
            </div>
          </div>

          <Timer :active-task-title="activeTask?.title ?? null" @session-complete="handleSessionComplete" />
        </div>
      </section>

      <section class="border-b border-zinc-200 bg-white py-10 dark:border-zinc-800 dark:bg-zinc-900">
        <div class="mx-auto grid w-full max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[1.12fr_0.88fr] lg:px-8">
          <TaskList
            :tasks="tasks"
            :active-task-id="activeTask?.id ?? null"
            @add-task="addTask"
            @toggle-task="toggleTask"
            @remove-task="removeTask"
            @select-task="selectTask"
            @clear-completed="clearCompleted"
            @reorder-tasks="reorderTasks"
          />
          <Stats :stats="stats" :tasks="tasks" />
        </div>
      </section>
    </main>
  </div>
</template>
