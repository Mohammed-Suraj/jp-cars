import { useMemo, useState } from 'react'
import {
  MessageCircle,
  Images,
  Search,
  RotateCcw,
  ArrowUpDown,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import {
  CAR_PLACEHOLDER_PHOTO,
  formatInrPrice,
  formatKm,
  getCarTitle,
} from '../data/cars'
import { formatUpdatedAgo } from '../lib/carsApi'
import { carWhatsappMessage, whatsappLink } from '../config/contact'

const PRICE_RANGES = [
  { id: 'All', label: 'Price: All' },
  { id: 'under-5', label: 'Under ₹5 Lakh' },
  { id: '5-to-8', label: '₹5L – ₹8 Lakh' },
  { id: 'above-8', label: 'Above ₹8 Lakh' },
]

const YEAR_RANGES = [
  { id: 'All', label: 'Year: All' },
  { id: '2020-plus', label: '2020 & Newer' },
  { id: '2017-2019', label: '2017 – 2019' },
  { id: 'before-2017', label: 'Before 2017' },
]

export default function CarsSection({
  cars,
  loading = false,
  error = null,
  onRetry,
  onOpenCarDetail,
  isStandalonePage = false,
}) {
  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState('All')
  const [priceFilter, setPriceFilter] = useState('All')
  const [yearFilter, setYearFilter] = useState('All')
  const [fuelFilter, setFuelFilter] = useState('All')
  const [transmissionFilter, setTransmissionFilter] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [showSold, setShowSold] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const brandOptions = useMemo(
    () => ['All', ...new Set(cars.map((c) => c.brand))],
    [cars]
  )
  const fuelOptions = useMemo(
    () => ['All', ...new Set(cars.map((c) => c.fuel))],
    [cars]
  )
  const transmissionOptions = useMemo(
    () => ['All', ...new Set(cars.map((c) => c.transmission))],
    [cars]
  )

  const activeFilterCount = [
    brandFilter !== 'All',
    priceFilter !== 'All',
    yearFilter !== 'All',
    fuelFilter !== 'All',
    transmissionFilter !== 'All',
    search.trim() !== '',
  ].filter(Boolean).length

  const filteredCars = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = cars.filter((car) => {
      if (!showSold && car.status === 'sold') return false

      const title = getCarTitle(car).toLowerCase()
      const matchesQuery =
        !q ||
        title.includes(q) ||
        (car.color || '').toLowerCase().includes(q) ||
        car.fuel.toLowerCase().includes(q) ||
        (car.registration_district || '').toLowerCase().includes(q)

      const matchesBrand = brandFilter === 'All' || car.brand === brandFilter
      const matchesFuel = fuelFilter === 'All' || car.fuel === fuelFilter
      const matchesTransmission =
        transmissionFilter === 'All' || car.transmission === transmissionFilter

      const matchesPrice =
        priceFilter === 'All' ||
        (priceFilter === 'under-5' && car.price < 500000) ||
        (priceFilter === '5-to-8' && car.price >= 500000 && car.price <= 800000) ||
        (priceFilter === 'above-8' && car.price > 800000)

      const matchesYear =
        yearFilter === 'All' ||
        (yearFilter === '2020-plus' && car.year >= 2020) ||
        (yearFilter === '2017-2019' && car.year >= 2017 && car.year <= 2019) ||
        (yearFilter === 'before-2017' && car.year < 2017)

      return (
        matchesQuery &&
        matchesBrand &&
        matchesFuel &&
        matchesTransmission &&
        matchesPrice &&
        matchesYear
      )
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })
  }, [
    cars,
    search,
    brandFilter,
    priceFilter,
    yearFilter,
    fuelFilter,
    transmissionFilter,
    sortBy,
    showSold,
  ])

  const resetFilters = () => {
    setSearch('')
    setBrandFilter('All')
    setPriceFilter('All')
    setYearFilter('All')
    setFuelFilter('All')
    setTransmissionFilter('All')
    setSortBy('newest')
  }

  const filterControls = (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-8">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by brand, model, fuel, or color..."
            aria-label="Search cars"
            className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] py-2.5 pr-3.5 pl-10 text-base text-[#F5F5F3] placeholder:text-zinc-500 outline-none focus:border-[#D61F2C]"
          />
        </div>

        <div className="relative md:col-span-4">
          <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <select
            aria-label="Sort cars"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] py-2.5 pr-3.5 pl-10 text-base text-[#F5F5F3] outline-none focus:border-[#D61F2C]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        <select
          aria-label="Filter by brand"
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3 py-2 text-base text-[#F5F5F3] outline-none focus:border-[#D61F2C] md:text-sm"
        >
          {brandOptions.map((b) => (
            <option key={b} value={b}>
              Brand: {b}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by price range"
          value={priceFilter}
          onChange={(e) => setPriceFilter(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3 py-2 text-base text-[#F5F5F3] outline-none focus:border-[#D61F2C] md:text-sm"
        >
          {PRICE_RANGES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by year"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3 py-2 text-base text-[#F5F5F3] outline-none focus:border-[#D61F2C] md:text-sm"
        >
          {YEAR_RANGES.map((y) => (
            <option key={y.id} value={y.id}>
              {y.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by fuel"
          value={fuelFilter}
          onChange={(e) => setFuelFilter(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3 py-2 text-base text-[#F5F5F3] outline-none focus:border-[#D61F2C] md:text-sm"
        >
          {fuelOptions.map((fuel) => (
            <option key={fuel} value={fuel}>
              Fuel: {fuel}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by transmission"
          value={transmissionFilter}
          onChange={(e) => setTransmissionFilter(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3 py-2 text-base text-[#F5F5F3] outline-none focus:border-[#D61F2C] md:text-sm"
        >
          {transmissionOptions.map((t) => (
            <option key={t} value={t}>
              Gearbox: {t}
            </option>
          ))}
        </select>
      </div>
    </div>
  )

  return (
    <section
      id="cars"
      className={`border-t border-white/10 bg-[#0A0A0B] text-[#F5F5F3] ${
        isStandalonePage ? 'min-h-dvh pt-24 pb-24 sm:pt-28' : 'py-16 sm:py-24'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D61F2C]">
              Showroom Inventory
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#F5F5F3] sm:text-4xl">
              Used Cars Available in Coimbatore
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#141416] px-3.5 py-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={showSold}
                onChange={(e) => setShowSold(e.target.checked)}
                className="h-4 w-4 accent-[#D61F2C]"
              />
              Show sold cars
            </label>
            <span className="text-sm text-zinc-400">
              {filteredCars.length} {filteredCars.length === 1 ? 'car' : 'cars'}
            </span>
          </div>
        </div>

        {/* Mobile Filters Button (< md) */}
        <div className="mt-5 flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#141416] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#D61F2C]" />
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-zinc-300"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          )}
        </div>

        {/* Desktop Inline Filters (>= md) */}
        <div className="mt-6 hidden rounded-2xl border border-white/10 bg-[#141416] p-4 md:block">
          {filterControls}
        </div>

        {/* Mobile Slide-Up Filters Panel */}
        {mobileFiltersOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter cars"
            className="fixed inset-0 z-50 flex items-end bg-black/75 md:hidden"
          >
            <div className="max-h-[85dvh] w-full overflow-y-auto rounded-t-3xl border-t border-white/15 bg-[#141416] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">Filter Cars</h3>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {filterControls}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-200"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="min-h-[44px] rounded-xl bg-[#D61F2C] px-4 py-3 text-sm font-semibold text-white"
                >
                  Show {filteredCars.length} Cars
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading / Error / Cars Grid / Empty State */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-white/10 bg-[#141416]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-[#D61F2C]/40 bg-[#141416] p-8 text-center">
            <p className="text-base font-semibold text-white">
              Could not load cars: {error}
            </p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D61F2C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b81925]"
              >
                Retry
              </button>
            )}
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#141416] p-10 text-center">
            <p className="text-base font-semibold text-[#F5F5F3]">
              No matching cars found
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              Try clearing one or more filters to see all available vehicles.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D61F2C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b81925]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCars.map((car) => {
              const title = getCarTitle(car)
              const mainPhoto = car.photos?.[0]?.src || CAR_PLACEHOLDER_PHOTO
              const shareUrl =
                typeof window !== 'undefined'
                  ? `${window.location.origin}/cars/${car.id}`
                  : `/cars/${car.id}`

              return (
                <article
                  key={car.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141416] transition hover:border-[#D61F2C]/60"
                >
                  <a
                    href={`/cars/${car.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      onOpenCarDetail(car.id)
                    }}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#0A0A0B]"
                  >
                    <img
                      src={mainPhoto}
                      alt={car.photos?.[0]?.alt || title}
                      width={800}
                      height={500}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = CAR_PLACEHOLDER_PHOTO
                      }}
                      className="h-full w-full object-cover object-center transition duration-500 hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {car.is_sample && (
                        <span className="rounded-full border border-white/20 bg-[#0A0A0B]/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-200 backdrop-blur-sm">
                          Sample
                        </span>
                      )}
                      {car.status === 'reserved' && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0A0A0B]">
                          Reserved
                        </span>
                      )}
                      {car.status === 'sold' && (
                        <span className="rounded-full bg-zinc-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                          Sold
                        </span>
                      )}
                    </div>
                    {car.featured && (
                      <span className="absolute top-3 right-3 rounded-full bg-[#D61F2C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        Hero
                      </span>
                    )}
                  </a>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-bold text-[#F5F5F3]">
                          {title}
                        </h3>
                        <span className="shrink-0 rounded-md border border-white/10 bg-[#0A0A0B] px-2 py-0.5 text-xs font-semibold text-zinc-300">
                          {car.year}
                        </span>
                      </div>

                      <p className="mt-2 text-xl font-bold text-[#F5F5F3]">
                        {formatInrPrice(car.price)}
                      </p>

                      <p className="mt-2 text-sm text-zinc-400">
                        {formatKm(car.km_driven)} • {car.fuel} •{' '}
                        {car.transmission}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {formatUpdatedAgo(car.updated_at || car.created_at)}
                      </p>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <a
                        href={`/cars/${car.id}`}
                        onClick={(e) => {
                          e.preventDefault()
                          onOpenCarDetail(car.id)
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-[#F5F5F3] transition hover:border-[#D61F2C]/60 hover:bg-white/10"
                      >
                        <Images className="h-3.5 w-3.5 text-[#D61F2C]" />
                        View Details
                      </a>

                      <a
                        href={whatsappLink(
                          carWhatsappMessage({
                            year: car.year,
                            brand: car.brand,
                            model: car.model,
                            priceFormatted: formatInrPrice(car.price),
                            url: shareUrl,
                          })
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#D61F2C] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#b81925]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp us
                      </a>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
