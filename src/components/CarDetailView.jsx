import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  MessageCircle,
  Phone,
  CalendarCheck,
  MapPin,
  Clock,
  Share2,
} from 'lucide-react'
import { DEALER_INFO } from '../data/dealerInfo'
import {
  CAR_PLACEHOLDER_PHOTO,
  formatInrPrice,
  formatKm,
  getCarTitle,
} from '../data/cars'
import { formatUpdatedAgo } from '../lib/carsApi'
import { carWhatsappMessage, whatsappLink } from '../config/contact'

export default function CarDetailView({
  car,
  similarCars = [],
  onBack,
  onOpenCarDetail,
}) {
  const galleryRef = useRef(null)
  const [activeSlide, setActiveSlide] = useState(0)
  const [fullscreenOpen, setFullscreenOpen] = useState(false)
  const [visitModalOpen, setVisitModalOpen] = useState(false)
  const [visitDate, setVisitDate] = useState('')
  const [visitTime, setVisitTime] = useState('Morning (10 AM – 1 PM)')
  const [copiedShare, setCopiedShare] = useState(false)

  const photos =
    car?.photos?.length > 0
      ? car.photos
      : [{ src: CAR_PLACEHOLDER_PHOTO, alt: getCarTitle(car), label: 'Showroom' }]

  useEffect(() => {
    setActiveSlide(0)
    setFullscreenOpen(false)
    setVisitModalOpen(false)
    if (galleryRef.current) {
      galleryRef.current.scrollTo({ left: 0, behavior: 'auto' })
    }
  }, [car?.id])

  useEffect(() => {
    if (!fullscreenOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setFullscreenOpen(false)
      if (e.key === 'ArrowRight') scrollToSlide(activeSlide + 1)
      if (e.key === 'ArrowLeft') scrollToSlide(activeSlide - 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [fullscreenOpen, activeSlide])

  const scrollToSlide = (index) => {
    const clamped = Math.max(0, Math.min(photos.length - 1, index))
    setActiveSlide(clamped)
    const el = galleryRef.current
    if (!el) return
    el.scrollTo({
      left: clamped * el.clientWidth,
      behavior: 'smooth',
    })
  }

  const handleScroll = () => {
    const el = galleryRef.current
    if (!el || !el.clientWidth) return
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth)
    if (nextIdx !== activeSlide) {
      setActiveSlide(nextIdx)
    }
  }

  if (!car) return null

  const title = getCarTitle(car)
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/cars/${car.id}`
      : `/cars/${car.id}`

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${title} — ${DEALER_INFO.name}`,
          text: `${title} (${car.year}) at ${DEALER_INFO.name}`,
          url: shareUrl,
        })
        return
      } catch {
        // user cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard?.writeText(shareUrl)
      setCopiedShare(true)
      window.setTimeout(() => setCopiedShare(false), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  const priceFormatted = formatInrPrice(car.price)
  const carWaUrl = whatsappLink(
    carWhatsappMessage({
      year: car.year,
      brand: car.brand,
      model: car.model,
      priceFormatted,
      url: shareUrl,
    })
  )

  const visitMessage = `Hi Sri JP Cars Kovai, I'd like to book a showroom visit for ${car.year} ${car.brand} ${car.model} (${priceFormatted})${visitDate ? ` on ${visitDate}` : ''} (${visitTime}). Link: ${shareUrl}`
  const visitWhatsappUrl = whatsappLink(visitMessage)

  return (
    <section className="min-h-dvh bg-[#0A0A0B] pt-24 pb-28 text-[#F5F5F3] sm:pt-28 md:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:border-[#D61F2C] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cars
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:border-[#D61F2C] hover:text-white"
          >
            <Share2 className="h-3.5 w-3.5 text-[#D61F2C]" />
            {copiedShare ? 'Link copied' : 'Share car'}
          </button>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Swipe Photo Gallery + Fullscreen Trigger */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#141416]">
              <div
                ref={galleryRef}
                onScroll={handleScroll}
                className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth"
                style={{ scrollbarWidth: 'none', touchAction: 'pan-x pan-y' }}
              >
                {photos.map((photo, idx) => (
                  <div
                    key={`${photo.src}-${idx}`}
                    className="relative aspect-[4/3] w-full shrink-0 snap-center bg-[#0A0A0B]"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt || title}
                      width={1200}
                      height={900}
                      decoding="async"
                      onClick={() => setFullscreenOpen(true)}
                      onError={(e) => {
                        e.currentTarget.src = CAR_PLACEHOLDER_PHOTO
                      }}
                      className="h-full w-full cursor-zoom-in object-cover object-center"
                    />
                    {photo.label && (
                      <span className="absolute bottom-3 left-3 rounded-md border border-white/15 bg-[#0A0A0B]/85 px-2.5 py-1 text-xs font-medium text-[#F5F5F3] backdrop-blur-sm">
                        {photo.label}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => scrollToSlide(activeSlide - 1)}
                    disabled={activeSlide === 0}
                    className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-[#0A0A0B]/80 p-2 text-white backdrop-blur-sm transition hover:bg-[#D61F2C] disabled:opacity-35"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => scrollToSlide(activeSlide + 1)}
                    disabled={activeSlide === photos.length - 1}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-[#0A0A0B]/80 p-2 text-white backdrop-blur-sm transition hover:bg-[#D61F2C] disabled:opacity-35"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              <div className="absolute top-3 right-3 flex items-center gap-2">
                <span className="rounded-full bg-[#0A0A0B]/85 px-2.5 py-1 text-xs font-medium text-zinc-200 backdrop-blur-sm">
                  {activeSlide + 1} / {photos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  aria-label="Open full-screen photo view"
                  className="rounded-full bg-[#0A0A0B]/85 p-1.5 text-white backdrop-blur-sm transition hover:bg-[#D61F2C]"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="mt-3 grid grid-cols-5 gap-2">
              {photos.map((photo, idx) => (
                <button
                  key={`${photo.src}-thumb-${idx}`}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Show ${photo.label || `photo ${idx + 1}`}`}
                  className={`relative aspect-[4/3] overflow-hidden rounded-lg border transition ${
                    idx === activeSlide
                      ? 'border-[#D61F2C] ring-2 ring-[#D61F2C]/40'
                      : 'border-white/10 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt || title}
                    width={240}
                    height={180}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = CAR_PLACEHOLDER_PHOTO
                    }}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Car Specs, Price & Action Buttons */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {car.is_sample && (
                  <span className="rounded-full border border-white/20 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-300">
                    Sample
                  </span>
                )}
                <span
                  className={`rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                    car.status === 'reserved'
                      ? 'bg-white text-[#0A0A0B]'
                      : car.status === 'sold'
                        ? 'bg-zinc-700 text-white'
                        : 'bg-[#D61F2C] text-white'
                  }`}
                >
                  {car.status}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-[#F5F5F3] sm:text-3xl">
                {title}
              </h1>

              <p className="mt-2 text-2xl font-extrabold text-[#F5F5F3] sm:text-3xl">
                {priceFormatted}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {formatUpdatedAgo(car.updated_at || car.created_at)}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                {car.description}
              </p>

              {/* Specs Table */}
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#141416]">
                <table className="w-full text-left text-xs sm:text-sm">
                  <tbody className="divide-y divide-white/10">
                    <tr>
                      <th className="px-4 py-2.5 font-medium text-zinc-400">
                        Year
                      </th>
                      <td className="px-4 py-2.5 font-semibold text-[#F5F5F3]">
                        {car.year}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-4 py-2.5 font-medium text-zinc-400">
                        KM Driven
                      </th>
                      <td className="px-4 py-2.5 font-semibold text-[#F5F5F3]">
                        {formatKm(car.km_driven)}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-4 py-2.5 font-medium text-zinc-400">
                        Fuel
                      </th>
                      <td className="px-4 py-2.5 font-semibold text-[#F5F5F3]">
                        {car.fuel}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-4 py-2.5 font-medium text-zinc-400">
                        Transmission
                      </th>
                      <td className="px-4 py-2.5 font-semibold text-[#F5F5F3]">
                        {car.transmission}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-4 py-2.5 font-medium text-zinc-400">
                        Owners
                      </th>
                      <td className="px-4 py-2.5 font-semibold text-[#F5F5F3]">
                        {car.owners}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-4 py-2.5 font-medium text-zinc-400">
                        Color
                      </th>
                      <td className="px-4 py-2.5 font-semibold text-[#F5F5F3]">
                        {car.color}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-4 py-2.5 font-medium text-zinc-400">
                        Registration District
                      </th>
                      <td className="px-4 py-2.5 font-semibold text-[#F5F5F3]">
                        {car.registration_district}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Action Buttons: WhatsApp, Call, Book a visit */}
              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={carWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D61F2C] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(214,31,44,0.35)] transition hover:bg-[#b81925]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={DEALER_INFO.contact.phones[0].href}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-[#F5F5F3] transition hover:border-[#D61F2C]/60 hover:bg-white/10"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#D61F2C]" />
                    Call {DEALER_INFO.contact.phones[0].display}
                  </a>

                  <button
                    type="button"
                    onClick={() => setVisitModalOpen(true)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-[#F5F5F3] transition hover:border-[#D61F2C]/60 hover:bg-white/10"
                  >
                    <CalendarCheck className="h-3.5 w-3.5 text-[#D61F2C]" />
                    Book a visit
                  </button>
                </div>
              </div>
            </div>

            {/* Showroom Location & Hours */}
            <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#141416] p-4 text-xs text-zinc-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D61F2C]" />
                <div>
                  <p className="font-semibold text-[#F5F5F3]">
                    {DEALER_INFO.name}
                  </p>
                  <p className="mt-0.5 text-zinc-400">
                    {DEALER_INFO.address.full}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D61F2C]" />
                <div className="text-zinc-400">
                  {DEALER_INFO.hours.map((h) => (
                    <p key={h.days}>
                      <span className="text-zinc-200">{h.days}:</span> {h.time}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Cars Section */}
        {similarCars.length > 0 && (
          <div className="mt-16 border-t border-white/10 pt-12">
            <h2 className="text-xl font-bold text-[#F5F5F3] sm:text-2xl">
              Similar Cars
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similarCars.map((item) => {
                const itemTitle = getCarTitle(item)
                const thumb = item.photos?.[0]?.src || CAR_PLACEHOLDER_PHOTO
                return (
                  <a
                    key={item.id}
                    href={`/cars/${item.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      onOpenCarDetail(item.id)
                    }}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#141416] transition hover:border-[#D61F2C]/60"
                  >
                    <div className="relative aspect-[16/10] bg-[#0A0A0B]">
                      <img
                        src={thumb}
                        alt={itemTitle}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = CAR_PLACEHOLDER_PHOTO
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      {item.is_sample && (
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-[#0A0A0B]/85 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">
                          Sample
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-bold text-[#F5F5F3]">
                        {itemTitle}
                      </h3>
                      <p className="mt-1 text-base font-bold text-[#F5F5F3]">
                        {formatInrPrice(item.price)}
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        {item.year} • {formatKm(item.km_driven)} • {item.fuel}
                      </p>
                    </div>
                  </a>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {fullscreenOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen photo view"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0A0A0B]/96 p-4"
        >
          <button
            type="button"
            onClick={() => setFullscreenOpen(false)}
            aria-label="Close full-screen view"
            className="absolute top-4 right-4 rounded-full border border-white/20 bg-white/10 p-2 text-white hover:bg-[#D61F2C]"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative flex max-h-[82vh] w-full max-w-4xl items-center justify-center">
            <img
              src={photos[activeSlide]?.src || CAR_PLACEHOLDER_PHOTO}
              alt={photos[activeSlide]?.alt || title}
              className="max-h-[80vh] w-auto rounded-xl object-contain"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous fullscreen photo"
                  onClick={() => scrollToSlide(activeSlide - 1)}
                  disabled={activeSlide === 0}
                  className="absolute left-2 rounded-full bg-[#0A0A0B]/80 p-2.5 text-white hover:bg-[#D61F2C] disabled:opacity-30"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next fullscreen photo"
                  onClick={() => scrollToSlide(activeSlide + 1)}
                  disabled={activeSlide === photos.length - 1}
                  className="absolute right-2 rounded-full bg-[#0A0A0B]/80 p-2.5 text-white hover:bg-[#D61F2C] disabled:opacity-30"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          <p className="mt-3 text-xs text-zinc-300">
            {activeSlide + 1} / {photos.length} • {photos[activeSlide]?.label}
          </p>
        </div>
      )}

      {/* Book a Visit Modal */}
      {visitModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Book a showroom visit"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#141416] p-6 text-[#F5F5F3]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Book a Showroom Visit</h3>
              <button
                type="button"
                onClick={() => setVisitModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              {title} • {DEALER_INFO.address.full}
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3 py-2 text-base text-white outline-none focus:border-[#D61F2C]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Preferred Time Slot
                </label>
                <select
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3 py-2 text-base text-white outline-none focus:border-[#D61F2C]"
                >
                  <option>Morning (8 AM – 12 PM)</option>
                  <option>Afternoon (12 PM – 4 PM)</option>
                  <option>Evening (4 PM – 9:30 PM)</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={visitWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D61F2C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#b81925]"
              >
                <MessageCircle className="h-4 w-4" />
                Confirm via WhatsApp
              </a>
              <a
                href={DEALER_INFO.contact.phones[0].href}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:border-[#D61F2C]"
              >
                <Phone className="h-3.5 w-3.5 text-[#D61F2C]" />
                Or Call {DEALER_INFO.contact.phones[0].display}
              </a>
            </div>
          </div>
        </div>
      )}
      {/* Sticky Mobile Bottom Bar: Call + WhatsApp */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#0A0A0B]/95 px-4 py-3 backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
          <a
            href={DEALER_INFO.contact.phones[0].href}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Phone className="h-4 w-4 text-[#D61F2C]" />
            Call
          </a>
          <a
            href={carWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D61F2C] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
