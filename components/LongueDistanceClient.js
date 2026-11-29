'use client'

import { useState } from 'react'
import { Calendar, MapPin, Route, Compass, RotateCcw, Timer, Users } from 'lucide-react'
import { trackEvent } from '@/lib/analytics'
import { SelectField, MonthSection, EventRow, EventLink } from '@/components/EventList'
import { groupByMonth, monthKey, monthLabel } from '@/lib/months'
import data from '@/data/longue-distance.json'

const { delais, organisateurs, brevets, departs } = data

const ZONES = { toulouse: 'Proche de Toulouse', 'sud-ouest': 'Sud-ouest', 'plus-loin': 'Plus loin' }
const ORGANISATEURS = Object.fromEntries(organisateurs.map((o) => [o.id, o]))

const BREVETS = Object.entries(brevets)
  .flatMap(([distance, dates]) =>
    Object.entries(dates).map(([id, start]) => ({ id: `${distance}-${id}`, start, distance, organisateur: ORGANISATEURS[id] })),
  )
  .sort((a, b) => a.start.localeCompare(b.start) || a.distance - b.distance)

// Calendrier des BRM : mêmes sélecteurs et mêmes cartes repliables que « Sorties d'exception ».
export default function LongueDistanceClient() {
  const [distance, setDistance] = useState('all')
  const [month, setMonth] = useState('all')
  const [zone, setZone] = useState('all')

  const matches = (b) => (distance === 'all' || b.distance === distance) && (zone === 'all' || b.organisateur.zone === zone)
  const months = [...new Set(BREVETS.map((b) => monthKey(b.start)))]
  const total = BREVETS.filter(matches).length
  const shown = BREVETS.filter((b) => matches(b) && (month === 'all' || monthKey(b.start) === month))
  const dirty = distance !== 'all' || month !== 'all' || zone !== 'all'

  const filter = (setter, name) => (e) => {
    setter(e.target.value)
    trackEvent('filtre_brm', { [name]: e.target.value })
  }

  const reset = () => {
    setDistance('all')
    setMonth('all')
    setZone('all')
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 md:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          <SelectField id="brm-distance" label="Distance :" icon={Route} value={distance} onChange={filter(setDistance, 'distance')}>
            <option value="all">Toutes les distances</option>
            {Object.keys(delais).map((d) => (
              <option key={d} value={d}>BRM {d} km</option>
            ))}
          </SelectField>

          <SelectField id="brm-month" label="Dates & période :" icon={Calendar} value={month} onChange={filter(setMonth, 'mois')}>
            <option value="all">Toute la saison ({total} {total > 1 ? 'brevets' : 'brevet'})</option>
            {months.map((key) => {
              const count = BREVETS.filter((b) => monthKey(b.start) === key && matches(b)).length
              return (
                <option key={key} value={key}>
                  {monthLabel(key)} ({count} {count > 1 ? 'brevets' : 'brevet'})
                </option>
              )
            })}
          </SelectField>

          <SelectField id="brm-zone" label="Secteur :" icon={Compass} value={zone} onChange={filter(setZone, 'secteur')}>
            <option value="all">Tous les secteurs</option>
            {Object.entries(ZONES).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </SelectField>
        </div>

        <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-end gap-3 text-xs text-gray-500">
          <span>
            <strong className="text-[#00205b] font-bold">{shown.length}</strong> {shown.length > 1 ? 'brevets trouvés' : 'brevet trouvé'} avec ces critères
            {dirty && (
              <button type="button" onClick={reset} className="ml-3 inline-flex items-center gap-1 font-bold text-[#0077b6] hover:text-[#00205b] hover:underline cursor-pointer">
                <RotateCcw className="w-3 h-3" aria-hidden="true" /> Réinitialiser les filtres
              </button>
            )}
          </span>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-10 text-center">
          <p className="text-lg font-bold text-[#00205b]">Aucun brevet ne correspond à ces filtres</p>
        </div>
      ) : (
        <div className="space-y-10">
          {groupByMonth(shown).map((group) => (
            <MonthSection key={group.key} month={group.key} count={group.items.length} noun={['brevet', 'brevets']}>
              {group.items.map((b) => {
                const o = b.organisateur
                const title = `BRM ${b.distance} km · ${o.ville} (${o.dep})`
                return (
                  <EventRow
                    key={b.id}
                    start={b.start}
                    end={b.start}
                    title={title}
                    accent="border-l-[#00b5e2]"
                    open={shown.length <= 2}
                    onSummaryClick={() => trackEvent('deplier_brm', { brevet: title })}
                    meta={
                      <>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" /> {ZONES[o.zone]}
                        </span>
                        {departs[b.id] && <span className="font-bold text-[#00205b]">· {departs[b.id]}</span>}
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border bg-gray-100 text-gray-700 border-gray-200">
                          <Timer className="w-3 h-3 text-gray-500" aria-hidden="true" /> Délai {delais[b.distance]}
                        </span>
                      </>
                    }
                  >
                    <p className="text-sm text-gray-500 flex items-start gap-1.5">
                      <Users className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#0077b6]" aria-hidden="true" />
                      <span>Organisé par <strong className="text-gray-700">{o.club}</strong></span>
                    </p>
                    <EventLink href={o.url} title={title}>Site de l&apos;organisateur</EventLink>
                  </EventRow>
                )
              })}
            </MonthSection>
          ))}
        </div>
      )}
    </div>
  )
}
