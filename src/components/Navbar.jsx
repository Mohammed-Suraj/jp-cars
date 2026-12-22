import { useState } from 'react'
import { Menu, X, Phone } from 'lucide-react'
import { DEALER_INFO } from '../data/dealerInfo'

export default function Navbar({ onNavigateSection }) {
  const [open, setOpen] = useState(false)

  const navLinks = [
    { label: 'Showroom', href: '#hero' },
    { label: 'Services', href: '#services' },
    { label: 'Cars', href: '#cars' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#visit' },
  ]

  const handleLinkClick = (e, href) => {
    setOpen(false)
    if (onNavigateSection) {
      e.preventDefault()
      onNavigateSection(href)
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0A0A0B]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Brand with /logo.png */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, '#hero')}
          className="flex min-h-[44px] items-center gap-2.5"
        >
          <img
            src={DEALER_INFO.logo}
            alt={`${DEALER_INFO.name} logo`}
            width={103}
            height={40}
            className="h-9 w-auto object-contain sm:h-10"
          />
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-[#F5F5F3] sm:text-base">
              {DEALER_INFO.name}
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#D61F2C]">
              {DEALER_INFO.tagline}
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-zinc-300 transition hover:text-white"
            >
              {item.label}
            </a>
          ))}
          <a
            href={DEALER_INFO.contact.phoneHref}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D61F2C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#b81925]"
          >
            <Phone className="h-3.5 w-3.5" />
            {DEALER_INFO.contact.phones[0].display}
          </a>
        </nav>

        {/* Mobile Actions: Visible Call Button + Hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href={DEALER_INFO.contact.phoneHref}
            aria-label="Call showroom"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#D61F2C] px-3 py-2 text-xs font-semibold text-white"
          >
            <Phone className="h-3.5 w-3.5" />
            Call
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-zinc-200"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-white/10 bg-[#0A0A0B]/98 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-base font-medium text-zinc-200 hover:bg-white/5"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-3">
              {DEALER_INFO.contact.phones.map((phone) => (
                <a
                  key={phone.display}
                  href={phone.href}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#D61F2C] px-3 py-2.5 text-xs font-semibold text-white"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {phone.display}
                </a>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
