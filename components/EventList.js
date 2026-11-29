'use client'

// Briques communes aux listes d'événements de la page Sorties (« Sorties d'exception », « Longue distance ») :
// sélecteur de filtre, bandeau de mois et carte repliable.
import { Calendar, ChevronDown, ExternalLink } from 'lucide-react'
import { monthLabel } from '@/lib/months'

const SELECT_CLASS =
  'w-full appearance-none bg-gray-50/80 hover:bg-white focus:bg-white border border-gray-300 hover:border-gray-400 focus:border-[#00205b] focus:ring-2 focus:ring-[#00205b]/20 rounded-md py-2.5 pl-3.5 pr-10 text-xs sm:text-sm font-bold text-gray-800 shadow-xs transition-all cursor-pointer'

const MOIS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

export function SelectField({ id, label, icon: Icon, value, onChange, children }) {
  return (
    <div>
      <label htmlFor={id} className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5 text-[#0077b6]" aria-hidden="true" /> {label}
      </label>
      <div className="relative">
        <select id={id} value={value} onChange={onChange} className={SELECT_CLASS}>
          {children}
        </select>
        <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
      </div>
    </div>
  )
}

export function MonthSection({ month, count, noun = ['sortie', 'sorties'], children }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#00205b] text-white text-sm font-bold rounded-sm shadow-xs capitalize">
          <Calendar className="w-4 h-4 text-[#00b5e2]" aria-hidden="true" />
          {monthLabel(month)}
        </span>
        <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
          {count} {count > 1 ? noun[1] : noun[0]}
        </span>
        <div className="flex-1 h-px bg-gray-200" aria-hidden="true" />
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

// Carte repliable : bloc date à gauche, titre et repères (`meta`), détail dans `children`.
export function EventRow({ start, end, title, meta, accent, trailing, open, onSummaryClick, children }) {
  const d1 = Number(start.slice(8, 10))
  const d2 = Number(end.slice(8, 10))
  return (
    <details
      open={open}
      className={`group bg-white rounded-lg shadow-sm border border-gray-200 border-l-4 ${accent} transition-shadow hover:shadow-md overflow-hidden`}
    >
      <summary
        onClick={onSummaryClick}
        className="flex items-center gap-3 sm:gap-4 cursor-pointer list-none px-4 sm:px-5 py-3.5 [&::-webkit-details-marker]:hidden hover:bg-gray-50/70"
      >
        <span className="w-12 sm:w-14 flex-shrink-0 text-center leading-tight">
          <span className="display block text-xl font-bold text-[#00205b]">{d1 === d2 ? d1 : `${d1}-${d2}`}</span>
          <span className="block text-[11px] font-bold uppercase text-gray-500">{MOIS_FR[Number(start.slice(5, 7)) - 1]}</span>
        </span>
        <span className="min-w-0 flex-1">
          <h3 className="text-base sm:text-lg font-bold text-[#00205b] leading-snug">{title}</h3>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-gray-600 mt-0.5">{meta}</span>
        </span>
        {trailing}
        <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="p-5 sm:p-6 space-y-3 border-t border-gray-100">{children}</div>
    </details>
  )
}

export function EventLink({ href, title, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-umami-event="clic_evenement_externe"
      data-umami-event-titre={title}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gray-100 hover:bg-[#00205b] text-[#00205b] hover:text-white text-xs font-bold rounded-sm transition-colors"
    >
      {children} <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
    </a>
  )
}
