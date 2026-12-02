import { api } from './client'

export async function askQuestion(resultId, question, language = 'en-IN') {
  const response = await api.post(
    `/api/results/${resultId}/ask`,
    { question, language }
  )

  return response.data
}

export async function getQuestions(resultId) {
  const response = await api.get(
    `/api/results/${resultId}/questions`
  )

  return response.data.items || []
}