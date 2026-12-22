import {
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  ExternalLink,
  Calendar,
  UserCheck,
  CreditCard,
  Star,
} from 'lucide-react'
import { DEALER_INFO } from '../data/dealerInfo'
import { GENERAL_WHATSAPP_MESSAGE, whatsappLink } from '../config/contact'

export default function HomeSections() {
  return (
    <>
      {/* Why Choose Us / About Section (Off-White) */}
      <section
        id="about"
        className="border-t border-zinc-200 bg-[#F5F5F3] py-16 text-[#0A0A0B] sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D61F2C]">
                Why Choose Us • Est. {DEALER_INFO.established}
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0A0A0B] sm:text-4xl">
                {DEALER_INFO.name} — {DEALER_INFO.tagline}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                Established in {DEALER_INFO.established} in Coimbatore and led
                by <span className="font-semibold text-[#0A0A0B]">{DEALER_INFO.owner}</span>,{' '}
                {DEALER_INFO.name} offers Buying &amp; Selling, Exchange, Finance,
                and Insurance support from our showroom in Cheran Ma Nagar.
                Visit us in person 7 days a week.
              </p>
            </div>

            {/* Factual Pillar Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <Calendar className="h-5 w-5 text-[#D61F2C]" />
                <h3 className="mt-3 text-base font-bold text-[#0A0A0B]">
                  Established {DEALER_INFO.established}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  Serving Coimbatore used car buyers for over two decades.
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <UserCheck className="h-5 w-5 text-[#D61F2C]" />
                <h3 className="mt-3 text-base font-bold text-[#0A0A0B]">
                  Owner: {DEALER_INFO.owner}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  Direct, owner-led assistance at our G N Mills showroom.
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <Star className="h-5 w-5 fill-[#D61F2C] text-[#D61F2C]" />
                <h3 className="mt-3 text-base font-bold text-[#0A0A0B]">
                  {DEALER_INFO.rating.score} / {DEALER_INFO.rating.outOf} Rating
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  {DEALER_INFO.rating.label}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <CreditCard className="h-5 w-5 text-[#D61F2C]" />
                <h3 className="mt-3 text-base font-bold text-[#0A0A0B]">
                  Flexible Payments
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  {DEALER_INFO.payments.join(', ')}.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section: Map, Call & WhatsApp buttons, Hours (Off-White) */}
      <section
        id="visit"
        className="border-t border-zinc-200 bg-white py-16 text-[#0A0A0B] sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D61F2C]">
              Contact &amp; Showroom
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0A0A0B] sm:text-4xl">
              Visit {DEALER_INFO.name} in Coimbatore
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {/* Address, Hours & Contact Buttons */}
            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
              <div className="rounded-2xl border border-zinc-200 bg-[#F5F5F3] p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A0A0B] text-white">
                    <MapPin className="h-5 w-5 text-[#D61F2C]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0A0A0B]">
                      Showroom Address
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">
                      {DEALER_INFO.address.line1}
                      <br />
                      {DEALER_INFO.address.line2}
                      <br />
                      {DEALER_INFO.address.city}
                    </p>
                    <a
                      href={DEALER_INFO.address.mapsQuery}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D61F2C] transition hover:underline"
                    >
                      Open in Google Maps
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-[#F5F5F3] p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A0A0B] text-white">
                    <Clock className="h-5 w-5 text-[#D61F2C]" />
                  </div>
                  <div className="w-full">
                    <h3 className="text-base font-bold text-[#0A0A0B]">
                      Showroom Hours
                    </h3>
                    <dl className="mt-2.5 space-y-2 text-sm">
                      {DEALER_INFO.hours.map((slot) => (
                        <div
                          key={slot.days}
                          className="flex items-center justify-between gap-4 border-b border-zinc-200 pb-2 last:border-b-0 last:pb-0"
                        >
                          <dt className="text-zinc-600">{slot.days}</dt>
                          <dd className="font-semibold text-[#0A0A0B]">
                            {slot.time}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                {/* Call & WhatsApp Buttons */}
                <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                  {DEALER_INFO.contact.phones.map((phone) => (
                    <a
                      key={phone.display}
                      href={phone.href}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0A0A0B] transition hover:border-[#D61F2C]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#D61F2C]" />
                      {phone.display}
                    </a>
                  ))}
                  <a
                    href={whatsappLink(GENERAL_WHATSAPP_MESSAGE)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D61F2C] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#b81925]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp us
                  </a>
                </div>
              </div>
            </div>

            {/* Embedded Map */}
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-[#F5F5F3] lg:col-span-6">
              <iframe
                title="Sri JP Cars Kovai Showroom Map"
                src={DEALER_INFO.address.mapsEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-72 w-full border-0 sm:h-80 lg:h-full lg:min-h-[340px]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
