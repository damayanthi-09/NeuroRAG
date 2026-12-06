

import { Link } from 'react-router-dom'
import {
  Brain,
  Activity,
  Search,
  ShieldCheck,
  ArrowRight,
  Leaf,
  Flower2,
  Sparkles,
  Mail,
} from 'lucide-react'

const features = [
  {
    icon: Activity,
    title: 'EEG Signal Exploration',
    description:
      'Explore EEG signals recorded during reading and understand their structure through visual representations.',
    color: 'bg-[#E3EBDD]',
    iconColor: 'text-[#607B61]',
  },
  {
    icon: Search,
    title: 'Meaning Through Retrieval',
    description:
      'Discover how signal representations can connect with sentences from a known language dataset.',
    color: 'bg-[#F0E3E9]',
    iconColor: 'text-[#A77D91]',
  },
  {
    icon: Brain,
    title: 'Research Meets Intelligence',
    description:
      'Explore an experimental pipeline combining neural signal encoding, retrieval and language refinement.',
    color: 'bg-[#E5E5F0]',
    iconColor: 'text-[#777A9C]',
  },
]

function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#F5F1E8] text-[#34483B]">

      {/* Navigation */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="rounded-2xl bg-[#DCE6D6] p-2.5">
            <Brain size={29} className="text-[#58735D]" />
          </div>
          <span className="text-2xl font-bold tracking-tight">
            NeuroRAG
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="rounded-full px-5 py-3 font-medium text-[#536A56] transition hover:bg-[#E7EBDD]"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-full bg-[#607B61] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#49664F]"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main>
        <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">

          {/* Decorative shapes */}
          <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-[#DCE6D6]/50 blur-3xl" />
          <div className="pointer-events-none absolute right-10 top-0 h-72 w-72 rounded-full bg-[#EADCE3]/60 blur-3xl" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C8D8C0] bg-[#E9EFE4] px-4 py-2 text-sm font-medium text-[#607B61]">
              <Leaf size={17} />
              Exploring the language of the brain
            </div>

            <h1 className="mt-8 text-5xl font-semibold leading-[1.15] tracking-tight md:text-6xl lg:text-7xl">
              Where the
              <span className="block italic text-[#789078]">
                brain meets
              </span>
              language.
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-[#718073]">
              NeuroRAG explores how EEG signals recorded during
              reading can support sentence retrieval and
              language-based responses through an experimental
              research pipeline.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-3 rounded-full bg-[#607B61] px-7 py-4 font-semibold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#49664F]"
              >
                Explore NeuroRAG
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/login"
                className="rounded-full border border-[#BCC9B7] bg-[#FBF9F3] px-7 py-4 font-semibold text-[#536A56] transition hover:bg-[#E9EFE4]"
              >
                Login
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-2 text-sm text-[#879285]">
              <Sparkles size={16} />
              Experimental research prototype
            </div>
          </div>

          {/* Pipeline illustration */}
          <div className="relative z-10">
            <div className="absolute -right-5 -top-8 h-28 w-28 rounded-full bg-[#E9D9E1] opacity-70 blur-2xl" />

            <div className="relative rounded-[2rem] border border-[#DCE0D3] bg-[#FBF9F3] p-7 shadow-xl shadow-[#75846B]/10 md:p-10">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium tracking-widest text-[#879285]">
                    THE NEURORAG JOURNEY
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">
                    From signals to meaning
                  </h2>
                </div>

                <div className="rounded-2xl bg-[#E9EFE4] p-3">
                  <Flower2 size={27} className="text-[#789078]" />
                </div>
              </div>

              <div className="mt-9 space-y-4">
                {[
                  {
                    title: 'EEG Signal Input',
                    subtitle: 'Understanding neural activity',
                    bg: 'bg-[#E3EBDD]',
                    number: '01',
                  },
                  {
                    title: 'Signal Encoder',
                    subtitle: 'Learning signal representations',
                    bg: 'bg-[#E9E4EF]',
                    number: '02',
                  },
                  {
                    title: 'Sentence Retrieval',
                    subtitle: 'Finding related language',
                    bg: 'bg-[#F0E3E9]',
                    number: '03',
                  },
                  {
                    title: 'Language Refinement',
                    subtitle: 'Creating grounded responses',
                    bg: 'bg-[#F1E7D8]',
                    number: '04',
                  },
                ].map((step) => (
                  <div
                    key={step.number}
                    className={`flex items-center gap-4 rounded-2xl ${step.bg} p-5 transition hover:translate-x-1`}
                  >
                    <span className="text-sm font-bold text-[#718073]">
                      {step.number}
                    </span>

                    <div>
                      <h3 className="font-semibold text-[#405343]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#7E897E]">
                        {step.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-7 text-center text-xs tracking-wide text-[#92998C]">
                AN EXPERIMENTAL RESEARCH WORKFLOW
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="bg-[#EBEEE5] px-6 py-24">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <span className="text-sm font-semibold tracking-[0.2em] text-[#82927D]">
                OUR APPROACH
              </span>

              <h2 className="mt-4 text-4xl font-semibold text-[#405343]">
                Science with a human touch.
              </h2>

              <p className="mx-auto mt-5 max-w-xl leading-7 text-[#7C897B]">
                Bringing together neuroscience, information retrieval
                and language technology in one research experience.
              </p>
            </div>

            <div className="mt-14 grid gap-7 md:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon

                return (
                  <div
                    key={feature.title}
                    className="rounded-[1.75rem] border border-[#E0E2D8] bg-[#FBF9F3] p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-lg"
                  >
                    <div className={`inline-flex rounded-2xl p-4 ${feature.color}`}>
                      <Icon size={30} className={feature.iconColor} />
                    </div>

                    <h3 className="mt-7 text-xl font-semibold text-[#405343]">
                      {feature.title}
                    </h3>

                    <p className="mt-4 leading-7 text-[#7C897B]">
                      {feature.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Ethics */}
        <section className="mx-auto max-w-6xl px-6 py-24">
          <div className="flex flex-col gap-6 rounded-[2rem] border border-[#E4D8C9] bg-[#F0E8DB] p-8 md:flex-row md:items-start md:p-10">
            <div className="rounded-2xl bg-[#E4D8C9] p-4">
              <ShieldCheck size={30} className="text-[#88785F]" />
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-[#5B5949]">
                Technology with responsibility.
              </h2>

              <p className="mt-4 max-w-4xl leading-8 text-[#817B69]">
                NeuroRAG is an experimental research prototype.
                EEG data is recorded while participants read known
                sentences. It does not read private thoughts,
                diagnose medical conditions or replace professional
                care. Its results are limited by the model's
                demonstrated capabilities.
              </p>
              </div>
              </div>
              </section>
              {/* Contact Admin */}
<section className="bg-[#EBEEE5] px-6 py-20">
  <div className="mx-auto max-w-4xl rounded-[2rem] border border-[#DCE0D3] bg-[#FBF9F3] px-8 py-12 text-center shadow-sm">

    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E3EBDD]">
      <Mail size={30} className="text-[#607B61]" />
    </div>

    <h2 className="mt-6 text-3xl font-semibold text-[#405343]">
      Interested in using NeuroRAG?
    </h2>

    <p className="mx-auto mt-4 max-w-xl leading-7 text-[#7C897B]">
      Contact the administrator to request access to the NeuroRAG platform.
      Our team will help you with the account creation process.
    </p>

    <p className="mt-5 text-sm text-[#718073]">
      Official Email:
      <a
        href="mailto:neurorag1234@gmail.com"
        className="ml-2 font-semibold text-[#607B61] hover:underline"
      >
        neurorag1234@gmail.com
      </a>
    </p>

    <a
  href="https://mail.google.com/mail/?view=cm&fs=1&to=neurorag1234@gmail.com"
  target="_blank"
  rel="noopener noreferrer"
  className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#607B61] px-8 py-4 font-semibold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#49664F]"
>
  <Mail size={19} />
  Contact Admin
</a>
  </div>
</section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#DFE2D7] bg-[#EAEDE4] px-6 py-9 text-center">
        <div className="flex items-center justify-center gap-2 font-semibold text-[#607B61]">
          <Leaf size={18} />
          NeuroRAG
        </div>

        <p className="mt-3 text-sm text-[#879285]">
          © {new Date().getFullYear()} NeuroRAG · Experimental research project
        </p>
      </footer>
    </div>
  )
}

export default Landing
