import { defineStore } from 'pinia'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from './auth.js'

// Helper to create conversation key from two user IDs
const getConversationKey = (user1, user2) => {
  return [user1, user2].sort().join('_')
}

// Load conversations from localStorage
const loadConversationsFromStorage = () => {
  if (typeof window === 'undefined' || !window.localStorage) return {}
  try {
    const stored = localStorage.getItem('chathub_conversations')
    return stored ? JSON.parse(stored) : {}
  } catch {
    return {}
  }
}

// Save conversations to localStorage
const saveConversationsToStorage = (conversations) => {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    localStorage.setItem('chathub_conversations', JSON.stringify(conversations))
  } catch (e) {
    console.error('Failed to save conversations:', e)
  }
}

// Create broadcast channel for cross-tab communication
const createBroadcastChannel = () => {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    return new BroadcastChannel('chathub_messages')
  }
  return null
}

export const useMessagesStore = defineStore('messages', () => {
  const authStore = useAuthStore()
  const conversations = ref(loadConversationsFromStorage())
  const typingUsers = ref(new Set())
  const broadcastChannel = ref(null)
  const messageCallbacks = ref([]) // Callbacks for new message notifications
  
  // Get current user's email
  const currentUser = computed(() => authStore.user?.email)
  
  // Setup broadcast channel for real-time sync
  const setupBroadcastChannel = () => {
    if (broadcastChannel.value) return
    
    broadcastChannel.value = createBroadcastChannel()
    if (!broadcastChannel.value) return
    
    broadcastChannel.value.onmessage = (event) => {
      const { type, key, message, senderId, receiverId } = event.data
      
      if (type === 'NEW_MESSAGE') {
        // Reload conversations from storage
        conversations.value = loadConversationsFromStorage()
        
        // Notify listeners
        messageCallbacks.value.forEach(cb => cb({
          senderId,
          receiverId,
          message,
          key
        }))
      }
    }
  }
  
  // Subscribe to new message notifications
  const onNewMessage = (callback) => {
    messageCallbacks.value.push(callback)
    return () => {
      const index = messageCallbacks.value.indexOf(callback)
      if (index > -1) messageCallbacks.value.splice(index, 1)
    }
  }

  // Get messages for a specific user (conversation)
  const getMessages = (otherUserId) => {
    if (!currentUser.value || !otherUserId) return []
    const key = getConversationKey(currentUser.value, otherUserId)
    return conversations.value[key] || []
  }

  // Send a message to another user
  const sendMessage = (toUserId, text) => {
    if (!currentUser.value || !toUserId) return
    
    const key = getConversationKey(currentUser.value, toUserId)
    const messages = conversations.value[key] || []
    
    const newMessage = {
      id: Date.now(),
      text,
      senderId: currentUser.value,
      receiverId: toUserId,
      timestamp: new Date().toISOString(),
      read: false
    }
    
    messages.push(newMessage)
    conversations.value[key] = messages
    saveConversationsToStorage(conversations.value)
    
    // Broadcast to other tabs
    if (broadcastChannel.value) {
      broadcastChannel.value.postMessage({
        type: 'NEW_MESSAGE',
        key,
        message: newMessage,
        senderId: currentUser.value,
        receiverId: toUserId
      })
    }
    
    return newMessage
  }
  
  // Initialize broadcast channel
  const init = () => {
    setupBroadcastChannel()
  }
  
  // Cleanup
  const cleanup = () => {
    if (broadcastChannel.value) {
      broadcastChannel.value.close()
      broadcastChannel.value = null
    }
  }

  // Receive messages (when viewing conversation)
  const markAsRead = (otherUserId) => {
    if (!currentUser.value || !otherUserId) return
    
    const key = getConversationKey(currentUser.value, otherUserId)
    const messages = conversations.value[key]
    if (messages) {
      messages.forEach(m => {
        if (m.receiverId === currentUser.value) {
          m.read = true
        }
      })
      saveConversationsToStorage(conversations.value)
    }
  }

  // Get unread count for a specific user
  const getUnreadCount = (otherUserId) => {
    if (!currentUser.value || !otherUserId) return 0
    
    const key = getConversationKey(currentUser.value, otherUserId)
    const messages = conversations.value[key] || []
    return messages.filter(m => m.receiverId === currentUser.value && !m.read).length
  }

  // Total unread across all conversations
  const totalUnread = computed(() => {
    if (!currentUser.value) return 0
    
    let total = 0
    Object.entries(conversations.value).forEach(([key, messages]) => {
      if (key.includes(currentUser.value)) {
        total += messages.filter(m => m.receiverId === currentUser.value && !m.read).length
      }
    })
    return total
  })

  // Get last message for a conversation
  const getLastMessage = (otherUserId) => {
    const messages = getMessages(otherUserId)
    return messages.length > 0 ? messages[messages.length - 1] : null
  }

  // Get last message preview text
  const getLastMessagePreview = (otherUserId) => {
    const lastMsg = getLastMessage(otherUserId)
    if (!lastMsg) return ''
    return lastMsg.text.length > 30 ? lastMsg.text.substring(0, 30) + '...' : lastMsg.text
  }

  // Typing indicators (simulated)
  const setTyping = (userId, isTyping) => {
    if (isTyping) {
      typingUsers.value.add(userId)
    } else {
      typingUsers.value.delete(userId)
    }
  }

  const isTyping = (userId) => {
    return typingUsers.value.has(userId)
  }

  // Typing simulation (manual trigger only)
  const simulateTyping = (userId, duration = 2000) => {
    setTyping(userId, true)
    
    const timeout = setTimeout(() => {
      setTyping(userId, false)
    }, duration)

    return () => clearTimeout(timeout)
  }

  // Get all conversations for current user
  const getUserConversations = () => {
    if (!currentUser.value) return []
    
    const userConvs = []
    Object.entries(conversations.value).forEach(([key, messages]) => {
      if (key.includes(currentUser.value) && messages.length > 0) {
        const otherUserId = key.split('_').find(id => id !== currentUser.value)
        const lastMessage = messages[messages.length - 1]
        userConvs.push({
          userId: otherUserId,
          lastMessage,
          unreadCount: messages.filter(m => m.receiverId === currentUser.value && !m.read).length
        })
      }
    })
    
    // Sort by most recent message
    return userConvs.sort((a, b) => 
      new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp)
    )
  }

  return {
    conversations,
    typingUsers,
    currentUser,
    totalUnread,
    getMessages,
    sendMessage,
    markAsRead,
    getUnreadCount,
    getLastMessage,
    getLastMessagePreview,
    getUserConversations,
    setTyping,
    isTyping,
    simulateTyping,
    init,
    cleanup,
    onNewMessage
  }
})
