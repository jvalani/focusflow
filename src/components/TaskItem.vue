<script setup lang="ts">
import type { Task } from '../types'

const props = defineProps<{
  task: Task
  isActive: boolean
  isDragging: boolean
  isDropTarget: boolean
}>()

const emit = defineEmits<{
  toggle: [id: string]
  remove: [id: string]
  select: [id: string]
  dragStart: [id: string]
  dragEnter: [id: string]
  drop: [id: string]
  dragEnd: []
}>()

function handleDragStart(event: DragEvent): void {
  event.dataTransfer?.setData('text/plain', props.task.id)
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
  }
  emit('dragStart', props.task.id)
}
</script>

<template>
  <li
    class="group grid grid-cols-[auto_auto_1fr_auto] items-center gap-3 rounded-md border border-transparent bg-white px-3 py-3 shadow-sm transition duration-150 ease-out hover:-translate-y-0.5 hover:border-zinc-200 hover:shadow-md dark:bg-zinc-800/80 dark:hover:border-zinc-700"
    :class="[
      isActive && !task.done ? 'border-emerald-200 bg-emerald-50/90 shadow-emerald-950/5 dark:border-emerald-800 dark:bg-emerald-950/25' : '',
      isDropTarget ? 'scale-[1.01] border-emerald-400 bg-emerald-50 ring-2 ring-emerald-500/30 dark:border-emerald-500 dark:bg-emerald-950/30' : '',
      isDragging ? 'scale-[0.98] opacity-45 shadow-none' : '',
    ]"
    draggable="true"
    @dragstart="handleDragStart"
    @dragenter.prevent="emit('dragEnter', task.id)"
    @dragover.prevent
    @drop.prevent="emit('drop', task.id)"
    @dragend="emit('dragEnd')"
  >
    <span class="grid h-8 w-8 cursor-grab place-items-center rounded-md text-zinc-400 transition group-hover:bg-zinc-100 group-hover:text-zinc-600 active:cursor-grabbing dark:text-zinc-500 dark:group-hover:bg-zinc-700 dark:group-hover:text-zinc-300" aria-hidden="true">
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="9" cy="7" r="1.5" />
        <circle cx="15" cy="7" r="1.5" />
        <circle cx="9" cy="12" r="1.5" />
        <circle cx="15" cy="12" r="1.5" />
        <circle cx="9" cy="17" r="1.5" />
        <circle cx="15" cy="17" r="1.5" />
      </svg>
    </span>

    <label class="grid h-8 w-8 place-items-center">
      <input
        class="peer sr-only"
        type="checkbox"
        :checked="task.done"
        :aria-label="`Mark ${task.title} as ${task.done ? 'open' : 'done'}`"
        @change="emit('toggle', task.id)"
      />
      <span class="grid h-6 w-6 place-items-center rounded-md border border-zinc-300 text-transparent transition duration-150 peer-checked:border-emerald-600 peer-checked:bg-emerald-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500 peer-focus-visible:ring-offset-2 dark:border-zinc-600 dark:peer-focus-visible:ring-offset-zinc-800">
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m5.5 12.5 4.2 4.2 8.8-9.4" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
    </label>

    <button
      class="min-w-0 rounded-md text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-800"
      type="button"
      :disabled="task.done"
      @click="emit('select', task.id)"
    >
      <span class="block truncate text-sm font-bold text-zinc-950 transition group-hover:text-emerald-700 dark:text-zinc-50 dark:group-hover:text-emerald-300" :class="task.done ? 'text-zinc-400 line-through dark:text-zinc-500' : ''">
        {{ task.title }}
      </span>
      <span class="mt-1 block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
        {{ task.focusBlocks }} focus block{{ task.focusBlocks === 1 ? '' : 's' }}
      </span>
    </button>

    <button
      class="grid h-9 w-9 place-items-center rounded-lg text-zinc-400 opacity-100 transition duration-150 hover:scale-105 hover:bg-rose-50 hover:text-rose-600 active:scale-95 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 sm:opacity-0 sm:group-hover:opacity-100"
      type="button"
      :aria-label="`Remove ${task.title}`"
      title="Remove task"
      @click="emit('remove', task.id)"
    >
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6.5 8.5h11M10 11v5M14 11v5M9 8.5l.6-2h4.8l.6 2M8 8.5l.7 10h6.6l.7-10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
  </li>
</template>
