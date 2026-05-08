<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useUsersStore } from '../stores/users.js'
import { useMessagesStore } from '../stores/messages.js'
import { useThemeStore } from '../stores/theme.js'
import { formatDistanceToNow } from 'date-fns'
import Icons from './Icons.vue'

const router = useRouter()
const authStore = useAuthStore()
const usersStore = useUsersStore()
const messagesStore = useMessagesStore()
const themeStore = useThemeStore()

const showMenu = ref(false)
let unsubscribeMessages = null

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

const selectUser = (userId) => {
  usersStore.selectUser(userId)
  messagesStore.markAsRead(userId)
  router.push(`/chat/${userId}`)
}

const getLastMessagePreview = (userId) => {
  const lastMessage = messagesStore.getLastMessage(userId)
  if (!lastMessage) return 'Start a conversation...'
  
  const text = lastMessage.text.length > 30 
    ? lastMessage.text.slice(0, 30) + '...' 
    : lastMessage.text
  
  const isFromMe = lastMessage.senderId === authStore.user?.email
  return isFromMe ? `You: ${text}` : text
}

const formatTime = (userId) => {
  const lastMessage = messagesStore.getLastMessage(userId)
  if (!lastMessage) return ''
  return formatDistanceToNow(new Date(lastMessage.timestamp), { addSuffix: false })
}

const hasUnread = (userId) => {
  return messagesStore.getUnreadCount(userId) > 0
}

const getUnreadCount = (userId) => {
  return messagesStore.getUnreadCount(userId)
}

const isOnline = (user) => {
  return user.status === 'online'
}

onMounted(() => {
  usersStore.setSearchQuery('')
  
  // Initialize broadcast channel
  messagesStore.init()
  
  // Listen for new messages from other tabs to update sidebar
  unsubscribeMessages = messagesStore.onNewMessage(({ senderId, receiverId }) => {
    // Refresh sidebar preview for this conversation
    // This triggers reactivity in the computed properties
    const isCurrentUserInvolved = 
      senderId === authStore.user?.email || 
      receiverId === authStore.user?.email
    
    if (isCurrentUserInvolved) {
      // Force refresh by re-triggering the store
      messagesStore.conversations = { ...messagesStore.conversations }
    }
  })
})

onUnmounted(() => {
  if (unsubscribeMessages) unsubscribeMessages()
})
</script>

<template>
  <div class="w-full lg:w-80 xl:w-96 bg-white dark:bg-gray-800 border-r dark:border-gray-700 flex flex-col h-full">
    <!-- Header -->
    <div class="p-4 bg-whatsapp-dark dark:bg-gray-900">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-3">
          <img 
            :src="authStore.user?.avatar" 
            :alt="authStore.user?.name"
            class="w-10 h-10 rounded-full object-cover border-2 border-white/30"
          />
          <div>
            <h2 class="text-white font-semibold">{{ authStore.user?.name }}</h2>
            <p class="text-green-400 text-xs">Online</p>
          </div>
        </div>
        
        <div class="flex items-center gap-1">
          <button
            @click="themeStore.toggle"
            class="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <Icons v-if="themeStore.isDark" name="sun" :size="20" />
            <Icons v-else name="moon" :size="20" />
          </button>
          
          <div class="relative">
            <button
              @click="showMenu = !showMenu"
              class="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <Icons name="more-vertical" :size="20" />
            </button>
            
            <!-- Dropdown Menu -->
            <div 
              v-if="showMenu"
              class="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 py-2 z-50"
            >
              <button
                @click="handleLogout"
                class="w-full px-4 py-2 text-left text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <Icons name="log-out" :size="16" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Search -->
      <div class="relative">
        <Icons name="search" :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          v-model="usersStore.searchQuery"
          type="text"
          placeholder="Search or start new chat"
          class="w-full pl-10 pr-4 py-2 bg-white/10 dark:bg-gray-800/50 text-white placeholder-white/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/30"
        />
      </div>
    </div>

    <!-- Chat List -->
    <div class="flex-1 overflow-y-auto">
      <div v-if="usersStore.filteredUsers.length === 0" class="p-4 text-center text-gray-500 dark:text-gray-400">
        No users found
      </div>
      
      <div
        v-for="user in usersStore.filteredUsers"
        :key="user.id"
        @click="selectUser(user.id)"
        class="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors border-b dark:border-gray-700/50"
        :class="{ 'bg-gray-100 dark:bg-gray-700/70': usersStore.selectedUserId === user.id }"
      >
        <div class="relative flex-shrink-0">
          <img 
            :src="user.avatar" 
            :alt="user.name"
            class="w-12 h-12 rounded-full object-cover"
          />
          <span 
            class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800"
            :class="isOnline(user) ? 'bg-green-500' : 'bg-gray-400'"
          />
        </div>
        
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between">
            <h3 class="font-medium text-gray-900 dark:text-gray-100 truncate">{{ user.name }}</h3>
            <span class="text-xs text-gray-500 dark:text-gray-400">{{ formatTime(user.id) }}</span>
          </div>
          <div class="flex items-center justify-between mt-0.5">
            <p class="text-sm text-gray-500 dark:text-gray-400 truncate pr-2">
              {{ getLastMessagePreview(user.id) }}
            </p>
            <div v-if="hasUnread(user.id)" class="flex-shrink-0">
              <span class="px-2 py-0.5 bg-primary-500 text-white text-xs font-medium rounded-full">
                {{ getUnreadCount(user.id) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer Stats -->
    <div class="p-3 bg-gray-50 dark:bg-gray-900/50 border-t dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
      <div class="flex justify-between items-center">
        <span>{{ usersStore.onlineUsers.length }} online</span>
        <span v-if="messagesStore.totalUnread > 0" class="text-primary-600 dark:text-primary-400">
          {{ messagesStore.totalUnread }} unread messages
        </span>
      </div>
    </div>
  </div>
</template>
