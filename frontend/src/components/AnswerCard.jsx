function AnswerCard({ item }) {
  return (
    <article className="rounded-2xl border border-[#C8D8C0] bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#657A68]">
        Your question
      </p>

      <p className="mt-2 font-medium">
        {item.question}
      </p>

      <div className="my-4 border-t border-[#D9C6D5]" />

      <p className="text-xs font-semibold uppercase tracking-wide text-[#657A68]">
        NeuroRAG answer
      </p>

      <p className="mt-2 whitespace-pre-wrap text-sm leading-7">
        {item.answer || 'No answer was returned.'}
      </p>

      {item.created_at && (
        <p className="mt-3 text-xs text-gray-500">
          {new Date(item.created_at).toLocaleString()}
        </p>
      )}
    </article>
  )
}

export default AnswerCard