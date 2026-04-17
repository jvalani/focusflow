export type TimerMode = 'focus' | 'shortBreak' | 'longBreak'

export interface Task {
  id: string
  title: string
  done: boolean
  createdAt: number
  focusBlocks: number
}

export interface FocusStats {
  completedPomodoros: number
  totalFocusMinutes: number
  currentStreak: number
  lastFocusDate: string | null
  dailyMinutes: Record<string, number>
  dailySessions: Record<string, number>
}

export interface TimerSessionComplete {
  mode: TimerMode
  durationMinutes: number
}
