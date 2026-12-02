
import { api, USE_MOCK, mockDelay } from './client'
import { mockResult } from '../mocks/mockResult'

export async function analyzeSignal(file, isDemo = true) {
  if (USE_MOCK) {
    await mockDelay()
    return mockResult
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('isDemo', String(isDemo))

  const response = await api.post(
    '/api/signals/analyze',
    formData,
    {
      timeout: 130000,
    }
  )

  return response.data
}
