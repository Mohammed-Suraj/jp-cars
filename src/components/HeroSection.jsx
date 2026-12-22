import { lazy, Suspense, useState } from 'react'
import { MessageCircle, CarFront, Star, Sparkles } from 'lucide-react'
import { DEALER_INFO } from '../data/dealerInfo'
import { CAR_PLACEHOLDER_PHOTO, getCarTitle } from '../data/cars'
import { HERO_WHATSAPP_MESSAGE, whatsappLink } from '../config/contact'
import { shouldUseStaticHero } from '../utils/deviceCapability'

const HeroPhotoCarousel3D = lazy(() => import('./HeroPhotoCarousel3D'))

function StaticHeroShowcase({ heroCar, heroTitle }) {
  const mainPhoto = heroCar?.photos?.[0]?.src || CAR_PLACEHOLDER_PHOTO
  return (
    <div className="relative mx-auto aspect-[16/10] max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#141416] shadow-2xl">
      <img
        src={mainPhoto}
        alt={heroCar?.photos?.[0]?.alt || heroTitle}
        width={1600}
        height={1000}
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/75 via-transparent to-transparent" />
    </div>
  )
}

export default function HeroSection({ heroCar, onViewCars, onOpenCarDetail }) {
  const [useStatic] = useState(() => shouldUseStaticHero())
  const heroTitle = heroCar ? getCarTitle(heroCar) : ''

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#0A0A0B] pt-28 pb-14 sm:pt-32 sm:pb-20"
    >
      {/* Subtle red & white showroom backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 48% at 50% 18%, rgba(214, 31, 44, 0.14), rgba(255, 255, 255, 0.03) 48%, #0A0A0B 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Hero Copy */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-zinc-200">
            <span className="h-2 w-2 rounded-full bg-[#D61F2C] shadow-[0_0_10px_#D61F2C]" />
            <span>EST. {DEALER_INFO.established} • COIMBATORE</span>
            <span className="text-zinc-600">|</span>
            <span className="inline-flex items-center gap-1 text-zinc-200">
              <Star className="h-3.5 w-3.5 fill-[#D61F2C] text-[#D61F2C]" />
              {DEALER_INFO.rating.label}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#F5F5F3] sm:text-5xl md:text-6xl leading-[1.12]">
            {DEALER_INFO.name}
          </h1>

          <p className="mt-2 text-sm font-semibold uppercase tracking-[0.22em] text-[#D61F2C] sm:text-base">
            {DEALER_INFO.tagline}
          </p>

          <p className="mt-2 text-base font-medium text-zinc-300 sm:text-lg">
            {DEALER_INFO.subline}
          </p>

          {/* Primary Buttons: View cars, WhatsApp us */}
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onViewCars}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D61F2C] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(214,31,44,0.35)] transition hover:bg-[#b81925] active:scale-[0.99] sm:w-auto"
            >
              <CarFront className="h-4 w-4" />
              View cars
            </button>

            <a
              href={whatsappLink(HERO_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-[#F5F5F3] backdrop-blur-sm transition hover:border-[#D61F2C]/70 hover:bg-white/10 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 text-[#D61F2C]" />
              WhatsApp us
            </a>
          </div>
        </div>

        {/* Lazy-loaded 3D Curved Photo Carousel or Static Showcase on Slow Phones */}
        <div className="mt-10 min-h-[290px] sm:mt-12 sm:min-h-[340px] lg:min-h-[380px]">
          {heroCar ? (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300">
                  <Sparkles className="h-3.5 w-3.5 text-[#D61F2C]" />
                  <span>
                    Showroom Spotlight:{' '}
                    <strong className="text-[#F5F5F3]">{heroTitle}</strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCarDetail(heroCar.id)}
                  className="text-xs font-semibold text-[#D61F2C] transition hover:text-white"
                >
                  Open full gallery →
                </button>
              </div>

              {useStatic ? (
                <StaticHeroShowcase heroCar={heroCar} heroTitle={heroTitle} />
              ) : (
                <Suspense
                  fallback={
                    <StaticHeroShowcase heroCar={heroCar} heroTitle={heroTitle} />
                  }
                >
                  <HeroPhotoCarousel3D
                    photos={heroCar.photos}
                    carTitle={heroTitle}
                  />
                </Suspense>
              )}
            </>
          ) : (
            <div className="mx-auto aspect-[16/10] max-w-xl animate-pulse rounded-2xl border border-white/10 bg-[#141416]" />
          )}
        </div>
      </div>
    </section>
  )
}
