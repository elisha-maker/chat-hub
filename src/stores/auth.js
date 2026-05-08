import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { presetUsers as initialPresetUsers } from '../data/users.js'

const presetUsers = ref([...initialPresetUsers])

if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const storedUsers = localStorage.getItem('chathub_users')
    if (storedUsers) {
      presetUsers.value = JSON.parse(storedUsers)
    }
  } catch {
    localStorage.removeItem('chathub_users')
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAuthenticated = computed(() => user.value !== null)
  
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const storedUser = localStorage.getItem('chathub_user')
      if (storedUser) {
        user.value = JSON.parse(storedUser)
      }
    } catch {
      localStorage.removeItem('chathub_user')
    }
  }

  const login = (email, password) => {
    const foundUser = presetUsers.value.find(u => u.id === email && u.password === password)
    if (foundUser) {
      const userData = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.id,
        role: foundUser.role,
        avatar: `https://i.pravatar.cc/150?u=${foundUser.id}`
      }
      user.value = userData
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('chathub_user', JSON.stringify(userData))
      }
      return { success: true }
    }
    return { success: false, error: 'Invalid email or password' }
  }

  const register = (name, email, password) => {
    if (!name.trim()) {
      return { success: false, error: 'Please enter your name' }
    }
    if (!email.trim()) {
      return { success: false, error: 'Please enter your email' }
    }
    
    const exists = presetUsers.value.find(u => u.id === email)
    if (exists) {
      return { success: false, error: 'Email already registered' }
    }
    
    const newUser = {
      id: email,
      name: name.trim(),
      email,
      role: 'user',
      avatar: `https://i.pravatar.cc/150?u=${email}`
    }
    presetUsers.value.push({ id: email, password, name: name.trim(), role: 'user' })
    
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('chathub_users', JSON.stringify(presetUsers.value))
      localStorage.setItem('chathub_user', JSON.stringify(newUser))
    }
    
    user.value = newUser
    return { success: true }
  }

  const logout = () => {
    user.value = null
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('chathub_user')
    }
  }

  // Get all registered users (excluding passwords for security)
  const getAllUsers = () => {
    return presetUsers.value.map(u => ({
      id: u.id,
      name: u.name,
      email: u.id,
      role: u.role || 'user',
      avatar: `https://i.pravatar.cc/150?u=${u.id}`,
      status: 'online',
      bio: 'Kigali developer',
      lastSeen: null
    }))
  }

  return {
    user,
    isAuthenticated,
    login,
    register,
    logout,
    getAllUsers,
    presetUsers
  }
})
