
import axios from 'axios'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '')

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 30000,
})

export const mockDelay = (ms = 1500) =>
  new Promise((resolve) => setTimeout(resolve, ms))


