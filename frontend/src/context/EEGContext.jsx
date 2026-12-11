
import { createContext, useContext, useState } from 'react'

const EEGContext = createContext(null)

export function EEGProvider({ children }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [signal, setSignal] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)

  return (
    <EEGContext.Provider
      value={{
        selectedFile,
        setSelectedFile,
        signal,
        setSignal,
        preview,
        setPreview,
        result,
        setResult
      }}
    >
      {children}
    </EEGContext.Provider>
  )
}

export function useEEG() {
  const context = useContext(EEGContext)

  if (!context) {
    throw new Error('useEEG must be used inside EEGProvider')
  }

  return context
}
