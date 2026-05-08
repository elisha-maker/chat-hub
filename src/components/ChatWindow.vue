<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useUsersStore } from '../stores/users.js'
import { useMessagesStore } from '../stores/messages.js'
import { format } from 'date-fns'
import 'emoji-picker-element'
import Icons from './Icons.vue'

const router = useRouter()
const authStore = useAuthStore()
const usersStore = useUsersStore()
const messagesStore = useMessagesStore()

const user = computed(() => usersStore.selectedUser)
const messagesContainer = ref(null)
const showEmoji = ref(false)
const emojiPickerRef = ref(null)
const newMessage = ref('')
const messages = ref([])
const cleanupFunctions = ref([])

const notificationSound = typeof Audio !== 'undefined' ? new Audio('/notification.mp3') : null

const loadMessages = () => {
  if (user.value?.id) {
    messages.value = messagesStore.getMessages(user.value.id)
  } else {
    messages.value = []
  }
}

const scrollToBottom = () => {
  setTimeout(() => {
    const container = document.querySelector('.messages-container')
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, 50)
}

const sendMessage = () => {
  if (!newMessage.value.trim() || !user.value?.id) return
  
  const messageText = newMessage.value.trim()
  messagesStore.sendMessage(user.value.id, messageText)
  loadMessages()
  newMessage.value = ''
  showEmoji.value = false
  scrollToBottom()
}

const isFromMe = (message) => {
  return message.senderId === authStore.user?.email
}

const handleNewMessage = () => {
  loadMessages()
  scrollToBottom()
  
  try {
    if (notificationSound) {
      notificationSound.play().catch(() => {})
    }
  } catch {}
  
  if (user.value && document.hidden) {
    if ('Notification' in window && Notification.permission === 'granted') {
      const lastMsg = messages.value[messages.value.length - 1]
      if (lastMsg && !isFromMe(lastMsg)) {
        new Notification(`Kigali ChatHub - ${user.value.name}`, {
          body: lastMsg.text,
          icon: user.value.avatar
        })
      }
    }
  }
}

const onEmojiSelect = (event) => {
  newMessage.value += event.detail.unicode
  showEmoji.value = false
}

const handleClickOutside = (event) => {
  if (showEmoji.value && !event.target.closest('.emoji-container')) {
    showEmoji.value = false
  }
}

let unsubscribeMessages = null

onMounted(() => {
  // Initialize broadcast channel for real-time sync
  messagesStore.init()
  
  // Listen for new messages from other tabs
  unsubscribeMessages = messagesStore.onNewMessage(({ senderId, receiverId }) => {
    // Reload messages if the new message is for current conversation
    if (senderId === user.value?.id || receiverId === user.value?.id) {
      loadMessages()
      scrollToBottom()
      messagesStore.markAsRead(user.value?.id)
      
      // Play notification sound for incoming messages
      try {
        if (notificationSound && document.hidden) {
          notificationSound.play().catch(() => {})
        }
      } catch {}
    }
  })
  
  loadMessages()
  messagesStore.markAsRead(user.value?.id)
  
  if (emojiPickerRef.value) {
    emojiPickerRef.value.addEventListener('emoji-click', onEmojiSelect)
  }
  
  document.addEventListener('click', handleClickOutside)
  scrollToBottom()
})

onUnmounted(() => {
  cleanupFunctions.value.forEach(fn => fn && fn())
  if (unsubscribeMessages) unsubscribeMessages()
  document.removeEventListener('click', handleClickOutside)
})

watch(() => user.value?.id, (newId, oldId) => {
  if (newId !== oldId) {
    cleanupFunctions.value.forEach(fn => fn && fn())
    cleanupFunctions.value = []
    loadMessages()
    messagesStore.markAsRead(newId)
    scrollToBottom()
  }
})

const goBack = () => {
  usersStore.selectUser(null)
  router.push('/')
}

const formatMessageTime = (timestamp) => {
  return format(new Date(timestamp), 'HH:mm')
}

const shouldShowDate = (message, index) => {
  if (index === 0) return true
  const prevMessage = messages.value[index - 1]
  const currentDate = new Date(message.timestamp).toDateString()
  const prevDate = new Date(prevMessage.timestamp).toDateString()
  return currentDate !== prevDate
}

const formatDate = (timestamp) => {
  const date = new Date(timestamp)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  
  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }
  return format(date, 'MMMM d, yyyy')
}

const isTyping = computed(() => {
  return user.value ? messagesStore.isTyping(user.value.id) : false
})
</script>

