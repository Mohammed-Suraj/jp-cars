import { ArrowLeft, CarFront } from 'lucide-react'

export default function NotFoundPage({ onGoHome, onViewCars }) {
  return (
    <section className="flex min-h-dvh items-center justify-center bg-[#0A0A0B] px-4 pt-28 pb-20 text-center text-[#F5F5F3]">
      <div className="max-w-md rounded-2xl border border-white/10 bg-[#141416] p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D61F2C]">
          404 • Page Not Found
        </p>
        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          The page or car listing you requested may have moved or been sold.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:border-[#D61F2C]"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Home
          </button>
          <button
            type="button"
            onClick={onViewCars}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D61F2C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#b81925]"
          >
            <CarFront className="h-4 w-4" />
            View Available Cars
          </button>
        </div>
      </div>
    </section>
  )
}
