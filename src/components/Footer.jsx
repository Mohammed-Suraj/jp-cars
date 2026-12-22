import { Phone, MessageCircle } from 'lucide-react'
import { DEALER_INFO } from '../data/dealerInfo'
import { GENERAL_WHATSAPP_MESSAGE, whatsappLink } from '../config/contact'

export default function Footer({ onNavigateSection }) {
  const links = [
    { label: 'Showroom', href: '#hero' },
    { label: 'Services', href: '#services' },
    { label: 'Cars', href: '#cars' },
    { label: 'Why Choose Us', href: '#about' },
    { label: 'Contact', href: '#visit' },
  ]

  return (
    <footer className="border-t border-white/10 bg-[#0A0A0B] pt-12 pb-24 text-[#F5F5F3] md:pb-12">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-12">
        {/* Brand & Logo */}
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <img
              src={DEALER_INFO.logo}
              alt={`${DEALER_INFO.name} logo`}
              width={103}
              height={40}
              loading="lazy"
              decoding="async"
              className="h-10 w-auto object-contain"
            />
            <div>
              <p className="text-base font-bold text-[#F5F5F3]">
                {DEALER_INFO.name}
              </p>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D61F2C]">
                {DEALER_INFO.tagline}
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-zinc-400">
            {DEALER_INFO.address.full}
          </p>
          <p className="mt-2 text-xs text-zinc-500">
            Owner: {DEALER_INFO.owner} • Est. {DEALER_INFO.established} •{' '}
            {DEALER_INFO.rating.label}
          </p>
        </div>

        {/* Navigation Links */}
        <div className="md:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Quick Links
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => {
                    if (onNavigateSection) {
                      e.preventDefault()
                      onNavigateSection(link.href)
                    }
                  }}
                  className="text-zinc-300 transition hover:text-[#D61F2C]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Phones & Hours */}
        <div className="md:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Phones &amp; Hours
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEALER_INFO.contact.phones.map((phone) => (
              <a
                key={phone.display}
                href={phone.href}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#F5F5F3] transition hover:border-[#D61F2C]"
              >
                <Phone className="h-3.5 w-3.5 text-[#D61F2C]" />
                {phone.display}
              </a>
            ))}
            <a
              href={whatsappLink(GENERAL_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D61F2C] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#b81925]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp us
            </a>
          </div>
          <div className="mt-4 space-y-1 text-xs text-zinc-400">
            {DEALER_INFO.hours.map((slot) => (
              <p key={slot.days}>
                <span className="text-zinc-300">{slot.days}:</span> {slot.time}
              </p>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-zinc-500">
            Payments: {DEALER_INFO.payments.join(', ')}
          </p>
        </div>
      </div>
    </footer>
  )
}
