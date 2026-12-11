
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, FlaskConical } from 'lucide-react'
import toast from 'react-hot-toast'
import { getResearchSummary } from '../api/research'

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '')

function getImageUrl(src) {
  if (!src) return ''

  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src
  }

  return `${API_BASE_URL}${src.startsWith('/') ? '' : '/'}${src}`
}

function ResearchBlock({ block }) {
  if (block.type === 'text') {
    const text = block.text ?? block.content ?? block.value ?? ''

    return (
      <p className="whitespace-pre-wrap leading-7 text-[#657A68]">
        {text}
      </p>
    )
  }

  if (block.type === 'table') {
    const rows = block.rows ?? block.data ?? []

    if (!Array.isArray(rows) || rows.length === 0) {
      return (
        <p className="text-sm text-[#657A68]">
          No table data available.
        </p>
      )
    }

    const header = rows[0]
    const bodyRows = rows.slice(1)

    return (
      <div className="overflow-x-auto rounded-xl border border-[#D9D5C9]">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-[#C8D8C0]/50">
            <tr>
              {header.map((cell, index) => (
                <th
                  key={index}
                  className="border-b border-[#D9D5C9] px-4 py-3 font-semibold text-[#34483B]"
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {bodyRows.map((row, rowIndex) => (
              <tr key={rowIndex} className="even:bg-[#F5F1E8]/60">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="border-b border-[#D9D5C9]/70 px-4 py-3 text-[#657A68]"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (block.type === 'image') {
    const imageUrl = getImageUrl(block.src)

    return (
      <figure>
        {imageUrl && (
          <img
            src={imageUrl}
            alt={block.alt || block.caption || 'Research figure'}
            className="w-full rounded-2xl border border-[#D9D5C9] object-contain"
            loading="lazy"
          />
        )}

        {block.caption && (
          <figcaption className="mt-3 text-sm leading-6 text-[#657A68]">
            {block.caption}
          </figcaption>
        )}
      </figure>
    )
  }

  return null
}

function Research() {
  const [research, setResearch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchResearch() {
      try {
        setLoading(true)
        setError('')

        const data = await getResearchSummary()
        setResearch(data)
      } catch (err) {
        console.error('Research summary error:', err)
        setError('Unable to load research information.')
        toast.error('Could not load research summary')
      } finally {
        setLoading(false)
      }
    }

    fetchResearch()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F1E8]">
        <p className="text-lg text-[#657A68]">
          Loading research overview...
        </p>
      </div>
    )
  }

  if (error || !research) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F1E8] gap-4">
        <p className="text-red-600">
          {error || 'No research data found.'}
        </p>

        <Link to="/dashboard" className="text-[#657A68] underline">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  const tabs = Array.isArray(research.tabs) ? research.tabs : []

  return (
    <div className="min-h-screen bg-[#F5F1E8] px-5 py-10">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-[#657A68] hover:underline mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="rounded-2xl bg-[#D9C6D5] p-3">
              <BookOpen size={26} />
            </div>

            <span className="text-sm uppercase tracking-widest text-[#657A68]">
              Research & Documentation
            </span>
          </div>

          <h1 className="text-4xl font-bold text-[#34483B] mb-3">
            Research Overview
          </h1>

          <p className="text-[#657A68]">
            Explore the research, methodology, results and limitations
            behind NeuroRAG.
          </p>

          <p className="mt-3 text-sm text-[#657A68]">
            Model version: {research.version || 'Not specified'}
          </p>
        </div>

        {tabs.length === 0 ? (
          <p className="rounded-2xl bg-white/70 p-6 text-[#657A68]">
            No research sections are currently available.
          </p>
        ) : (
          <div className="space-y-8">
            {tabs.map((tab, tabIndex) => (
              <section
                key={tab.id || tabIndex}
                className="rounded-3xl border border-[#D9D5C9] bg-white/70 p-6 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="rounded-xl bg-[#C8D8C0] p-2">
                    <FlaskConical size={19} />
                  </div>

                  <h2 className="text-xl font-bold text-[#34483B]">
                    {tab.title}
                  </h2>
                </div>

                <div className="space-y-6">
                  {(Array.isArray(tab.blocks) ? tab.blocks : []).map(
                    (block, blockIndex) => (
                      <ResearchBlock
                        key={block.id || blockIndex}
                        block={block}
                      />
                    )
                  )}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="mt-8 rounded-2xl bg-[#D9C6D5]/50 p-5 text-sm leading-6 text-[#34483B]">
          Research prototype only. NeuroRAG is experimental, is not a
          medical device, and does not read private thoughts.
        </div>

      </div>
    </div>
  )
}

export default Research
