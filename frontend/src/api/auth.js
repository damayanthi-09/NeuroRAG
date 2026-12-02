
import { api, USE_MOCK, mockDelay } from './client'

export async function registerUser(data) {
  if (USE_MOCK) {
    await mockDelay()
    return { success: true, message: 'Registration successful. Please verify your OTP.' }
  }

  const response = await api.post('/api/auth/register', data)
  return response.data
}

export async function verifyOtp(data) {
  if (USE_MOCK) {
    await mockDelay()
    return { success: true, message: 'OTP verified successfully.' }
  }

  const response = await api.post('/api/auth/verify-otp', data)
  return response.data
}




export async function loginUser(data) {
  if (USE_MOCK) {
    await mockDelay()

    const user = {
      id: 'demo-user-001',
      name: 'NeuroRAG Demo User',
      email: data.email,
    }

    sessionStorage.setItem('neurorag_user', JSON.stringify(user))

    return {
      success: true,
      user,
    }
  }

  const response = await api.post('/api/auth/login', data)
  return response.data
}
export async function resendOtp(data) {
  if (USE_MOCK) {
    await mockDelay()
    return { success: true, message: 'Demo OTP resent.' }
  }

  const response = await api.post('/api/auth/resend-otp', data)
  return response.data
}


export async function logoutUser() {
  if (USE_MOCK) {
    await mockDelay(500)

    sessionStorage.removeItem('neurorag_user')

    return { success: true }
  }

  const response = await api.post('/api/auth/logout')
  return response.data
}


export async function getCurrentUser() {
  if (USE_MOCK) {
    await mockDelay(500)

    const savedUser = sessionStorage.getItem('neurorag_user')

    return savedUser ? JSON.parse(savedUser) : null
  }

  const response = await api.get('/api/auth/me')
  return response.data.user || null
}



export async function forgotPassword(data) {
  if (USE_MOCK) {
    await mockDelay()
    return { success: true, message: 'Demo reset instructions sent.' }
  }

  const response = await api.post('/api/auth/forgot-password', data)
  return response.data
}

export async function resetPassword(data) {
  if (USE_MOCK) {
    await mockDelay()
    return { success: true, message: 'Demo password reset successful.' }
  }

  const response = await api.post('/api/auth/reset-password', data)
  return response.data
}
