import { SearchForm } from '@/components/SearchForm'
import { VIBES } from '@fdf/shared'

export default function HomePage() {
  const vibeList = Object.entries(VIBES)

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-500 to-brand-700 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            Find the best food deals near you
          </h1>
          <p className="text-brand-100 text-lg mb-10">
            Midweek specials, lunch deals, happy hours &amp; more — filtered by vibe.
          </p>
          <SearchForm />
        </div>
      </section>

      {/* Vibes grid */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold mb-8 text-center">Browse by vibe</h2>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
          {vibeList.map(([key, { label, emoji }]) => (
            <a
              key={key}
              href={`/deals?vibes=${key}`}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-200 hover:border-brand-500 hover:bg-brand-50 transition-all text-center group"
            >
              <span className="text-3xl">{emoji}</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-brand-600">{label}</span>
            </a>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-10 text-center">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-8 text-center">
            {[
              { step: '1', title: 'Set your location', desc: 'Enter your postcode or let us use your current location.' },
              { step: '2', title: 'Pick your vibe', desc: 'From pub grub to fancy dinner — choose what suits your mood.' },
              { step: '3', title: 'Find deals', desc: 'Browse verified offers on the map or in a list.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-500 text-white font-bold flex items-center justify-center text-lg">
                  {step}
                </div>
                <h3 className="font-semibold text-lg">{title}</h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
