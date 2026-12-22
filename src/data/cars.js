export const CAR_PLACEHOLDER_PHOTO = '/images/car-placeholder.svg'

/**
 * Local sample cars structured to match the Phase 3 Supabase `cars` table.
 * Full registration numbers are intentionally omitted from public data.
 */
export const CARS = [
  {
    id: 'renault-duster-rxe-dci',
    brand: 'Renault',
    model: 'Duster',
    variant: 'RxE dCi',
    year: 2015,
    km_driven: 78500,
    fuel: 'Diesel',
    transmission: 'Manual',
    owners: 2,
    price: 495000,
    color: 'Woodland Brown',
    registration_district: 'Salem (TN 30)',
    description:
      'Sample listing using real showroom photos. Clean exterior and upright SUV stance, available for in-person inspection at our G N Mills showroom.',
    photos: [
      {
        src: '/images/cars/duster/duster-1.jpg',
        alt: 'Renault Duster RxE dCi front-left three-quarter view',
        label: 'Front Left',
      },
      {
        src: '/images/cars/duster/duster-2.jpg',
        alt: 'Renault Duster RxE dCi front view',
        label: 'Front',
      },
      {
        src: '/images/cars/duster/duster-4.jpg',
        alt: 'Renault Duster RxE dCi side profile',
        label: 'Side Profile',
      },
      {
        src: '/images/cars/duster/duster-3.jpg',
        alt: 'Renault Duster RxE dCi rear view',
        label: 'Rear',
      },
      {
        src: '/images/cars/duster/duster-5.jpg',
        alt: 'Renault Duster RxE dCi front-right three-quarter view',
        label: 'Front Right',
      },
    ],
    status: 'available',
    featured: true,
    is_sample: true,
    created_at: '2026-12-20T10:00:00Z',
  },
  {
    id: 'maruti-swift-vxi-2020',
    brand: 'Maruti Suzuki',
    model: 'Swift',
    variant: 'VXi',
    year: 2020,
    km_driven: 42000,
    fuel: 'Petrol',
    transmission: 'Manual',
    owners: 1,
    price: 585000,
    color: 'Pearl Arctic White',
    registration_district: 'Coimbatore (TN 38)',
    description:
      'Sample listing. Single-owner petrol hatchback suited for daily Coimbatore city commutes.',
    photos: [
      {
        src: '/images/car-placeholder.svg',
        alt: 'Maruti Suzuki Swift VXi sample placeholder',
        label: 'Showroom View',
      },
    ],
    status: 'available',
    featured: false,
    is_sample: true,
    created_at: '2026-12-19T14:30:00Z',
  },
  {
    id: 'hyundai-creta-sx-2021',
    brand: 'Hyundai',
    model: 'Creta',
    variant: 'SX 1.5',
    year: 2021,
    km_driven: 36500,
    fuel: 'Petrol',
    transmission: 'Automatic',
    owners: 1,
    price: 1190000,
    color: 'Phantom Black',
    registration_district: 'Coimbatore (TN 66)',
    description:
      'Sample listing. Automatic compact SUV with smooth highway and city drivability.',
    photos: [
      {
        src: '/images/car-placeholder.svg',
        alt: 'Hyundai Creta SX 1.5 sample placeholder',
        label: 'Showroom View',
      },
    ],
    status: 'available',
    featured: false,
    is_sample: true,
    created_at: '2026-12-18T11:15:00Z',
  },
  {
    id: 'honda-city-vx-2018',
    brand: 'Honda',
    model: 'City',
    variant: 'VX i-VTEC',
    year: 2018,
    km_driven: 54000,
    fuel: 'Petrol',
    transmission: 'Automatic',
    owners: 1,
    price: 765000,
    color: 'Modern Steel Grey',
    registration_district: 'Coimbatore (TN 37)',
    description:
      'Sample listing. Spacious mid-size petrol sedan with CVT automatic gearbox.',
    photos: [
      {
        src: '/images/car-placeholder.svg',
        alt: 'Honda City VX i-VTEC sample placeholder',
        label: 'Showroom View',
      },
    ],
    status: 'reserved',
    featured: false,
    is_sample: true,
    created_at: '2026-12-16T09:00:00Z',
  },
  {
    id: 'tata-nexon-xz-plus-2022',
    brand: 'Tata',
    model: 'Nexon',
    variant: 'XZ+ Diesel',
    year: 2022,
    km_driven: 29000,
    fuel: 'Diesel',
    transmission: 'Manual',
    owners: 1,
    price: 925000,
    color: 'Foliage Green',
    registration_district: 'Tiruppur (TN 39)',
    description:
      'Sample listing. Diesel compact SUV with low odometer reading and single ownership.',
    photos: [
      {
        src: '/images/car-placeholder.svg',
        alt: 'Tata Nexon XZ+ Diesel sample placeholder',
        label: 'Showroom View',
      },
    ],
    status: 'available',
    featured: false,
    is_sample: true,
    created_at: '2026-12-15T16:45:00Z',
  },
  {
    id: 'toyota-innova-crysta-2017',
    brand: 'Toyota',
    model: 'Innova Crysta',
    variant: '2.4 GX',
    year: 2017,
    km_driven: 89000,
    fuel: 'Diesel',
    transmission: 'Manual',
    owners: 2,
    price: 1290000,
    color: 'Silver Metallic',
    registration_district: 'Coimbatore (TN 38)',
    description:
      'Sample listing (Sold). 7-seater diesel MPV previously sold from our Coimbatore showroom.',
    photos: [
      {
        src: '/images/car-placeholder.svg',
        alt: 'Toyota Innova Crysta 2.4 GX sample placeholder',
        label: 'Showroom View',
      },
    ],
    status: 'sold',
    featured: false,
    is_sample: true,
    created_at: '2026-12-10T10:00:00Z',
  },
]

export function getCarTitle(car) {
  if (!car) return ''
  return `${car.brand} ${car.model} ${car.variant}`.trim()
}

export function formatInrPrice(price) {
  if (typeof price !== 'number' || Number.isNaN(price)) return 'Contact for Price'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

export function formatKm(km) {
  if (typeof km !== 'number' || Number.isNaN(km)) return '—'
  return `${new Intl.NumberFormat('en-IN').format(km)} km`
}

const HERO_CAR_STORAGE_KEY = 'jp_cars_hero_car_id'

export function getStoredHeroCarId() {
  const defaultFeatured =
    CARS.find((c) => c.featured && c.status !== 'sold') || CARS[0]
  if (typeof window === 'undefined') return defaultFeatured.id
  try {
    const saved = window.localStorage.getItem(HERO_CAR_STORAGE_KEY)
    if (saved && CARS.some((car) => car.id === saved && car.status !== 'sold')) {
      return saved
    }
  } catch {
    // ignore storage errors
  }
  return defaultFeatured.id
}

export function setStoredHeroCarId(carId) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(HERO_CAR_STORAGE_KEY, carId)
  } catch {
    // ignore storage errors
  }
}
