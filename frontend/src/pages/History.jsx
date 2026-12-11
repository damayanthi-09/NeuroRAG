
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  FileText,
  Clock,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
} from 'lucide-react'
import { getAnalysisHistory } from '../api/results'

function History() {
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function fetchHistory() {
      try {
        setLoading(true)
        setError('')

        const data = await getAnalysisHistory()

        if (isMounted) {
          setHistory(data.items || [])
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Unable to load analysis history. Please try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchHistory()

    return () => {
      isMounted = false
    }
  }, [])

  const filteredHistory = history.filter((item) => {
    const searchText = search.toLowerCase()

    const fileName = (item.file_name || '').toLowerCase()
    const domain =
      (item.domain?.label || 'Unknown').toLowerCase()

    return (
      fileName.includes(searchText) ||
      domain.includes(searchText)
    )
  })

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleString()
  }

  return (
    <main className="min-h-screen bg-[#F5F1E8] px-6 py-10 text-[#34483B]">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-[#657A68] hover:underline"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <header className="mb-8 mt-8">
          <p className="mb-2 text-sm font-medium tracking-widest text-[#657A68]">
            NEURORAG WORKSPACE
          </p>

          <h1 className="text-4xl font-semibold">
            Analysis History
          </h1>

          <p className="mt-3 text-[#657A68]">
            Review your previous analysis records.
          </p>
        </header>

        <section className="rounded-3xl border border-[#D9C6D5] bg-white/70 p-6 shadow-sm">

          <div className="relative mb-6">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#657A68]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by file name or domain..."
              className="w-full rounded-2xl border border-[#D9C6D5] bg-white py-3 pl-11 pr-4 outline-none focus:border-[#657A68]"
            />
          </div>

          {loading && (
            <div className="rounded-2xl bg-[#F5F1E8] p-8 text-center">
              <p className="font-medium">
                Loading your analysis history...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-[#E8C9B8] bg-[#F8EEE8] p-6 text-center text-[#76584B]">
              <p className="font-medium">{error}</p>

              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-full bg-[#657A68] px-5 py-2 text-sm text-white hover:bg-[#4F6553]"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-4">

              {filteredHistory.map((item) => {
                const isExpanded = expandedId === item.resultId

                const domain =
                  item.domain?.label || 'Unknown'

                return (
                  <article
                    key={item.resultId}
                    className="rounded-2xl border border-[#D9C6D5] bg-white p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8EFE5]">
                        <FileText size={23} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h2 className="break-words font-semibold">
                          {item.file_name || 'Unnamed file'}
                        </h2>

                        <p className="mt-1 text-sm text-[#657A68]">
                          Domain: {domain}
                        </p>

                        <p className="mt-1 flex items-center gap-2 text-xs text-[#657A68]">
                          <Clock size={14} />
                          {formatDate(item.created_at)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span className="rounded-full bg-[#F0E8EF] px-3 py-1 text-xs font-medium text-[#657A68]">
                          {item.is_demo ? 'Demo' : 'Analysis'}
                        </span>

                        <button
                          onClick={() =>
                            setExpandedId(
                              isExpanded ? null : item.resultId
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-[#657A68] px-4 py-2 text-sm text-white hover:bg-[#4F6553]"
                        >
                          {isExpanded ? 'Hide' : 'Details'}

                          {isExpanded ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )}
                        </button>
                      </div>

                    </div>

                    {isExpanded && (
                      <div className="mt-5 rounded-2xl bg-[#F5F1E8] p-4">
                        <p className="mb-2 text-sm font-semibold">
                          Top Retrieved Sentence
                        </p>

                        <p className="text-sm leading-6 text-[#657A68]">
                          {item.top_sentence ||
                            'No retrieved sentence available.'}
                        </p>
                      </div>
                    )}
                  </article>
                )
              })}

              {filteredHistory.length === 0 && (
                <div className="rounded-2xl bg-[#F5F1E8] p-8 text-center">
                  <p className="font-medium">
                    {history.length === 0
                      ? 'No analysis records yet.'
                      : 'No matching records found.'}
                  </p>

                  <p className="mt-2 text-sm text-[#657A68]">
                    {history.length === 0
                      ? 'Upload an EEG file from your dashboard to get started.'
                      : 'Try searching with another file name or domain.'}
                  </p>
                </div>
              )}

            </div>
          )}

        </section>

      </div>
    </main>
  )
}

export default History
