<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useKeyboardShortcuts } from '../composables/useKeyboardShortcuts'
import type { TimerMode, TimerSessionComplete } from '../types'

defineProps<{
  activeTaskTitle: string | null
}>()

const emit = defineEmits<{
  sessionComplete: [payload: TimerSessionComplete]
}>()

const modeOptions: Array<{
  id: TimerMode
  label: string
  seconds: number
  eyebrow: string
  ring: string
}> = [
  { id: 'focus', label: 'Focus', seconds: 25 * 60, eyebrow: 'Deep work', ring: '#059669' },
  { id: 'shortBreak', label: 'Short', seconds: 5 * 60, eyebrow: 'Reset', ring: '#0ea5e9' },
  { id: 'longBreak', label: 'Long', seconds: 15 * 60, eyebrow: 'Recover', ring: '#f59e0b' },
]

const selectedMode = ref<TimerMode>('focus')
const remainingSeconds = ref(modeOptions[0].seconds)
const isRunning = ref(false)
let intervalId: ReturnType<typeof window.setInterval> | undefined

const radius = 108
const circumference = 2 * Math.PI * radius

const currentMode = computed(() => modeOptions.find((mode) => mode.id === selectedMode.value) ?? modeOptions[0])
const totalSeconds = computed(() => currentMode.value.seconds)
const elapsedSeconds = computed(() => totalSeconds.value - remainingSeconds.value)
const progressPercent = computed(() => Math.min(100, Math.max(0, (elapsedSeconds.value / totalSeconds.value) * 100)))
const ringOffset = computed(() => circumference - (progressPercent.value / 100) * circumference)
const formattedTime = computed(() => {
  const minutes = Math.floor(remainingSeconds.value / 60)
  const seconds = remainingSeconds.value % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})
const statusLabel = computed(() => (isRunning.value ? 'In progress' : remainingSeconds.value === totalSeconds.value ? 'Ready' : 'Paused'))

function stopTimer(): void {
  if (intervalId) {
    window.clearInterval(intervalId)
    intervalId = undefined
  }
  isRunning.value = false
}

function completeCurrentMode(): void {
  const completedMode = currentMode.value
  stopTimer()

  if (completedMode.id === 'focus') {
    emit('sessionComplete', {
      mode: completedMode.id,
      durationMinutes: Math.round(completedMode.seconds / 60),
    })
    selectedMode.value = 'shortBreak'
    return
  }

  selectedMode.value = 'focus'
}

function tick(): void {
  if (remainingSeconds.value <= 1) {
    remainingSeconds.value = 0
    completeCurrentMode()
    return
  }

  remainingSeconds.value -= 1
}

function startTimer(): void {
  if (isRunning.value) return

  isRunning.value = true
  intervalId = window.setInterval(tick, 1000)
}

function toggleTimer(): void {
  if (isRunning.value) {
    stopTimer()
    return
  }

  startTimer()
}

function resetTimer(): void {
  stopTimer()
  remainingSeconds.value = totalSeconds.value
}

function selectMode(mode: TimerMode): void {
  if (selectedMode.value === mode) return
  selectedMode.value = mode
}

useKeyboardShortcuts({
  space: (event) => {
    event.preventDefault()
    toggleTimer()
  },
  r: () => {
    resetTimer()
  },
  '1': () => selectMode('focus'),
  '2': () => selectMode('shortBreak'),
  '3': () => selectMode('longBreak'),
})

watch(selectedMode, () => {
  resetTimer()
})

watch(
  [formattedTime, isRunning],
  ([time, running]) => {
    document.title = running ? `${time} - FocusFlow` : 'FocusFlow'
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  stopTimer()
  document.title = 'FocusFlow'
})
</script>

<template>
  <section id="timer" class="rounded-lg border border-zinc-200 bg-white p-4 shadow-[0_24px_70px_rgba(15,23,42,0.12)] transition duration-200 hover:shadow-[0_28px_80px_rgba(15,23,42,0.14)] dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-[0_24px_70px_rgba(0,0,0,0.24)] sm:p-5" aria-labelledby="timer-title">
    <div class="flex flex-col gap-4 sm:gap-5">
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase text-emerald-600 dark:text-emerald-400">{{ currentMode.eyebrow }}</p>
          <h2 id="timer-title" class="mt-1 text-xl font-black text-zinc-950 dark:text-zinc-50 sm:text-2xl">Pomodoro timer</h2>
        </div>
        <Transition name="timer-state" mode="out-in">
          <span :key="statusLabel" class="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm font-bold text-zinc-600 shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {{ statusLabel }}
          </span>
        </Transition>
      </div>

      <div class="grid grid-cols-3 gap-2 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800" role="tablist" aria-label="Timer mode">
        <button
          v-for="mode in modeOptions"
          :key="mode.id"
          class="h-10 rounded-md text-sm font-bold transition duration-150 hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-500"
          :class="selectedMode === mode.id ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-700 dark:text-zinc-50' : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50'"
          type="button"
          role="tab"
          :aria-selected="selectedMode === mode.id"
          @click="selectMode(mode.id)"
        >
          {{ mode.label }}
        </button>
      </div>

      <div class="relative mx-auto grid aspect-square w-full max-w-[13.5rem] place-items-center sm:max-w-[18rem]">
        <svg class="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
          <circle cx="120" cy="120" :r="radius" stroke="currentColor" stroke-width="12" class="text-zinc-100 dark:text-zinc-800" fill="none" />
          <circle
            cx="120"
            cy="120"
            :r="radius"
            :stroke="currentMode.ring"
            stroke-width="12"
            stroke-linecap="round"
            fill="none"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="ringOffset"
          />
        </svg>
        <div class="relative text-center">
          <Transition name="timer-state" mode="out-in">
            <p :key="isRunning ? 'running' : 'idle'" class="font-mono text-5xl font-black leading-none text-zinc-950 dark:text-zinc-50 sm:text-6xl" aria-live="polite">{{ formattedTime }}</p>
          </Transition>
          <p class="mt-3 max-w-56 break-words text-sm font-semibold text-zinc-500 dark:text-zinc-400">
            {{ activeTaskTitle ?? 'Choose a task to anchor this block' }}
          </p>
        </div>
      </div>

      <div class="grid grid-cols-[1fr_auto] gap-3">
        <button
          class="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-black text-white shadow-sm transition duration-150 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-emerald-200 dark:focus:ring-offset-zinc-900"
          type="button"
          :aria-label="isRunning ? 'Pause timer' : 'Start timer'"
          :title="isRunning ? 'Space: pause timer' : 'Space: start timer'"
          @click="toggleTimer"
        >
          <Transition name="timer-state" mode="out-in">
            <svg v-if="isRunning" key="pause" class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M8 5.75v12.5M16 5.75v12.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
            </svg>
            <svg v-else key="play" class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m9 6.75 8.25 5.25L9 17.25V6.75Z" fill="currentColor" />
            </svg>
          </Transition>
          {{ isRunning ? 'Pause' : 'Start' }}
        </button>
        <button
          class="grid h-12 w-12 place-items-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition duration-150 hover:-translate-y-0.5 hover:border-zinc-300 hover:text-zinc-950 active:scale-[0.95] focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50 dark:focus:ring-offset-zinc-900"
          type="button"
          aria-label="Reset timer"
          title="R: reset timer"
          @click="resetTimer"
        >
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7.2 8.2A6.8 6.8 0 1 1 5.6 13M7.2 8.2H3.8M7.2 8.2V4.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  </section>
</template>
