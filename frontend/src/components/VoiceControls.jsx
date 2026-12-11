
import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Volume2 } from 'lucide-react'

function VoiceControls({
  question,
  setQuestion,
  onSubmit,
  loading,
  language,
  setLanguage,
  speakText,
}) {
  const [voiceError, setVoiceError] = useState('')
  const [listening, setListening] = useState(false)

  const recognitionRef = useRef(null)

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
        recognitionRef.current = null
      }
    }
  }, [])

  const startListening = () => {
    setVoiceError('')

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setVoiceError(
        'Speech recognition is not supported in this browser. Please use Google Chrome or type your question.'
      )
      return
    }

    if (listening) {
      recognitionRef.current?.stop()
      return
    }

    try {
      const recognition = new SpeechRecognition()

      recognition.lang = language
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 1

      recognition.onstart = () => {
        setListening(true)
        setVoiceError('')
      }

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .filter((result) => result.isFinal)
          .map((result) => result[0].transcript)
          .join(' ')
          .trim()

        if (!transcript) {
          setVoiceError('No speech detected. Please try again.')
          return
        }

        setQuestion((previous) =>
          previous.trim()
            ? `${previous.trim()} ${transcript}`
            : transcript
        )
      }

      recognition.onerror = (event) => {
        const messages = {
          'not-allowed':
            'Microphone permission denied. Allow microphone access in your browser settings.',
          'service-not-allowed':
            'Speech recognition service is blocked by the browser.',
          'no-speech':
            'No speech detected. Please speak clearly and try again.',
          'audio-capture':
            'No microphone was found. Check your microphone connection.',
          'network':
            'Speech recognition network error. Check your internet connection and try again.',
          'aborted':
            'Voice recognition was stopped.',
        }

        setVoiceError(
          messages[event.error] ||
          `Speech recognition failed (${event.error}). Please try again.`
        )
      }

      recognition.onend = () => {
        setListening(false)
        recognitionRef.current = null
      }

      recognitionRef.current = recognition
      recognition.start()
    } catch (error) {
      setListening(false)
      recognitionRef.current = null
      setVoiceError(
        `Could not start microphone: ${error.message}`
      )
    }
  }

  const speakAnswer = () => {
    setVoiceError('')

    if (!speakText || !window.speechSynthesis) {
      setVoiceError('Speech output is not supported.')
      return
    }

    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(speakText)
    utterance.lang = language

    utterance.onerror = () => {
      setVoiceError('Could not read the answer aloud.')
    }

    window.speechSynthesis.speak(utterance)
  }

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium">
        Select language
      </label>

      <select
        value={language}
        onChange={(e) => {
          setLanguage(e.target.value)
          setVoiceError('')
        }}
        disabled={listening}
        className="w-full rounded-xl border p-3"
      >
        <option value="en-IN">English</option>
        <option value="hi-IN">Hindi</option>
        <option value="te-IN">Telugu</option>
      </select>

      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask a question about the retrieved EEG evidence..."
        maxLength={2000}
        rows={3}
        className="w-full rounded-xl border p-4 outline-none focus:ring-2 focus:ring-[#657A68]"
      />

      <p className="text-xs text-gray-500">
        {question.length}/2000 characters
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={startListening}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border px-4 py-2 disabled:opacity-50"
        >
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
          {listening ? 'Stop listening' : 'Speak question'}
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading || !question.trim() || listening}
          className="rounded-xl bg-[#657A68] px-5 py-2 text-white disabled:opacity-50"
        >
          {loading ? 'Generating answer...' : 'Ask NeuroRAG'}
        </button>

        <button
          type="button"
          onClick={speakAnswer}
          disabled={!speakText}
          className="flex items-center gap-2 rounded-xl border px-4 py-2 disabled:opacity-50"
        >
          <Volume2 size={18} />
          Read answer
        </button>
      </div>

      {listening && (
        <p className="text-sm text-[#657A68]">
          Listening... Speak clearly into your microphone.
        </p>
      )}

      {voiceError && (
        <p role="alert" className="text-sm text-red-600">
          {voiceError}
        </p>
      )}
    </div>
  )
}

export default VoiceControls
