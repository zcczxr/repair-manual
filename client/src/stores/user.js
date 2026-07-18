import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || '')
  const loggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.isAdmin || false)
  const userRole = computed(() => user.value?.role || 'guest')
  const userStatus = computed(() => user.value?.status || '')

  async function login(phone, password) {
    const res = await api.post('/auth/login', { phone, password })
    token.value = res.data.token
    user.value = res.data.user
    localStorage.setItem('token', res.data.token)
    return res.data
  }

  async function register(data) {
    const res = await api.post('/auth/login', { register: true, userInfo: data, phone: data.phone, password: '123456' })
    token.value = res.data.token
    user.value = res.data.user
    localStorage.setItem('token', res.data.token)
    return res.data
  }

  async function fetchUser() {
    try {
      const res = await api.get('/auth/me')
      user.value = res.data.user
    } catch { user.value = null; token.value = ''; localStorage.removeItem('token') }
  }

  function setUser(data) {
    user.value = data.user || data
    if (data.token) { token.value = data.token; localStorage.setItem('token', data.token) }
  }

  function logout() {
    user.value = null; token.value = ''; localStorage.removeItem('token')
  }

  return { user, token, loggedIn, isAdmin, userRole, userStatus, login, register, fetchUser, setUser, logout }
})
