<script setup>
import { onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useUsersStore } from '../stores/users.js'
import { useMessagesStore } from '../stores/messages.js'
import { useNotifications } from '../composables/useNotifications.js'
import Sidebar from '../components/Sidebar.vue'
import ChatWindow from '../components/ChatWindow.vue'
import MobileHeader from '../components/MobileHeader.vue'

const route = useRoute()
const authStore = useAuthStore()
const usersStore = useUsersStore()
const messagesStore = useMessagesStore()
const { requestPermission } = useNotifications()

let statusCleanup = null

onMounted(() => {
  requestPermission()
  statusCleanup = usersStore.simulateStatusChanges()
  
  const userId = route.params.userId
  if (userId) {
    const id = parseInt(userId)
    if (!isNaN(id)) {
      usersStore.selectUser(id)
      messagesStore.markAsRead(id)
    }
  }
})

onUnmounted(() => {
  if (statusCleanup) statusCleanup()
})

watch(() => route.params.userId, (newUserId) => {
  if (newUserId) {
    const id = parseInt(newUserId)
    if (!isNaN(id)) {
      usersStore.selectUser(id)
      messagesStore.markAsRead(id)
    }
  } else {
    usersStore.selectUser(null)
  }
})
</script>

<template>
  <div class="h-screen flex bg-white dark:bg-gray-900 overflow-hidden">
    <!-- Mobile Header -->
    <MobileHeader class="lg:hidden" />
    
    <!-- Sidebar -->
    <Sidebar 
      class="hidden lg:flex flex-shrink-0"
      :class="{ 'hidden': usersStore.selectedUserId }"
    />
    
    <!-- Mobile Sidebar Overlay -->
    <div 
      v-if="!usersStore.selectedUserId"
      class="lg:hidden fixed inset-0 z-10 bg-white dark:bg-gray-900"
    >
      <Sidebar />
    </div>

    <!-- Chat Window -->
    <div 
      class="flex-1 flex flex-col min-w-0"
      :class="{ 'hidden lg:flex': !usersStore.selectedUserId }"
    >
      <ChatWindow v-if="usersStore.selectedUserId" />
      <div 
        v-else 
        class="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-800"
      >
        <div class="text-center p-8">
          <div class="w-20 h-20 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
            </svg>
          </div>
          <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Welcome to Kigali ChatHub</h2>
          <p class="text-gray-500 dark:text-gray-400">Select a conversation to start messaging</p>
        </div>
      </div>
    </div>
  </div>
</template>
