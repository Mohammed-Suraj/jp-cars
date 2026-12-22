import { Handshake, RefreshCw, Landmark, ShieldCheck } from 'lucide-react'
import { DEALER_INFO } from '../data/dealerInfo'

const SERVICE_ICONS = {
  'buying-selling': Handshake,
  exchange: RefreshCw,
  finance: Landmark,
  insurance: ShieldCheck,
}

export default function ServicesSection() {
  return (
    <section
      id="services"
      className="border-t border-zinc-200 bg-[#F5F5F3] py-16 text-[#0A0A0B] sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D61F2C]">
            Our Services
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0A0A0B] sm:text-4xl">
            Complete pre-owned car services under one roof
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DEALER_INFO.services.map((service) => {
            const Icon = SERVICE_ICONS[service.id] || Handshake
            return (
              <div
                key={service.id}
                className="group rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-[#D61F2C]/40 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A0A0B] text-white transition group-hover:bg-[#D61F2C]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-base font-bold text-[#0A0A0B]">
                  {service.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                  {service.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
