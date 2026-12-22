import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react'

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  return reduced
}

/**
 * 3D-style curved photo ring carousel using real uploaded car photos.
 * - Curved 3D ring with depth & mirrored floor reflection
 * - Subtle logo-red (#D61F2C) & crisp white showroom lighting
 * - Backface hidden & labels shown only on front-facing active card (no mirrored text)
 * - 3-second auto-rotation (paused on drag/hover & disabled for reduced-motion)
 */
export default function HeroPhotoCarousel3D({ photos = [], carTitle }) {
  const reducedMotion = usePrefersReducedMotion()
  const count = photos.length || 1
  const stepDeg = 360 / count

  const [rotationDeg, setRotationDeg] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [radius, setRadius] = useState(250)

  const dragRef = useRef({
    active: false,
    startX: 0,
    startRot: 0,
  })

  useEffect(() => {
    const updateRadius = () => {
      const w = window.innerWidth
      if (w < 420) setRadius(148)
      else if (w < 768) setRadius(205)
      else if (w < 1200) setRadius(265)
      else setRadius(320)
    }
    updateRadius()
    window.addEventListener('resize', updateRadius)
    return () => window.removeEventListener('resize', updateRadius)
  }, [])

  useEffect(() => {
    if (reducedMotion || isDragging || isPaused || count <= 1) return
    const timer = window.setInterval(() => {
      setRotationDeg((prev) => prev - stepDeg)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [reducedMotion, isDragging, isPaused, count, stepDeg])

  const activeIndex =
    ((Math.round(-rotationDeg / stepDeg) % count) + count) % count

  const stepBy = (dir) => {
    setRotationDeg((prev) => Math.round(prev / stepDeg) * stepDeg + dir * stepDeg)
  }

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startRot: rotationDeg,
    }
    setIsDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return
    const dx = e.clientX - dragRef.current.startX
    setRotationDeg(dragRef.current.startRot + dx * 0.28)
  }

  const handlePointerEnd = () => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setIsDragging(false)
    setRotationDeg((prev) => Math.round(prev / stepDeg) * stepDeg)
  }

  return (
    <div
      className="relative flex w-full flex-col items-center select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Subtle Logo-Red & White Showroom Overhead Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/2 h-56 w-[min(92vw,680px)] -translate-x-1/2 rounded-full opacity-75 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(214,31,44,0.22) 0%, rgba(255,255,255,0.06) 45%, transparent 75%)',
        }}
      />

      {/* Interactive 3D Curved Ring Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        role="region"
        aria-label={`${carTitle} 3D photo carousel`}
        className="relative flex h-[220px] w-full cursor-grab items-center justify-center overflow-visible active:cursor-grabbing sm:h-[290px] lg:h-[340px]"
        style={{
          perspective: '1150px',
          touchAction: 'pan-y',
        }}
      >
        {/* 3D Rotating Ring */}
        <div
          className="relative h-[160px] w-[220px] sm:h-[190px] sm:w-[270px] lg:h-[220px] lg:w-[320px]"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translateZ(-${radius * 0.35}px) rotateX(-4deg) rotateY(${rotationDeg}deg)`,
            transition: isDragging
              ? 'none'
              : reducedMotion
                ? 'transform 0.15s linear'
                : 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {photos.map((photo, index) => {
            const cardAngle = index * stepDeg
            const relativeAngle =
              ((((cardAngle + rotationDeg) % 360) + 540) % 360) - 180
            const facing = Math.cos((relativeAngle * Math.PI) / 180)
            const cardOpacity = Math.max(0.25, 0.32 + facing * 0.68)
            const isFront = index === activeIndex

            return (
              <div
                key={photo.src}
                className="absolute inset-0"
                style={{
                  transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                {/* Main Real Photo Card */}
                <div
                  className={`relative h-full w-full overflow-hidden rounded-2xl border bg-[#141416] shadow-2xl transition-opacity duration-300 ${
                    isFront
                      ? 'border-[#D61F2C]/75 shadow-[0_14px_40px_rgba(214,31,44,0.22)]'
                      : 'border-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.75)]'
                  }`}
                  style={{
                    opacity: cardOpacity,
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={640}
                    height={440}
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/70 via-transparent to-white/5" />
                  {/* Show label ONLY on the front-facing active card so rotated side/back cards never show mirrored text */}
                  {isFront && (
                    <span className="pointer-events-none absolute bottom-2 left-2.5 rounded-md border border-white/15 bg-[#0A0A0B]/85 px-2 py-0.5 text-[10px] font-medium text-[#F5F5F3] backdrop-blur-sm">
                      {photo.label}
                    </span>
                  )}
                </div>

                {/* Floor Reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-full left-0 mt-2 h-16 w-full overflow-hidden rounded-2xl opacity-30"
                  style={{
                    transform: 'scaleY(-1)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 78%)',
                    maskImage:
                      'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 78%)',
                  }}
                >
                  <img
                    src={photo.src}
                    alt=""
                    draggable={false}
                    className="h-full w-full object-cover object-bottom blur-[1px]"
                  />
                </div>
              </div>
            )
          })}
        </div>

        {/* Turntable Red/White Floor Ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 h-12 w-[min(88vw,560px)] -translate-x-1/2 rounded-[100%] border border-[#D61F2C]/40 bg-gradient-to-b from-white/[0.05] to-transparent shadow-[0_0_40px_rgba(214,31,44,0.18)]"
        />
      </div>

      {/* Carousel Controls & Indicator */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-300">
        <button
          type="button"
          onClick={() => stepBy(1)}
          aria-label="Previous car angle"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-200 transition hover:border-[#D61F2C] hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {photos.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              aria-label={`View ${photo.label}`}
              onClick={() => setRotationDeg(-idx * stepDeg)}
              className={`h-2 rounded-full transition-all ${
                idx === activeIndex
                  ? 'w-6 bg-[#D61F2C] shadow-[0_0_10px_rgba(214,31,44,0.7)]'
                  : 'w-2 bg-white/25 hover:bg-white/45'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => stepBy(-1)}
          aria-label="Next car angle"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-200 transition hover:border-[#D61F2C] hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300">
          <RotateCw className="h-3 w-3 text-[#D61F2C]" />
          {reducedMotion ? 'Swipe or tap' : '3s auto-rotate • Swipe or drag'}
        </span>
      </div>
    </div>
  )
}
