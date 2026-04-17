<script setup lang="ts">
import { computed } from 'vue'
import type { FocusStats, Task } from '../types'
import { getDateKey, getLastDays } from '../utils/date'

const props = defineProps<{
  stats: FocusStats
  tasks: Task[]
}>()

const todayKey = computed(() => getDateKey())
const completedTasks = computed(() => props.tasks.filter((task) => task.done).length)
const completionRate = computed(() => (props.tasks.length ? Math.round((completedTasks.value / props.tasks.length) * 100) : 0))
const todayMinutes = computed(() => props.stats.dailyMinutes[todayKey.value] ?? 0)
const todaySessions = computed(() => props.stats.dailySessions[todayKey.value] ?? 0)
const dailyFocusGoalMinutes = 120
const todayProgressPercent = computed(() => Math.min(100, Math.round((todayMinutes.value / dailyFocusGoalMinutes) * 100)))
const focusHours = computed(() => {
  const hours = props.stats.totalFocusMinutes / 60
  return hours >= 10 ? Math.round(hours).toString() : hours.toFixed(1)
})
const lastSevenDays = computed(() =>
  getLastDays(7).map((date) => {
    const key = getDateKey(date)
    return {
      key,
      label: date.toLocaleDateString(undefined, { weekday: 'short' }),
      minutes: props.stats.dailyMinutes[key] ?? 0,
    }
  }),
)
const maxChartMinutes = computed(() => Math.max(25, ...lastSevenDays.value.map((day) => day.minutes)))

const statCards = computed(() => [
  {
    label: 'Today focus',
    value: `${todayMinutes.value}m`,
    detail: `${todaySessions.value} completed session${todaySessions.value === 1 ? '' : 's'}`,
    tone: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    label: 'All focus',
    value: `${focusHours.value}h`,
    detail: `${props.stats.completedPomodoros} pomodoros`,
    tone: 'text-sky-600 dark:text-sky-400',
  },
  {
    label: 'Task rate',
    value: `${completionRate.value}%`,
    detail: `${completedTasks.value} of ${props.tasks.length} complete`,
    tone: 'text-amber-600 dark:text-amber-400',
  },
  {
    label: 'Streak',
    value: `${props.stats.currentStreak}d`,
    detail: props.stats.currentStreak ? 'active momentum' : 'start today',
    tone: 'text-rose-600 dark:text-rose-400',
  },
])
</script>

<template>
  <section id="stats" aria-labelledby="stats-title">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-sm font-semibold uppercase text-amber-600 dark:text-amber-400">Focus stats</p>
        <h2 id="stats-title" class="mt-1 text-2xl font-black text-zinc-950 dark:text-zinc-50">Momentum dashboard</h2>
      </div>
      <p class="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Last 7 days</p>
    </div>

    <div class="mt-5 grid grid-cols-2 gap-3">
      <article
        v-for="card in statCards"
        :key="card.label"
        class="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/90"
      >
        <p class="text-xs font-bold uppercase text-zinc-500 dark:text-zinc-400">{{ card.label }}</p>
        <p class="mt-2 text-3xl font-black text-zinc-950 dark:text-zinc-50">
          <span :class="card.tone">{{ card.value }}</span>
        </p>
        <p class="mt-1 text-sm font-semibold text-zinc-500 dark:text-zinc-400">{{ card.detail }}</p>
      </article>
    </div>

    <div class="mt-4 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm transition duration-150 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/90">
      <div class="mb-5">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="text-sm font-black text-zinc-950 dark:text-zinc-50">Daily focus progress</p>
            <p class="mt-1 text-sm font-semibold text-zinc-500 dark:text-zinc-400">{{ todayMinutes }} of {{ dailyFocusGoalMinutes }} minutes</p>
          </div>
          <span class="rounded-md bg-emerald-50 px-2.5 py-1 text-sm font-black text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">{{ todayProgressPercent }}%</span>
        </div>
        <div
          class="mt-3 h-2.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
          role="progressbar"
          :aria-valuenow="todayProgressPercent"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Daily focus progress"
        >
          <div
            class="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-300 ease-out dark:from-emerald-400 dark:to-sky-300"
            :style="{ width: `${todayProgressPercent}%` }"
          ></div>
        </div>
      </div>

      <div class="flex h-44 items-end gap-2">
        <div v-for="day in lastSevenDays" :key="day.key" class="flex min-w-0 flex-1 flex-col items-center gap-2">
          <div class="flex h-32 w-full items-end rounded-md bg-zinc-100 p-1 dark:bg-zinc-800">
            <div
              class="w-full rounded-sm bg-gradient-to-t from-emerald-600 to-sky-500 transition-all dark:from-emerald-400 dark:to-sky-300"
              :style="{ height: `${Math.max(6, (day.minutes / maxChartMinutes) * 100)}%` }"
              :aria-label="`${day.label}: ${day.minutes} focus minutes`"
              role="img"
            ></div>
          </div>
          <span class="truncate text-xs font-bold text-zinc-500 dark:text-zinc-400">{{ day.label }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
