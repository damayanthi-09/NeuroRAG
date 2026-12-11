
import { api } from './client'


export async function getResearchSummary() {
  const response = await api.get('/api/research-summary')
  return response.data
}
