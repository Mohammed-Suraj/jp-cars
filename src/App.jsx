import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import ServicesSection from './components/ServicesSection'
import CarsSection from './components/CarsSection'
import HomeSections from './components/HomeSections'
import Footer from './components/Footer'

const CarDetailView = lazy(() => import('./components/CarDetailView'))
const AdminPage = lazy(() => import('./components/AdminPage'))
const NotFoundPage = lazy(() => import('./components/NotFoundPage'))
import {
  CARS as SAMPLE_CARS,
  CAR_PLACEHOLDER_PHOTO,
  formatInrPrice,
  getCarTitle,
} from './data/cars'
import { DEALER_INFO } from './data/dealerInfo'
import {
  GENERAL_WHATSAPP_MESSAGE,
  carWhatsappMessage,
  whatsappLink,
} from './config/contact'
import { fetchCarsFromSupabase } from './lib/carsApi'
import { isSupabaseConfigured } from './lib/supabase'

function parseRoute(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/') return { page: 'home', carId: null }
  if (clean === '/admin') return { page: 'admin', carId: null }
  if (clean === '/cars') return { page: 'cars', carId: null }
  if (clean.startsWith('/cars/')) {
    const carId = decodeURIComponent(clean.slice('/cars/'.length))
    return carId ? { page: 'detail', carId } : { page: 'not-found', carId: null }
  }
  return { page: 'not-found', carId: null }
}

