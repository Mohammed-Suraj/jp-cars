export default function HeroFallback() {
  return (
    <div
      className="pointer-events-none relative h-full w-full overflow-hidden bg-[#050B16]"
      aria-hidden="true"
    >
      {/* Ambient navy + amber showroom glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 62% 60%, rgba(245, 158, 11, 0.16), rgba(11, 21, 40, 0.72) 55%, #050B16 100%)',
        }}
      />

      {/* Static showroom car image for slow/low-end phones */}
      <img
        src="/images/hero-showroom-fallback.jpg"
        alt="JP Cars Kovai night showroom car on turntable"
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover object-center opacity-85"
      />

      {/* Bottom & left legibility vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050B16] via-[#050B16]/45 to-[#050B16]/75" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050B16]/90 via-[#050B16]/45 to-transparent" />
    </div>
  )
}
