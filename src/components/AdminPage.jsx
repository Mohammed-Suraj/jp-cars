import { useEffect, useState } from 'react'
import {
  LogOut,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  Star,
  CheckCircle2,
  Upload,
  Lock,
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import {
  createCar,
  deleteCar,
  formatUpdatedAgo,
  updateCar,
  uploadCarPhoto,
} from '../lib/carsApi'
import {
  CAR_PLACEHOLDER_PHOTO,
  formatInrPrice,
  getCarTitle,
} from '../data/cars'

const EMPTY_FORM = {
  brand: '',
  model: '',
  variant: '',
  year: new Date().getFullYear(),
  km_driven: '',
  price: '',
  fuel: 'Petrol',
  transmission: 'Manual',
  owners: 1,
  color: '',
  registration_district: '',
  description: '',
  photos: [],
  status: 'available',
  featured: false,
}

export default function AdminPage({ cars, onRefreshCars, onExitAdmin }) {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  const [mode, setMode] = useState('list') // 'list' | 'form' | 'saved'
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [moreOpen, setMoreOpen] = useState(false)
  const [uploadingPhotos, setUploadingPhotos] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [savedMessage, setSavedMessage] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [actionBusyId, setActionBusyId] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null)
      setAuthLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => listener?.subscription?.unsubscribe()
  }, [])

  const featuredCount = cars.filter(
    (c) => c.featured && c.id !== editingId
  ).length

  const handleLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    if (!supabase) {
      setAuthError('Supabase environment variables are not configured.')
      return
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) setAuthError(error.message)
  }

  const handleLogout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setMode('list')
  }

  const openAddForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setMoreOpen(false)
    setFormError('')
    setMode('form')
  }

  const openEditForm = (car) => {
    setEditingId(car.id)
    setForm({
      brand: car.brand || '',
      model: car.model || '',
      variant: car.variant || '',
      year: car.year || new Date().getFullYear(),
      km_driven: car.km_driven ?? '',
      price: car.price ?? '',
      fuel: car.fuel || 'Petrol',
      transmission: car.transmission || 'Manual',
      owners: car.owners || 1,
      color: car.color || '',
      registration_district: car.registration_district || '',
      description: car.description || '',
      photos: (car.photos || []).map((p) => (typeof p === 'string' ? p : p.src)),
      status: car.status || 'available',
      featured: Boolean(car.featured),
    })
    setMoreOpen(false)
    setFormError('')
    setMode('form')
  }

  const handlePhotoSelect = async (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setFormError('')
    setUploadingPhotos(true)
    try {
      const uploadedUrls = []
      for (const file of files) {
        const url = await uploadCarPhoto(file, 'cars')
        uploadedUrls.push(url)
      }
      setForm((prev) => ({
        ...prev,
        photos: [...prev.photos, ...uploadedUrls],
      }))
    } catch (err) {
      setFormError(err.message || 'Photo upload failed.')
    } finally {
      setUploadingPhotos(false)
      e.target.value = ''
    }
  }

  const movePhoto = (index, dir) => {
    const nextIdx = index + dir
    if (nextIdx < 0 || nextIdx >= form.photos.length) return
    const copy = [...form.photos]
    const [moved] = copy.splice(index, 1)
    copy.splice(nextIdx, 0, moved)
    setForm((prev) => ({ ...prev, photos: copy }))
  }

  const setCoverPhoto = (index) => {
    if (index === 0) return
    const copy = [...form.photos]
    const [chosen] = copy.splice(index, 1)
    copy.unshift(chosen)
    setForm((prev) => ({ ...prev, photos: copy }))
  }

  const removePhoto = (index) => {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }))
  }

  const handleSubmitCar = async (e) => {
    e.preventDefault()
    setFormError('')

    if (form.photos.length === 0) {
      setFormError('Please upload at least 1 car photo.')
      return
    }
    if (form.featured && featuredCount >= 5) {
      setFormError('Maximum 5 hero cars allowed. Unfeature another car first.')
      return
    }

    const payload = {
      brand: form.brand.trim(),
      model: form.model.trim(),
      variant: form.variant.trim(),
      year: Number(form.year),
      km_driven: Number(form.km_driven),
      price: Number(form.price),
      fuel: form.fuel,
      transmission: form.transmission,
      owners: Number(form.owners) || 1,
      color: form.color.trim(),
      registration_district: form.registration_district.trim(),
      description: form.description.trim(),
      photos: form.photos,
      status: form.status,
      featured: Boolean(form.featured),
    }

    setSaving(true)
    try {
      if (editingId) {
        await updateCar(editingId, payload)
        setSavedMessage('Car updated')
      } else {
        await createCar(payload)
        setSavedMessage('Car added')
      }
      await onRefreshCars()
      setMode('saved')
    } catch (err) {
      setFormError(err.message || 'Could not save car.')
    } finally {
      setSaving(false)
    }
  }

  const handleQuickStatus = async (car, nextStatus) => {
    setActionBusyId(car.id)
    try {
      await updateCar(car.id, { status: nextStatus })
      await onRefreshCars()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setActionBusyId(null)
    }
  }

  const handleConfirmDelete = async (carId) => {
    setActionBusyId(carId)
    try {
      await deleteCar(carId)
      setConfirmDeleteId(null)
      await onRefreshCars()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setActionBusyId(null)
    }
  }

  if (authLoading) {
    return (
      <section className="min-h-dvh bg-[#0A0A0B] pt-28 pb-16 text-center text-base text-zinc-400">
        Checking admin session...
      </section>
    )
  }

  // Protected Login View
  if (!session) {
    return (
      <section className="min-h-dvh bg-[#0A0A0B] px-4 pt-28 pb-16 text-[#F5F5F3]">
        <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-[#141416] p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D61F2C]/15 text-[#D61F2C]">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold">Admin Login</h1>
              <p className="text-xs text-zinc-400">Sri JP Cars Kovai</p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div className="mt-4 rounded-xl border border-[#D61F2C]/40 bg-[#D61F2C]/10 p-3 text-xs text-zinc-200">
              Add <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> to enable
              login and database writes.
            </div>
          )}

          {authError && (
            <div className="mt-4 rounded-xl border border-[#D61F2C]/50 bg-[#D61F2C]/15 p-3 text-xs text-white">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@jpcarskovai.com"
                className="mt-1 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-white outline-none focus:border-[#D61F2C]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-white outline-none focus:border-[#D61F2C]"
              />
            </div>

            <button
              type="submit"
              disabled={!isSupabaseConfigured}
              className="min-h-[48px] w-full rounded-xl bg-[#D61F2C] py-3 text-base font-semibold text-white transition hover:bg-[#b81925] disabled:opacity-50"
            >
              Sign In
            </button>
          </form>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-4 w-full text-center text-xs text-zinc-400 hover:text-white"
          >
            ← Back to public website
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-dvh bg-[#0A0A0B] pt-24 pb-24 text-[#F5F5F3]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Top Admin Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D61F2C]">
              Admin Panel
            </p>
            <h1 className="text-xl font-bold sm:text-2xl">
              Manage Showroom Cars
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode !== 'form' && (
              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D61F2C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#b81925]"
              >
                <Plus className="h-4 w-4" />
                Add car
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-[#D61F2C]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Post-Save Success Screen */}
        {mode === 'saved' && (
          <div className="mt-8 rounded-2xl border border-white/15 bg-[#141416] p-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#D61F2C]" />
            <h2 className="mt-3 text-xl font-bold">{savedMessage}</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Your showroom inventory has been updated.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D61F2C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#b81925]"
              >
                <Plus className="h-4 w-4" />
                Add another
              </button>
              <button
                type="button"
                onClick={() => setMode('list')}
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:border-[#D61F2C]"
              >
                View all cars
              </button>
            </div>
          </div>
        )}

        {/* Add / Edit Form (Mobile-First) */}
        {mode === 'form' && (
          <form
            onSubmit={handleSubmitCar}
            className="mt-6 space-y-5 rounded-2xl border border-white/10 bg-[#141416] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingId ? 'Edit Car' : 'Add Car'}
              </h2>
              <button
                type="button"
                onClick={() => setMode('list')}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
            </div>

            {formError && (
              <div className="rounded-xl border border-[#D61F2C]/50 bg-[#D61F2C]/15 p-3 text-xs text-white">
                {formError}
              </div>
            )}

            {/* Required Photos Upload */}
            <div>
              <label className="block text-xs font-semibold text-zinc-200">
                Photos (Required — Camera or Gallery, max 5 MB each)
              </label>
              <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/25 bg-[#0A0A0B] px-4 py-4 text-xs font-semibold text-zinc-200 hover:border-[#D61F2C]">
                <Upload className="h-4 w-4 text-[#D61F2C]" />
                {uploadingPhotos
                  ? 'Compressing & uploading...'
                  : 'Tap to add photos'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoSelect}
                  disabled={uploadingPhotos}
                  className="hidden"
                />
              </label>

              {form.photos.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {form.photos.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="overflow-hidden rounded-xl border border-white/15 bg-[#0A0A0B]"
                    >
                      <div className="relative aspect-[4/3]">
                        <img
                          src={url}
                          alt={`Upload ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute top-1.5 left-1.5 rounded bg-[#D61F2C] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            Cover
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-1 p-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move photo left"
                          className="rounded p-1 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => setCoverPhoto(idx)}
                            className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-zinc-200 hover:bg-white/10"
                          >
                            Set Cover
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removePhoto(idx)}
                          className="rounded px-1.5 py-0.5 text-[10px] text-[#D61F2C] hover:bg-white/10"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, 1)}
                          disabled={idx === form.photos.length - 1}
                          aria-label="Move photo right"
                          className="rounded p-1 text-zinc-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Required Fields */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Brand *
                </label>
                <input
                  type="text"
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="e.g. Renault"
                  className="mt-1 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-white outline-none focus:border-[#D61F2C]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300">
                  Model *
                </label>
                <input
                  type="text"
                  required
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                  placeholder="e.g. Duster"
                  className="mt-1 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-white outline-none focus:border-[#D61F2C]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300">
                  Year *
                </label>
                <input
                  type="number"
                  required
                  min={1990}
                  max={2035}
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="mt-1 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-white outline-none focus:border-[#D61F2C]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300">
                  KM Driven *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.km_driven}
                  onChange={(e) =>
                    setForm({ ...form, km_driven: e.target.value })
                  }
                  placeholder="e.g. 68000"
                  className="mt-1 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-white outline-none focus:border-[#D61F2C]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="e.g. 495000"
                  className="mt-1 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-white outline-none focus:border-[#D61F2C]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300">
                  Fuel *
                </label>
                <select
                  value={form.fuel}
                  onChange={(e) => setForm({ ...form, fuel: e.target.value })}
                  className="mt-1 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-white outline-none focus:border-[#D61F2C]"
                >
                  <option>Petrol</option>
                  <option>Diesel</option>
                  <option>CNG</option>
                  <option>Electric</option>
                  <option>Hybrid</option>
                </select>
              </div>
            </div>

            {/* Show in Hero Toggle (max 5) */}
            <label className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0A0A0B] px-4 py-3 text-sm">
              <div>
                <span className="font-semibold text-white">Show in hero</span>
                <p className="text-xs text-zinc-400">
                  Featured in Home 3D carousel ({featuredCount}/5 used)
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.featured}
                disabled={!form.featured && featuredCount >= 5}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
                className="h-4 w-4 accent-[#D61F2C]"
              />
            </label>

            {/* Collapsed Optional "More details" Section */}
            <div className="rounded-xl border border-white/10 bg-[#0A0A0B]">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3 text-xs font-semibold text-zinc-200"
              >
                <span>More details (optional)</span>
                {moreOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {moreOpen && (
                <div className="grid gap-3 border-t border-white/10 p-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-zinc-400">
                      Variant
                    </label>
                    <input
                      type="text"
                      value={form.variant}
                      onChange={(e) =>
                        setForm({ ...form, variant: e.target.value })
                      }
                      placeholder="e.g. RxE dCi"
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#141416] px-3 py-2 text-sm text-white outline-none focus:border-[#D61F2C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">
                      Transmission
                    </label>
                    <select
                      value={form.transmission}
                      onChange={(e) =>
                        setForm({ ...form, transmission: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#141416] px-3 py-2 text-sm text-white outline-none focus:border-[#D61F2C]"
                    >
                      <option>Manual</option>
                      <option>Automatic</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">
                      Owners
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={form.owners}
                      onChange={(e) =>
                        setForm({ ...form, owners: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#141416] px-3 py-2 text-sm text-white outline-none focus:border-[#D61F2C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Color</label>
                    <input
                      type="text"
                      value={form.color}
                      onChange={(e) =>
                        setForm({ ...form, color: e.target.value })
                      }
                      placeholder="e.g. Woodland Brown"
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#141416] px-3 py-2 text-sm text-white outline-none focus:border-[#D61F2C]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-zinc-400">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      placeholder="Condition notes for buyers..."
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#141416] px-3 py-2 text-sm text-white outline-none focus:border-[#D61F2C]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Always-visible Sticky Save Bar */}
            <div className="sticky bottom-3 z-30 rounded-2xl border border-white/15 bg-[#0A0A0B]/95 p-3 backdrop-blur-md">
              <button
                type="submit"
                disabled={saving || uploadingPhotos}
                className="min-h-[48px] w-full rounded-xl bg-[#D61F2C] py-3.5 text-base font-semibold text-white hover:bg-[#b81925] disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Save Car'}
              </button>
            </div>
          </form>
        )}

        {/* Admin Cars List */}
        {mode === 'list' && (
          <div className="mt-6 space-y-3">
            {cars.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141416] p-8 text-center text-sm text-zinc-400">
                No cars in the database yet. Tap <strong>Add car</strong> to
                upload your first car.
              </div>
            ) : (
              cars.map((car) => {
                const title = getCarTitle(car)
                const thumb = car.photos?.[0]?.src || CAR_PLACEHOLDER_PHOTO
                const busy = actionBusyId === car.id

                return (
                  <div
                    key={car.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#141416] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={thumb}
                        alt={title}
                        onError={(e) => {
                          e.currentTarget.src = CAR_PLACEHOLDER_PHOTO
                        }}
                        className="h-16 w-24 shrink-0 rounded-xl object-cover bg-[#0A0A0B]"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-white sm:text-base">
                            {title} ({car.year})
                          </h3>
                          {car.featured && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#D61F2C]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#D61F2C]">
                              <Star className="h-2.5 w-2.5 fill-[#D61F2C]" />
                              Hero
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-semibold text-zinc-200">
                          {formatInrPrice(car.price)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-400">
                          Status:{' '}
                          <span className="font-semibold uppercase text-zinc-200">
                            {car.status}
                          </span>{' '}
                          • {formatUpdatedAgo(car.updated_at || car.created_at)}
                        </p>
                      </div>
                    </div>

                    {/* One-tap Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => openEditForm(car)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#D61F2C]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleQuickStatus(
                            car,
                            car.status === 'reserved' ? 'available' : 'reserved'
                          )
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          car.status === 'reserved'
                            ? 'bg-white text-[#0A0A0B]'
                            : 'border border-white/15 bg-white/5 text-zinc-200 hover:border-white'
                        }`}
                      >
                        Reserved
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleQuickStatus(
                            car,
                            car.status === 'sold' ? 'available' : 'sold'
                          )
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          car.status === 'sold'
                            ? 'bg-zinc-600 text-white'
                            : 'border border-white/15 bg-white/5 text-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        Sold
                      </button>

                      {confirmDeleteId === car.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleConfirmDelete(car.id)}
                            className="rounded-lg bg-[#D61F2C] px-2.5 py-1.5 text-xs font-semibold text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-zinc-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmDeleteId(car.id)}
                          aria-label={`Delete ${title}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D61F2C]/40 bg-[#D61F2C]/10 px-3 py-1.5 text-xs font-semibold text-[#D61F2C] hover:bg-[#D61F2C] hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>
    </section>
  )
}
