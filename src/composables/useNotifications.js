import { ref } from 'vue'

export function useNotifications() {
  const permission = ref('default')
  
  if ('Notification' in window) {
    permission.value = Notification.permission
  }

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      return false
    }
    
    try {
      const result = await Notification.requestPermission()
      permission.value = result
      return result === 'granted'
    } catch {
      return false
    }
  }

  const sendNotification = (title, options = {}) => {
    if (!('Notification' in window)) return
    if (Notification.permission !== 'granted') return
    if (!document.hidden) return

    new Notification(title, {
      icon: '/chat-icon.svg',
      badge: '/chat-icon.svg',
      tag: 'chathub-message',
      requireInteraction: false,
      ...options
    })
  }

  return {
    permission,
    requestPermission,
    sendNotification
  }
}
