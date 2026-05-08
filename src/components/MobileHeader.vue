<script setup>
import { useAuthStore } from '../stores/auth.js'
import { useMessagesStore } from '../stores/messages.js'
import Icons from './Icons.vue'

const authStore = useAuthStore()
const messagesStore = useMessagesStore()
</script>

<template>
  <div class="bg-whatsapp-dark dark:bg-gray-900 px-4 py-3 flex items-center justify-between">
    <div class="flex items-center gap-3">
      <img 
        :src="authStore.user?.avatar" 
        :alt="authStore.user?.name"
        class="w-8 h-8 rounded-full object-cover"
      />
      <span class="text-white font-medium">Kigali ChatHub</span>
    </div>
    
    <div class="flex items-center gap-2">
      <div class="relative">
        <Icons name="bell" :size="20" class="text-white/80" />
        <span 
          v-if="messagesStore.totalUnread > 0"
          class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
        >
          {{ messagesStore.totalUnread > 9 ? '9+' : messagesStore.totalUnread }}
        </span>
      </div>
    </div>
  </div>
</template>
