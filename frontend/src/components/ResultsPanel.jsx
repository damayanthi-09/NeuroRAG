import QuestionAnswer from './QuestionAnswer'
function ResultsPanel({ result }) {
  if (!result) {
    return (
      <section className="mt-8 rounded-3xl border border-[#D9C6D5] bg-white/70 p-7 shadow-sm">
        <h2 className="text-xl font-semibold">
          EEG Analysis Results
        </h2>

        <p className="mt-3 text-sm text-[#657A68]">
          Your analysis results will appear here after the
          EEG signal has been processed by the NeuroRAG backend.
        </p>
      </section>
    )
  }

  const domainLabel =
    typeof result.domain === 'string'
      ? result.domain
      : result.domain?.label || 'Not available'

  const domainConfidence = result.domain?.confidence

  return (
    <section className="mt-8 space-y-6">

      {/* Predicted Domain */}
      <div className="rounded-3xl border border-[#C8D8C0] bg-white/70 p-7 shadow-sm">
        <h2 className="text-xl font-semibold">
          Predicted Domain
        </h2>

        <p className="mt-3 text-3xl font-semibold text-[#657A68]">
          {domainLabel}
        </p>

        <p className="mt-2 text-sm text-[#657A68]">
          Model confidence:{' '}
          {typeof domainConfidence === 'number'
            ? `${(domainConfidence * 100).toFixed(1)}%`
            : 'Not available'}
        </p>

        <p className="mt-2 text-sm text-[#657A68]">
          Score margin:{' '}
          {typeof result.score_margin === 'number'
            ? result.score_margin.toFixed(4)
            : 'Not available'}
        </p>
      </div>

      {/* Retrieved Sentences */}
      <div className="rounded-3xl border border-[#D9C6D5] bg-white/70 p-7 shadow-sm">
        <h2 className="text-xl font-semibold">
          Retrieved Sentences
        </h2>

        {result.retrieved?.length ? (
          <div className="mt-4 space-y-4">
            {result.retrieved.map((item, index) => (
              <div
                key={`${item.rank ?? index}-${index}`}
                className="rounded-2xl bg-[#F5F1E8] p-4"
              >
                <p className="font-medium">
                  {item.sentence || 'Sentence not available'}
                </p>

                <p className="mt-2 text-sm text-[#657A68]">
                  Rank: {item.rank ?? index + 1}
                  {' · '}
                  Retrieval score:{' '}
                  {typeof item.score === 'number'
                    ? item.score.toFixed(4)
                    : 'Not available'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#657A68]">
            No retrieved sentences available.
          </p>
        )}

        <p className="mt-4 text-xs text-[#657A68]">
          Retrieval scores measure similarity to stored sentences.
          They are not probabilities or proof of decoded thoughts.
        </p>
      </div>

      {/* Analysis Information */}
      <div className="rounded-3xl border border-[#C8D8C0] bg-white/70 p-7 shadow-sm">
        <h2 className="text-xl font-semibold">
          Analysis Information
        </h2>

        <p className="mt-3 text-sm text-[#657A68]">
          Model version: {result.model_version || 'Not available'}
        </p>

        <p className="mt-2 text-sm text-[#657A68]">
          Processing time:{' '}
          {typeof result.latency_ms === 'number'
            ? `${result.latency_ms} ms`
            : 'Not available'}
        </p>

        <p className="mt-2 text-sm text-[#657A68]">
          Demo mode: {result.is_demo ? 'Yes' : 'No'}
        </p>
      </div>

      {/* Warnings */}
      {(result.confidence_warning ||
        result.warnings?.length > 0) && (
        <div className="rounded-2xl border border-[#E8C9B8] bg-[#F8EEE8] p-5">
          <h2 className="font-semibold">
            Analysis Warnings
          </h2>

          {result.confidence_warning && (
            <p className="mt-2 text-sm leading-6 text-[#76584B]">
              {result.confidence_warning}
            </p>
          )}

          {result.warnings?.map((warning, index) => (
            <p
              key={index}
              className="mt-2 text-sm leading-6 text-[#76584B]"
            >
              {warning}
            </p>
          ))}
        </div>
      )}

      {/* Research Scope */}
      <div className="rounded-2xl border border-[#D9C6D5] bg-[#F0E8EF] p-5">
        <h2 className="font-semibold">
          Research Scope & Limitations
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#657A68]">
          {result.scope_notice ||
            'This is an experimental EEG retrieval prototype. Results may be unreliable, particularly for unseen users.'}
        </p>
      </div>
{result.resultId && (
  <QuestionAnswer resultId={result.resultId} />
)}
    </section>
  )
}

export default ResultsPanel
