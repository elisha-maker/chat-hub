import { ref, onUnmounted } from 'vue'
import { useMessagesStore } from '../stores/messages.js'
import { useUsersStore } from '../stores/users.js'

const notificationSound = typeof Audio !== 'undefined' ? new Audio('/notification.mp3') : null

export function useChat(userId) {
  const messagesStore = useMessagesStore()
  const usersStore = useUsersStore()
  const newMessage = ref('')
  const showEmojiPicker = ref(false)
  const cleanupFunctions = []

  const messages = ref(messagesStore.getMessages(userId))

  const scrollToBottom = () => {
    setTimeout(() => {
      const container = document.querySelector('.messages-container')
      if (container) {
        container.scrollTop = container.scrollHeight
      }
    }, 50)
  }

  const sendMessage = () => {
    if (!newMessage.value.trim()) return
    
    messagesStore.sendMessage(userId, newMessage.value.trim())
    messages.value = messagesStore.getMessages(userId)
    newMessage.value = ''
    showEmojiPicker.value = false
    scrollToBottom()
  }

  const handleNewMessage = (msg) => {
    messages.value = messagesStore.getMessages(userId)
    scrollToBottom()
    
    try {
      if (notificationSound) {
        notificationSound.play().catch(() => {})
      }
    } catch {}
    
    const user = usersStore.users.find(u => u.id === userId)
    if (user && document.hidden) {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Kigali ChatHub - ${user.name}`, {
          body: msg.text,
          icon: user.avatar
        })
      }
    }
  }

  const onEmojiSelect = (event) => {
    newMessage.value += event.detail.unicode
    showEmojiPicker.value = false
  }

  const startSimulation = () => {
    const cleanup = messagesStore.startSimulation(userId, handleNewMessage, 8000)
    cleanupFunctions.push(cleanup)
  }

  const simulateSingleMessage = () => {
    const cleanup = messagesStore.simulateIncomingMessage(userId, handleNewMessage)
    cleanupFunctions.push(cleanup)
  }

  onUnmounted(() => {
    cleanupFunctions.forEach(fn => fn())
  })

  return {
    messages,
    newMessage,
    showEmojiPicker,
    sendMessage,
    onEmojiSelect,
    startSimulation,
    simulateSingleMessage,
    scrollToBottom
  }
}
