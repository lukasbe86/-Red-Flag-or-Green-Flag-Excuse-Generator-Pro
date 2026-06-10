import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const analyzeService = {
  analyze: (situation, tone) =>
    api.post('/analyze/', { situation, tone }).then(r => r.data)
}

export const excuseService = {
  generate: (situation, tone, target) =>
    api.post('/excuse/', { situation, tone, target }).then(r => r.data)
}

export const authService = {
  // OAuth2PasswordRequestForm erwartet form-urlencoded mit 'username' (nicht email)
  login: (email, password) => {
    const form = new URLSearchParams()
    form.append('username', email)
    form.append('password', password)
    return api.post('/auth/login', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }).then(r => r.data)
  },
  register: (email, password) =>
    api.post('/auth/register', { email, password }).then(r => r.data),
}

export const historyService = {
  getAll: () => api.get('/history/').then(r => r.data),
  delete: (id) => api.delete(`/history/${id}`).then(r => r.data),
}

export default api
