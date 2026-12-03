import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

function obtenerToken() {
  try {
    return (
      localStorage.getItem('auth_token') ||
      localStorage.getItem('token') ||
      localStorage.getItem('diogo_token') ||
      ''
    )
  } catch {
    return ''
  }
}

function limpiarToken() {
  try {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('token')
    localStorage.removeItem('diogo_token')
  } catch {
    // Ignorar si el almacenamiento está restringido
  }
}

api.interceptors.request.use(
  (config) => {
    const token = obtenerToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      limpiarToken()
    }
    return Promise.reject(error)
  }
)

export default api