function setMetaTag(attr, key, content) {
  if (typeof document === 'undefined') return
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export default function App() {
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname))
  const [cars, setCars] = useState(() =>
    isSupabaseConfigured ? [] : SAMPLE_CARS
  )
  const [carsLoading, setCarsLoading] = useState(isSupabaseConfigured)
  const [carsError, setCarsError] = useState(null)

  const loadCars = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCars(SAMPLE_CARS)
      setCarsLoading(false)
      setCarsError(null)
      return
    }
    setCarsLoading(true)
    setCarsError(null)
    const { cars: remoteCars, error } = await fetchCarsFromSupabase()
    if (error) {
      setCarsError(error)
    } else {
      setCars(remoteCars || [])
    }
    setCarsLoading(false)
  }, [])

  useEffect(() => {
    loadCars()
  }, [loadCars])

  const featuredCars = cars
    .filter((c) => c.featured && c.status !== 'sold')
    .slice(0, 5)
  const heroCar = featuredCars[0] || cars.find((c) => c.status !== 'sold') || null

  const selectedCar =
    route.page === 'detail'
      ? cars.find((c) => c.id === route.carId) || null
      : null

  const similarCars = selectedCar
    ? cars.filter((c) => c.id !== selectedCar.id && c.status !== 'sold').slice(0, 3)
    : []

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (route.page === 'admin') {
      document.title = `Admin — ${DEALER_INFO.name}`
      setMetaTag('name', 'robots', 'noindex, nofollow')
      setMetaTag('name', 'description', `Admin portal for ${DEALER_INFO.name}.`)
      return
    }

    if (route.page === 'not-found') {
      document.title = `404 Page Not Found — ${DEALER_INFO.name}`
      setMetaTag('name', 'robots', 'noindex, follow')
      setMetaTag('name', 'description', `Page not found on ${DEALER_INFO.name}.`)
      return
    }

    setMetaTag('name', 'robots', 'index, follow')

    if (selectedCar) {
      const title = getCarTitle(selectedCar)
      const price = formatInrPrice(selectedCar.price)
      const fullTitle = `${selectedCar.year} ${title} (${price}) — ${DEALER_INFO.name}`
      const desc = `${selectedCar.year} ${title} • ${selectedCar.fuel} • ${selectedCar.transmission} • ${price} at ${DEALER_INFO.name}, Coimbatore.`
      const img = selectedCar.photos?.[0]?.src || CAR_PLACEHOLDER_PHOTO
      document.title = fullTitle
      setMetaTag('name', 'description', desc)
      setMetaTag('property', 'og:title', fullTitle)
      setMetaTag('property', 'og:description', desc)
      setMetaTag('property', 'og:image', img)
    } else if (route.page === 'cars') {
      const fullTitle = `Used Cars in Coimbatore — ${DEALER_INFO.name}`
      const desc = `Browse available used cars in Coimbatore at ${DEALER_INFO.name} (Est. 2003). Buying & Selling, Exchange, Finance, Insurance.`
      document.title = fullTitle
      setMetaTag('name', 'description', desc)
      setMetaTag('property', 'og:title', fullTitle)
      setMetaTag('property', 'og:description', desc)
    } else {
      const fullTitle = `${DEALER_INFO.name} — ${DEALER_INFO.tagline} | Used Cars in Coimbatore (Est. ${DEALER_INFO.established})`
      const desc = `${DEALER_INFO.name} — Used cars in Coimbatore since 2003. Buying & Selling, Exchange, Finance, Insurance. ${DEALER_INFO.address.full}.`
      document.title = fullTitle
      setMetaTag('name', 'description', desc)
      setMetaTag('property', 'og:title', fullTitle)
      setMetaTag('property', 'og:description', desc)
    }
  }, [route.page, selectedCar])

  const navigateTo = (path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path)
    }
    setRoute(parseRoute(path))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToSection = (href) => {
    if (href === '#cars') {
      navigateTo('/cars')
      return
    }
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/')
      setRoute({ page: 'home', carId: null })
    }
    window.requestAnimationFrame(() => {
      const target = document.querySelector(href)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    })
  }

  const floatingWaHref = selectedCar
    ? whatsappLink(
        carWhatsappMessage({
          year: selectedCar.year,
          brand: selectedCar.brand,
          model: selectedCar.model,
          priceFormatted: formatInrPrice(selectedCar.price),
          url: `${window.location.origin}/cars/${selectedCar.id}`,
        })
      )
    : whatsappLink(GENERAL_WHATSAPP_MESSAGE)

  return (
    <div className="min-h-dvh bg-[#0A0A0B] text-base text-[#F5F5F3]">
      <Navbar onNavigateSection={scrollToSection} />

      <main>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#0A0A0B] pt-28 text-center text-sm text-zinc-400">
              Loading...
            </div>
          }
        >
          {route.page === 'admin' ? (
          <AdminPage
            cars={cars}
            onRefreshCars={loadCars}
            onExitAdmin={() => navigateTo('/')}
          />
        ) : route.page === 'not-found' ? (
          <NotFoundPage
            onGoHome={() => navigateTo('/')}
            onViewCars={() => navigateTo('/cars')}
          />
        ) : route.page === 'detail' ? (
          selectedCar ? (
            <CarDetailView
              car={selectedCar}
              similarCars={similarCars}
              onBack={() => navigateTo('/cars')}
              onOpenCarDetail={(id) => navigateTo(`/cars/${id}`)}
            />
          ) : carsLoading ? (
            <section className="min-h-screen bg-[#0A0A0B] pt-28 pb-20 text-center text-sm text-zinc-400">
              Loading car details...
            </section>
          ) : (
            <NotFoundPage
              onGoHome={() => navigateTo('/')}
              onViewCars={() => navigateTo('/cars')}
            />
          )
        ) : route.page === 'cars' ? (
          <CarsSection
            cars={cars}
            loading={carsLoading}
            error={carsError}
            onRetry={loadCars}
            onOpenCarDetail={(id) => navigateTo(`/cars/${id}`)}
            isStandalonePage
          />
        ) : (
          <>
            <HeroSection
              heroCar={heroCar}
              onViewCars={() => navigateTo('/cars')}
              onOpenCarDetail={(id) => navigateTo(`/cars/${id}`)}
            />
            <ServicesSection />
            <CarsSection
              cars={cars}
              loading={carsLoading}
              error={carsError}
              onRetry={loadCars}
              onOpenCarDetail={(id) => navigateTo(`/cars/${id}`)}
            />
              <HomeSections />
            </>
          )}
        </Suspense>
      </main>

      <Footer onNavigateSection={scrollToSection} />

      {route.page !== 'admin' && route.page !== 'detail' && (
        <a
          href={floatingWaHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed right-4 bottom-5 z-50 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D61F2C] px-4 py-3 text-xs font-semibold text-white shadow-[0_8px_28px_rgba(214,31,44,0.45)] transition hover:bg-[#b81925] md:hidden"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      )}
    </div>
  )
}
