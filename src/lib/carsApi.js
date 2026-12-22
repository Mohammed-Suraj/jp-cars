import { supabase, isSupabaseConfigured } from './supabase'
import { compressCarImage } from './imageCompress'

const BUCKET = 'car-photos'

export function normalizeCarRecord(row) {
  const photos = Array.isArray(row.photos)
    ? row.photos.map((p, idx) =>
        typeof p === 'string'
          ? {
              src: p,
              alt: `${row.brand} ${row.model} photo ${idx + 1}`,
              label: idx === 0 ? 'Cover' : `Angle ${idx + 1}`,
            }
          : p
      )
    : []

  return {
    ...row,
    photos,
  }
}

export function formatUpdatedAgo(isoString) {
  if (!isoString) return 'Updated recently'
  const diffMs = Date.now() - new Date(isoString).getTime()
  const days = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
  if (days === 0) return 'Updated today'
  if (days === 1) return 'Updated 1 day ago'
  return `Updated ${days} days ago`
}

export async function fetchCarsFromSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    return { cars: null, error: null }
  }
  const { data, error } = await supabase
    .from('cars')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return { cars: null, error: error.message }
  }
  return { cars: (data || []).map(normalizeCarRecord), error: null }
}

export async function uploadCarPhoto(file, carFolder = 'uploads') {
  if (!supabase) throw new Error('Supabase is not configured.')
  const compressed = await compressCarImage(file)
  const filePath = `${carFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${compressed.name}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, compressed, {
      contentType: 'image/jpeg',
      upsert: false,
    })

  if (uploadError) throw new Error(uploadError.message)

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath)
  return data.publicUrl
}

export async function createCar(payload) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase
    .from('cars')
    .insert([payload])
    .select()
    .single()
  if (error) throw new Error(error.message)
  return normalizeCarRecord(data)
}

export async function updateCar(id, payload) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase
    .from('cars')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return normalizeCarRecord(data)
}

export async function deleteCar(id) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('cars').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
