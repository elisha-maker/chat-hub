<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useThemeStore } from '../stores/theme.js'
import Icons from '../components/Icons.vue'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

const email = ref('')
const password = ref('')
const error = ref('')
const isLoading = ref(false)

const handleLogin = async () => {
  console.log('Login clicked')
  error.value = ''
  
  if (!email.value.trim() || !password.value) {
    error.value = 'Please enter both email and password'
    console.log('Validation failed')
    return
  }
  
  console.log('Email:', email.value.trim(), 'Password:', password.value)
  isLoading.value = true
  
  try {
    const result = authStore.login(email.value.trim(), password.value)
    console.log('Login result:', result)
    
    if (result.success) {
      console.log('Login success, navigating...')
      await router.push('/')
      console.log('Navigation done')
    } else {
      error.value = result.error + '. Try demo credentials below or register a new account.'
    }
  } catch (e) {
    console.error('Login error:', e)
    error.value = 'An error occurred. Check console.'
  }
  
  isLoading.value = false
}

const fillDemoCredentials = () => {
  email.value = 'akima@dev.rw'
  password.value = 'pass123'
  error.value = ''
}

const clearAllData = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.removeItem('chathub_users')
    localStorage.removeItem('chathub_user')
    localStorage.removeItem('chathub_theme')
  }
  email.value = ''
  password.value = ''
  error.value = 'All data cleared! Reloading page...'
  
  // Reload after 1 second to fully reset
  setTimeout(() => {
    window.location.reload()
  }, 1000)
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 p-4">
    <div class="w-full max-w-md">
      <!-- Theme Toggle -->
      <div class="flex justify-end mb-4">
        <button
          @click="themeStore.toggle"
          class="p-2 rounded-full bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-shadow"
        >
          <Icons v-if="themeStore.isDark" name="sun" :size="20" class="text-yellow-500" />
          <Icons v-else name="moon" :size="20" class="text-gray-600" />
        </button>
      </div>

      <!-- Login Card -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-whatsapp-dark to-primary-600 p-6 text-center">
          <div class="flex justify-center mb-3">
            <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <Icons name="message-circle" :size="32" class="text-white" />
            </div>
          </div>
          <h1 class="text-2xl font-bold text-white">Kigali ChatHub</h1>
          <p class="text-primary-100 mt-1">Connect with Kigali's tech community</p>
        </div>

        <!-- Form -->
        <div class="p-6 space-y-4">
          <div v-if="error" class="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm">
            {{ error }}
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input
              v-model="email"
              type="email"
              placeholder="your@email.com"
              class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              @keyup.enter="handleLogin"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
            <input
              v-model="password"
              type="password"
              placeholder="••••••••"
              class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              @keyup.enter="handleLogin"
            />
          </div>

          <button
            @click="handleLogin"
            :disabled="isLoading"
            class="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isLoading ? 'Signing in...' : 'Sign In' }}
          </button>

          <button
            @click="fillDemoCredentials"
            type="button"
            class="w-full py-2 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
          >
            Use Demo Credentials
          </button>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t dark:border-gray-700 text-center">
          <p class="text-sm text-gray-600 dark:text-gray-400">
            Don't have an account?
            <router-link to="/register" class="text-primary-600 dark:text-primary-400 font-medium hover:underline ml-1">
              Sign up
            </router-link>
          </p>
        </div>
      </div>

      <!-- Demo credentials hint -->
      <div class="mt-4 p-3 bg-white/80 dark:bg-gray-800/80 rounded-lg text-sm">
        <p class="text-gray-600 dark:text-gray-400 mb-2"><strong>Demo Accounts:</strong></p>
        <ul class="text-gray-500 dark:text-gray-400 space-y-1 text-xs">
          <li>akima@dev.rw / pass123</li>
          <li>jean@vue.rw / vue2024</li>
          <li>marie@code.rw / code456</li>
        </ul>
      </div>
      
      <!-- Reset button -->
      <div class="mt-2 text-center">
        <button
          @click="clearAllData"
          type="button"
          class="text-xs text-gray-400 hover:text-red-500 transition-colors"
        >
          Clear all stored data
        </button>
      </div>
    </div>
  </div>
</template>
