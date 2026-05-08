import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useAuthStore } from './auth.js'

export const useUsersStore = defineStore('users', () => {
  const authStore = useAuthStore()
  const users = ref([])
  const selectedUserId = ref(null)
  const searchQuery = ref('')

  // Load users from auth store (all registered accounts)
  const loadUsers = () => {
    const allUsers = authStore.getAllUsers()
    // Filter out current logged-in user
    const currentUserId = authStore.user?.email
    users.value = allUsers.filter(u => u.id !== currentUserId).map(u => ({
      ...u,
      status: Math.random() > 0.3 ? 'online' : 'offline',
      lastSeen: u.lastSeen || new Date(Date.now() - Math.random() * 86400000).toISOString()
    }))
  }

  // Watch for auth changes and reload users
  watch(() => authStore.user, () => {
    loadUsers()
  }, { immediate: true })

  const onlineUsers = computed(() => users.value.filter(u => u.status === 'online'))
  const offlineUsers = computed(() => users.value.filter(u => u.status === 'offline'))
  
  const filteredUsers = computed(() => {
    if (!searchQuery.value) return users.value
    const query = searchQuery.value.toLowerCase()
    return users.value.filter(u => 
      u.name.toLowerCase().includes(query) || 
      u.email.toLowerCase().includes(query) ||
      (u.bio && u.bio.toLowerCase().includes(query))
    )
  })

  const selectedUser = computed(() => 
    users.value.find(u => u.id === selectedUserId.value)
  )

  const setOnlineStatus = (userId, status) => {
    const user = users.value.find(u => u.id === userId)
    if (user) {
      user.status = status
      user.lastSeen = status === 'offline' ? new Date().toISOString() : null
    }
  }

  const selectUser = (userId) => {
    selectedUserId.value = userId
  }

  const setSearchQuery = (query) => {
    searchQuery.value = query
  }

  const simulateStatusChanges = () => {
    const interval = setInterval(() => {
      if (users.value.length === 0) return
      const randomUser = users.value[Math.floor(Math.random() * users.value.length)]
      const newStatus = randomUser.status === 'online' ? 'offline' : 'online'
      setOnlineStatus(randomUser.id, newStatus)
    }, 10000 + Math.random() * 20000)

    return () => clearInterval(interval)
  }

  // Refresh user list (call after registration)
  const refreshUsers = () => {
    loadUsers()
  }

  return {
    users,
    selectedUserId,
    searchQuery,
    onlineUsers,
    offlineUsers,
    filteredUsers,
    selectedUser,
    setOnlineStatus,
    selectUser,
    setSearchQuery,
    simulateStatusChanges,
    refreshUsers,
    loadUsers
  }
})
