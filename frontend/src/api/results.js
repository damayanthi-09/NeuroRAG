
import { api, USE_MOCK, mockDelay } from './client'

export async function getAnalysisHistory(page = 1, limit = 20) {
  if (USE_MOCK) {
    await mockDelay()
    return {
      success: true,
      page: 1,
      limit: 20,
      total: 0,
      items: [],
    }
  }

  const response = await api.get('/api/history', {
    params: { page, limit },
  })

  return response.data
}
