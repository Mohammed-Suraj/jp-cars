function formatInr(price) {
  if (typeof price !== 'number') return 'Contact for Price'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

class MetaRewriter {
  constructor(meta) {
    this.meta = meta
  }
  element(el) {
    if (el.tagName === 'title') {
      el.setInnerContent(this.meta.title)
      return
    }
    const name = el.getAttribute('name')
    const prop = el.getAttribute('property')
    if (name === 'description') el.setAttribute('content', this.meta.description)
    if (prop === 'og:title') el.setAttribute('content', this.meta.title)
    if (prop === 'og:description') el.setAttribute('content', this.meta.description)
    if (prop === 'og:image') el.setAttribute('content', this.meta.image)
  }
}

export async function onRequestGet(context) {
  const { request, env, params } = context
  const assetResponse = await env.ASSETS.fetch(
    new Request(new URL('/index.html', request.url), request)
  )

  const supabaseUrl = env.VITE_SUPABASE_URL
  const supabaseKey = env.VITE_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseKey || !params.id) {
    return assetResponse
  }

  try {
    const apiUrl = `${supabaseUrl}/rest/v1/cars?id=eq.${encodeURIComponent(params.id)}&select=id,brand,model,variant,year,km_driven,fuel,transmission,price,photos&limit=1`
    const res = await fetch(apiUrl, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    })
    if (!res.ok) return assetResponse
    const rows = await res.json()
    const car = rows?.[0]
    if (!car) return assetResponse

    const carTitle = `${car.year} ${car.brand} ${car.model} ${car.variant || ''}`.trim()
    const priceText = formatInr(car.price)
    const rawPhoto = Array.isArray(car.photos) ? car.photos[0] : null
    const imageUrl =
      rawPhoto && rawPhoto.startsWith('http')
        ? rawPhoto
        : new URL(rawPhoto || '/images/car-placeholder.svg', request.url).toString()

    const meta = {
      title: `${carTitle} (${priceText}) — Sri JP Cars Kovai`,
      description: `${carTitle} • ${car.fuel} • ${car.transmission || 'Manual'} • ${priceText} at Sri JP Cars Kovai, Coimbatore.`,
      image: imageUrl,
    }

    return new HTMLRewriter()
      .on('title, meta[name="description"], meta[property^="og:"]', new MetaRewriter(meta))
      .transform(assetResponse)
  } catch {
    return assetResponse
  }
}
