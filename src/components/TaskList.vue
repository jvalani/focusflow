<script setup lang="ts">
import { computed, ref } from 'vue'
import { useKeyboardShortcuts } from '../composables/useKeyboardShortcuts'
import type { Task } from '../types'
import TaskItem from './TaskItem.vue'

const props = defineProps<{
  tasks: Task[]
  activeTaskId: string | null
}>()

const emit = defineEmits<{
  addTask: [title: string]
  toggleTask: [id: string]
  removeTask: [id: string]
  selectTask: [id: string]
  clearCompleted: []
  reorderTasks: [payload: { fromId: string; toId: string }]
}>()

const newTaskTitle = ref('')
const newTaskInput = ref<HTMLInputElement | null>(null)
const draggingId = ref<string | null>(null)
const dropTargetId = ref<string | null>(null)

const completedCount = computed(() => props.tasks.filter((task) => task.done).length)
const pendingCount = computed(() => props.tasks.length - completedCount.value)

function addTask(): void {
  const title = newTaskTitle.value.trim()
  if (!title) return

  emit('addTask', title)
  newTaskTitle.value = ''
}

function focusNewTaskInput(): void {
  newTaskInput.value?.focus()
}

function handleDrop(taskId: string): void {
  if (draggingId.value && draggingId.value !== taskId) {
    emit('reorderTasks', { fromId: draggingId.value, toId: taskId })
  }
  resetDrag()
}

function resetDrag(): void {
  draggingId.value = null
  dropTargetId.value = null
}

useKeyboardShortcuts({
  n: (event) => {
    event.preventDefault()
    focusNewTaskInput()
  },
})
</script>

<template>
  <section id="tasks" class="rounded-lg border border-zinc-200 bg-white shadow-[0_18px_55px_rgba(15,23,42,0.08)] dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-[0_18px_55px_rgba(0,0,0,0.22)]" aria-labelledby="tasks-title">
    <div class="border-b border-zinc-200 p-5 dark:border-zinc-800">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p class="text-sm font-semibold uppercase text-sky-600 dark:text-sky-400">Daily queue</p>
          <h2 id="tasks-title" class="mt-1 text-2xl font-black text-zinc-950 dark:text-zinc-50">Task manager</h2>
        </div>
        <div class="flex items-center gap-2 text-sm font-bold text-zinc-500 dark:text-zinc-400">
          <span>{{ pendingCount }} open</span>
          <span class="h-1 w-1 rounded bg-zinc-300 dark:bg-zinc-700" aria-hidden="true"></span>
          <span>{{ completedCount }} done</span>
        </div>
      </div>

      <form class="mt-5 grid grid-cols-[1fr_auto] gap-2" @submit.prevent="addTask">
        <label class="sr-only" for="new-task">New task</label>
        <input
          id="new-task"
          ref="newTaskInput"
          v-model="newTaskTitle"
          class="h-12 min-w-0 rounded-lg border border-zinc-200 bg-zinc-50 px-4 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400 dark:focus:bg-zinc-900"
          type="text"
          placeholder="Add a focused task"
        />
        <button
          class="grid h-12 w-12 place-items-center rounded-lg bg-zinc-950 text-white shadow-sm transition duration-150 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-emerald-200 dark:focus:ring-offset-zinc-900"
          type="submit"
          aria-label="Add task"
          title="Add task"
        >
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
          </svg>
        </button>
      </form>
    </div>

    <div class="p-3">
      <TransitionGroup
        v-if="tasks.length"
        name="task-list"
        tag="ul"
        class="flex flex-col gap-2 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100/60 p-2 dark:border-zinc-800 dark:bg-zinc-800/45"
      >
        <TaskItem
          v-for="task in tasks"
          :key="task.id"
          :task="task"
          :is-active="activeTaskId === task.id"
          :is-dragging="draggingId === task.id"
          :is-drop-target="dropTargetId === task.id"
          @toggle="emit('toggleTask', $event)"
          @remove="emit('removeTask', $event)"
          @select="emit('selectTask', $event)"
          @drag-start="draggingId = $event"
          @drag-enter="dropTargetId = $event"
          @drop="handleDrop"
          @drag-end="resetDrag"
        />
      </TransitionGroup>

      <Transition name="fade-scale">
        <div v-if="!tasks.length" class="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center dark:border-zinc-700 dark:bg-zinc-800/60">
          <p class="text-sm font-bold text-zinc-950 dark:text-zinc-50">No tasks yet</p>
          <p class="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Add one priority and start a focus block.</p>
        </div>
      </Transition>

      <div v-if="completedCount" class="mt-3 flex justify-end">
        <button
          class="rounded-md px-3 py-2 text-sm font-bold text-zinc-500 transition duration-150 hover:bg-zinc-100 hover:text-zinc-950 active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          type="button"
          @click="emit('clearCompleted')"
        >
          Clear done
        </button>
      </div>
    </div>
  </section>
</template>
