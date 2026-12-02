
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  FileText,
  Activity,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { analyzeSignal } from '../api/signals'
import FileDropzone from '../components/FileDropzone'
import SignalChart from '../components/SignalChart'
import ResultsPanel from '../components/ResultsPanel'

import { parseCsv } from '../utils/parseCsv'
import { parseNpy } from '../utils/parseNpy'
import { validateFile } from '../utils/validateFile'
import { downsample } from '../utils/downsample'

function Dashboard() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [signal, setSignal] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  function handleFileSelect(file) {
    setSelectedFile(file)
    setSignal(null)
    setPreview(null)
    setError('')
    setResult(null)
  }

  async function handleAnalyze() {
    if (!selectedFile) return

    setLoading(true)
    setError('')
    setSignal(null)
    setPreview(null)
    setResult(null)

    try {
      const extension = selectedFile.name
        .slice(selectedFile.name.lastIndexOf('.'))
        .toLowerCase()

      let matrix

      if (extension === '.csv') {
        matrix = await parseCsv(selectedFile)
      } else if (extension === '.npy') {
        matrix = await parseNpy(selectedFile)
      } else {
        throw new Error('INVALID_FORMAT')
      }

      const validatedSignal = validateFile(selectedFile, matrix)

      const downsampledPreview = downsample(validatedSignal, 800)

      setSignal(validatedSignal)
      setPreview(downsampledPreview)
      const analysisResult = await analyzeSignal(selectedFile,true)
setResult(analysisResult)

    } catch (err) {
      const errorMessages = {
        NO_FILE: 'Please select an EEG file.',
        INVALID_FORMAT: 'Only CSV and NPY files are supported.',
        TOO_LARGE: 'File size must not exceed 50 MB.',
        INVALID_SHAPE: 'Invalid EEG signal shape.',
        HAS_NAN: 'Signal contains invalid values (NaN or Infinity).',
        EMPTY_FILE: 'The uploaded file is empty.',
        INVALID_NPY_FILE: 'Invalid NPY file.',
        UNSUPPORTED_NPY_DTYPE: 'This NPY data type is not supported.',
      }
const backendMessage =
  err.response?.data?.message ||
  err.response?.data?.error

      setError(
        errorMessages[err.message] ||
        backendMessage ||
        (err.code === 'ECONNABORTED'
    ? 'AI processing took too long. Please try again.'
    : 'Something went wrong while processing the EEG file.')
)
      

    } finally {
      setLoading(false)
    }
  }

  const channelCount = signal?.length || 0
  const sampleCount = signal?.[0]?.length || 0

  return (
    <main className="min-h-screen bg-[#F5F1E8] px-6 py-10 text-[#34483B]">
      <div className="mx-auto max-w-5xl">
        
<div className="flex flex-wrap gap-3 mb-6">
  <Link
    to="/history"
    className="inline-flex rounded-full bg-[#657A68] px-6 py-3 text-white hover:bg-[#4F6553]"
  >
    View Analysis History
  </Link>

  <Link
    to="/research"
    className="inline-flex rounded-full bg-[#D9C6D5] px-6 py-3 text-[#34483B] hover:bg-[#C8B2C5]"
  >
    Research Overview
  </Link>
  <Link
  to="/mental-health"
  className="inline-flex rounded-full bg-[#C8D8C0] px-6 py-3 text-[#34483B] hover:bg-[#B5C9AD]"
>
  Mental Health Awareness
</Link>
<Link
  to="/settings"
  className="inline-flex rounded-full bg-[#D5D9E8] px-6 py-3 text-[#34483B] hover:bg-[#C4C9DF]"
>
  Settings
</Link>
</div>


        <div className="mb-10">
          <p className="mb-2 text-sm font-medium tracking-widest text-[#657A68]">
            NEURORAG WORKSPACE
          </p>

          <h1 className="text-4xl font-semibold">
            Your EEG Dashboard
          </h1>

          <p className="mt-3 text-[#657A68]">
            Upload your EEG recording to begin signal processing.
          </p>
        </div>

        <section className="rounded-3xl border border-[#D9C6D5] bg-white/70 p-7 shadow-sm">
          <h2 className="mb-2 text-xl font-semibold">
            Upload EEG recording
          </h2>

          <p className="mb-6 text-sm text-[#657A68]">
            Supported formats: CSV and NPY. Maximum file size: 50 MB.
          </p>

          <FileDropzone onFileSelect={handleFileSelect} />

          {selectedFile && (
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#E8EFE5] p-4">
              <FileText size={25} />

              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {selectedFile.name}
                </p>

                <p className="text-sm text-[#657A68]">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>

              <CheckCircle2 className="shrink-0 text-[#657A68]" />
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={!selectedFile || loading}
            className="mt-6 rounded-full bg-[#657A68] px-8 py-3 font-medium text-white transition hover:bg-[#4F6553] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Reading EEG signal...' : 'Read EEG signal'}
          </button>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#F8E5E2] p-4 text-sm text-[#9B5148]">
              <AlertCircle size={18} />
              {error}
            </div>
          )}
        </section>

        {signal && (
          <section className="mt-8 rounded-3xl border border-[#C8D8C0] bg-white/70 p-7 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <CheckCircle2 className="text-[#657A68]" size={26} />

              <div>
                <h2 className="text-xl font-semibold">
                  Signal successfully read
                </h2>

                <p className="text-sm text-[#657A68]">
                  Your file passed the current validation checks.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#E8EFE5] p-5">
                <Activity className="mb-3" />
                <p className="text-2xl font-semibold">{channelCount}</p>
                <p className="text-sm text-[#657A68]">Channels</p>
              </div>

              <div className="rounded-2xl bg-[#F0E8EF] p-5">
                <FileText className="mb-3" />
                <p className="text-2xl font-semibold">
                  {sampleCount.toLocaleString()}
                </p>
                <p className="text-sm text-[#657A68]">
                  Samples per channel
                </p>
              </div>

              <div className="rounded-2xl bg-[#ECECF5] p-5">
                <Clock className="mb-3" />
                <p className="text-2xl font-semibold">
                  {preview?.[0]?.length.toLocaleString() || 0}
                </p>
                <p className="text-sm text-[#657A68]">
                  Downsampled preview points (channel 1)
                </p>
              </div>
            </div>
          </section>
        )}

        {signal && preview && (
          <section className="mt-8 rounded-3xl border border-[#D9C6D5] bg-white/70 p-7 shadow-sm">
            <SignalChart preview={preview} />
          </section>
        )}
        {signal && preview && (
  <ResultsPanel result={result} />
)}

        <p className="mt-8 text-xs leading-6 text-[#657A68]">
          NeuroRAG is a research prototype. EEG recordings are processed
          within the demonstrated scope of the system. This is not a
          medical device and does not read private thoughts.
        </p>

      </div>
    </main>
  )
}

export default Dashboard
