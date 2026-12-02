import { useEffect, useState } from 'react'
import { askQuestion, getQuestions } from '../api/questions'
import AnswerCard from './AnswerCard'
import VoiceControls from './VoiceControls'

function QuestionAnswer({ resultId }) {
  const [question, setQuestion] = useState('')
  const [language, setLanguage] = useState('en-IN')
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!resultId) return

    let active = true

    getQuestions(resultId)
      .then((items) => {
        if (active) setHistory(items)
      })
      .catch(() => {
        if (active) {
          setError('Could not load previous questions.')
        }
      })

    return () => {
      active = false
    }
  }, [resultId])

  const handleAsk = async () => {
    if (!question.trim() || loading) return

    setLoading(true)
    setError('')

    try {
      const response = await askQuestion(
        resultId,
        question.trim(),
        language
      )

      setHistory((previous) => [
        ...previous,
        response,
      ])

      setQuestion('')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to generate an answer. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const latestAnswer = history.length
    ? history[history.length - 1].answer
    : ''

  return (
    <section className="mt-8 space-y-5 rounded-3xl border border-[#D9C6D5] bg-white/70 p-6 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold">
          Ask NeuroRAG
        </h2>

        <p className="mt-2 text-sm text-[#657A68]">
          Ask questions using the sentences retrieved from your EEG analysis.
        </p>
      </div>

      <VoiceControls
        question={question}
        setQuestion={setQuestion}
        onSubmit={handleAsk}
        loading={loading}
        language={language}
        setLanguage={setLanguage}
        speakText={latestAnswer}
      />

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {history.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold">
            Question history
          </h3>

          {history.map((item, index) => (
            <AnswerCard
              key={item.questionId || index}
              item={item}
            />
          ))}
        </div>
      )}

      <p className="text-xs leading-5 text-[#657A68]">
        Answers are generated from retrieved evidence only.
        They are not proof of private thoughts and are not medical advice.
      </p>
    </section>
  )
}

export default QuestionAnswer