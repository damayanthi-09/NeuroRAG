
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Brain,
  Heart,
  ShieldCheck,
  Users,
  Leaf,
  MessageCircleHeart,
  AlertCircle,
} from 'lucide-react'

function MentalHealth() {
  const sections = [
    {
      icon: Brain,
      title: 'Understanding Mental Health',
      color: 'bg-[#D9C6D5]',
      description:
        'Mental health includes our emotional, psychological and social well-being. It influences how we think, feel, handle stress and connect with others.',
    },
    {
      icon: Heart,
      title: 'Self-Care Matters',
      color: 'bg-[#E8C9B8]',
      description:
        'Regular sleep, physical activity, balanced nutrition, meaningful relationships and relaxation can support emotional well-being.',
    },
    {
      icon: Users,
      title: 'Seek Support',
      color: 'bg-[#C8D8C0]',
      description:
        'Talking to someone you trust or seeking guidance from a qualified mental health professional can be helpful when difficulties persist.',
    },
    {
      icon: ShieldCheck,
      title: 'EEG Research Ethics',
      color: 'bg-[#D5D9E8]',
      description:
        'EEG signals are sensitive research data. They must be collected with informed consent, protected carefully and used only for clearly explained research purposes.',
    },
    {
      icon: Leaf,
      title: 'Responsible Technology',
      color: 'bg-[#C8D8C0]',
      description:
        'NeuroRAG is an experimental EEG-based text retrieval research project. Its outputs must not be treated as psychological assessments or medical conclusions.',
    },
    {
      icon: MessageCircleHeart,
      title: 'You Are Not Alone',
      color: 'bg-[#D9C6D5]',
      description:
        'Experiencing emotional difficulties does not make someone weak. Reaching out for support is a positive step towards well-being.',
    },
  ]

  return (
    <main className="min-h-screen bg-[#F5F1E8] px-6 py-10 text-[#34483B]">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-[#657A68] hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <header className="mb-10">
          <div className="mb-4 inline-flex rounded-2xl bg-[#D9C6D5] p-4">
            <Heart size={30} />
          </div>

          <p className="mb-2 text-sm font-medium tracking-widest text-[#657A68]">
            WELL-BEING & RESPONSIBLE RESEARCH
          </p>

          <h1 className="mb-4 text-4xl font-semibold">
            Mental Health Awareness
          </h1>

          <p className="max-w-2xl leading-7 text-[#657A68]">
            Understanding mental well-being, encouraging supportive
            conversations and promoting ethical use of neuroscience
            technology.
          </p>
        </header>

        <section className="mb-8 grid gap-5 sm:grid-cols-2">
          {sections.map((section, index) => {
            const Icon = section.icon

            return (
              <article
                key={index}
                className="rounded-3xl border border-[#D9D5C9] bg-white/70 p-6 shadow-sm"
              >
                <div className={`mb-4 inline-flex rounded-xl p-3 ${section.color}`}>
                  <Icon size={23} />
                </div>

                <h2 className="mb-3 text-xl font-semibold">
                  {section.title}
                </h2>

                <p className="leading-7 text-[#657A68]">
                  {section.description}
                </p>
              </article>
            )
          })}
        </section>

        <section className="mb-8 rounded-3xl bg-[#E8EFE5] p-7">
          <div className="mb-3 flex items-center gap-3">
            <AlertCircle size={23} />
            <h2 className="text-xl font-semibold">
              Important: NeuroRAG Limitations
            </h2>
          </div>

          <p className="leading-7">
            NeuroRAG is a research prototype for EEG-based text retrieval.
            It does not diagnose, detect or predict mental health conditions.
            It cannot read private thoughts and must not replace professional
            medical advice or mental health care.
          </p>
        </section>

        <section className="rounded-3xl border border-[#D9C6D5] bg-white/70 p-7">
          <h2 className="mb-3 text-xl font-semibold">
            When to Seek Professional Help
          </h2>

          <p className="leading-7 text-[#657A68]">
            If emotional distress is persistent, overwhelming or affecting
            everyday life, consider speaking with a qualified mental health
            professional. If you or someone else is in immediate danger,
            contact local emergency services or seek urgent help.
          </p>
        </section>

        <p className="mt-8 text-center text-xs leading-6 text-[#657A68]">
          This page provides general educational information and is not
          a substitute for professional mental health care.
        </p>

      </div>
    </main>
  )
}

export default MentalHealth
