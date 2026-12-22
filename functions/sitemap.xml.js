export async function onRequestGet(context) {
  const { request, env } = context
  const origin = new URL(request.url).origin

  const urls = [
    { loc: `${origin}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${origin}/cars`, priority: '0.9', changefreq: 'daily' },
  ]

  const supabaseUrl = env.VITE_SUPABASE_URL
  const supabaseKey = env.VITE_SUPABASE_ANON_KEY

  if (supabaseUrl && supabaseKey) {
    try {
      const apiUrl = `${supabaseUrl}/rest/v1/cars?status=neq.sold&select=id,updated_at,created_at&order=updated_at.desc`
      const res = await fetch(apiUrl, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      })
      if (res.ok) {
        const rows = await res.json()
        for (const car of rows || []) {
          urls.push({
            loc: `${origin}/cars/${encodeURIComponent(car.id)}`,
            lastmod: (car.updated_at || car.created_at || '').slice(0, 10),
            priority: '0.8',
            changefreq: 'daily',
          })
        }
      }
    } catch {
      // fallback to static URLs above
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  })
}