<template>
  <div class="flex flex-col h-full bg-[#e5ddd5] dark:bg-gray-800">
    <!-- Chat Header -->
    <div class="flex items-center justify-between px-4 py-3 bg-whatsapp-dark dark:bg-gray-900 border-b dark:border-gray-700">
      <div class="flex items-center gap-3">
        <button 
          @click="goBack"
          class="lg:hidden p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full"
        >
          <Icons name="arrow-left" :size="20" />
        </button>
        
        <div class="relative">
          <img 
            :src="user?.avatar" 
            :alt="user?.name"
            class="w-10 h-10 rounded-full object-cover"
          />
          <span 
            class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-whatsapp-dark dark:border-gray-900"
            :class="user?.status === 'online' ? 'bg-green-500' : 'bg-gray-400'"
          />
        </div>
        
        <div>
          <h3 class="text-white font-medium">{{ user?.name }}</h3>
          <p v-if="isTyping" class="text-green-400 text-xs animate-pulse">
            typing...
          </p>
          <p v-else class="text-white/70 text-xs">
            {{ user?.status === 'online' ? 'online' : 'offline' }}
          </p>
        </div>
      </div>
      
      <div class="flex items-center gap-1">
        <button class="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full">
          <Icons name="search" :size="20" />
        </button>
        <button class="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full">
          <Icons name="more-vertical" :size="20" />
        </button>
      </div>
    </div>

    <!-- Messages Area -->
    <div 
      ref="messagesContainer"
      class="flex-1 overflow-y-auto p-4 space-y-2 messages-container"
    >
      <div 
        v-for="(message, index) in messages" 
        :key="message.id"
        class="message-bubble"
      >
        <!-- Date Separator -->
        <div 
          v-if="shouldShowDate(message, index)"
          class="flex justify-center my-4"
        >
          <span class="px-3 py-1 bg-white/80 dark:bg-gray-700/80 text-gray-500 dark:text-gray-400 text-xs rounded-full">
            {{ formatDate(message.timestamp) }}
          </span>
        </div>

        <!-- Message Bubble -->
        <div 
          class="flex"
          :class="isFromMe(message) ? 'justify-end' : 'justify-start'"
        >
          <div 
            class="max-w-[70%] px-3 py-2 rounded-lg relative"
            :class="isFromMe(message)
              ? 'bg-whatsapp-light dark:bg-primary-700 text-gray-800 dark:text-gray-100 rounded-tr-sm' 
              : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-tl-sm'"
          >
            <p class="text-sm leading-relaxed">{{ message.text }}</p>
            <div class="flex items-center justify-end gap-1 mt-1">
              <span class="text-[10px] text-gray-500 dark:text-gray-400">
                {{ formatMessageTime(message.timestamp) }}
              </span>
              <Icons 
                v-if="isFromMe(message) && message.read" 
                name="check-check" 
                :size="12" 
                class="text-blue-500" 
              />
              <Icons 
                v-else-if="isFromMe(message)" 
                name="check" 
                :size="12" 
                class="text-gray-400" 
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Typing Indicator -->
      <div v-if="isTyping" class="flex justify-start">
        <div class="bg-white dark:bg-gray-700 px-4 py-3 rounded-lg rounded-tl-sm">
          <div class="flex gap-1">
            <span class="w-2 h-2 bg-gray-400 rounded-full typing-dot"></span>
            <span class="w-2 h-2 bg-gray-400 rounded-full typing-dot"></span>
            <span class="w-2 h-2 bg-gray-400 rounded-full typing-dot"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- Input Area -->
    <div class="bg-[#f0f2f5] dark:bg-gray-900 p-3 flex items-end gap-2">
      <div class="flex-1 bg-white dark:bg-gray-800 rounded-full flex items-center px-4 py-2">
        <button 
          @click="showEmoji = !showEmoji"
          class="p-1 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          <Icons name="smile" :size="24" />
        </button>
        
        <input
          v-model="newMessage"
          type="text"
          placeholder="Type a message"
          class="flex-1 mx-3 bg-transparent focus:outline-none text-gray-800 dark:text-gray-200"
          @keyup.enter="sendMessage"
        />
        
        <button class="p-1 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 lg:hidden">
          <Icons name="mic" :size="24" />
        </button>
      </div>
      
      <button
        v-if="newMessage.trim()"
        @click="sendMessage"
        class="w-10 h-10 bg-primary-600 hover:bg-primary-700 text-white rounded-full flex items-center justify-center transition-colors"
      >
        <Icons name="send" :size="20" />
      </button>
      <button
        v-else
        class="w-10 h-10 bg-primary-600 hover:bg-primary-700 text-white rounded-full flex items-center justify-center transition-colors"
      >
        <Icons name="mic" :size="20" />
      </button>
    </div>

    <!-- Emoji Picker -->
    <div 
      v-if="showEmoji" 
      class="emoji-container absolute bottom-20 right-4 z-50"
    >
      <emoji-picker ref="emojiPickerRef"></emoji-picker>
    </div>
  </div>
</template>
