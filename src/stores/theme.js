import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  const isDark = ref(false)
  
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('chathub_theme')
    if (stored) {
      isDark.value = stored === 'dark'
    } else {
      isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
  }

  const updateDOM = () => {
    if (typeof document !== 'undefined') {
      if (isDark.value) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }
  
  updateDOM()

  watch(isDark, (newVal) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('chathub_theme', newVal ? 'dark' : 'light')
      updateDOM()
    }
  })

  const toggle = () => {
    isDark.value = !isDark.value
  }

  const setDark = (value) => {
    isDark.value = value
  }

  return {
    isDark,
    toggle,
    setDark
  }
})
