'use client'

import { useEffect, useMemo, useState } from 'react'
import { Calendar, MapPin, CheckCircle2, Filter, RotateCcw, Users, Bike, Trees, Mountain } from 'lucide-react'
import { trackEvent } from '@/lib/analytics'
import { SelectField, MonthSection, EventRow, EventLink } from '@/components/EventList'
import { groupByMonth, monthKey, monthLabel } from '@/lib/months'

const DISCIPLINE_LABELS = { route: 'Route', gravel: 'Gravel', vtt: 'VTT' }
const DISCIPLINE_ICONS = { route: Bike, gravel: Trees, vtt: Mountain }
const FEDERATION_STYLES = {
  FSGT: 'bg-[#00205b] text-white',
  'FFVélo': 'bg-[#0077b6] text-white',
  UFOLEP: 'bg-indigo-700 text-white',
}
// Sorties d'exception : mêmes sélecteurs et mêmes cartes repliables que l'onglet « Autour de Toulouse »,
// pour des événements plus longs ou plus lointains, organisés par d'autres clubs (dates souvent à confirmer).
export default function ExceptionRidesClient({ events: initialEvents, bcmf }) {
  const [events, setEvents] = useState(initialEvents)
  const [month, setMonth] = useState('all')
  const [discipline, setDiscipline] = useState('all')
  const [federation, setFederation] = useState('all')
  const [montagne, setMontagne] = useState(false)

  // Sur OVH, lit directement /data/activites.json s'il a été mis à jour sans rebuild complet
  useEffect(() => {
    fetch('/data/activites.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((fresh) => {
        if (fresh && Array.isArray(fresh.randonnees)) setEvents(fresh.randonnees)
      })
      .catch(() => {})
  }, [])

  // L'ancienne ancre #cyclomontagnardes active directement le repère Montagne
  useEffect(() => {
    if (window.location.hash === '#cyclomontagnardes') setMontagne(true)
  }, [])

  const sorted = useMemo(() => [...events].sort((a, b) => a.start.localeCompare(b.start)), [events])

  const matchesPracticeAndFed = (e) => {
    if (discipline !== 'all' && !(e.disciplines || []).includes(discipline)) return false
    if (federation !== 'all') {
      if (federation === 'autre') {
        if (['FSGT', 'FFVélo', 'UFOLEP'].includes(e.federation)) return false
      } else if (e.federation !== federation) {
        return false
      }
    }
    return !montagne || e.montagne
  }

  const months = useMemo(() => {
    const keys = [...new Set(sorted.map((e) => monthKey(e.start)))]
    return keys.map((key) => ({
      key,
      count: sorted.filter((e) => monthKey(e.start) === key && matchesPracticeAndFed(e)).length,
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sorted, discipline, federation, montagne])

  const shown = sorted.filter((e) => (month === 'all' || monthKey(e.start) === month) && matchesPracticeAndFed(e))
  const total = sorted.filter(matchesPracticeAndFed).length
  const groups = groupByMonth(shown)
  const dirty = month !== 'all' || discipline !== 'all' || federation !== 'all' || montagne

  const reset = () => {
    setMonth('all')
    setDiscipline('all')
    setFederation('all')
    setMontagne(false)
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 md:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          <SelectField id="ex-month" label="Dates & période :" icon={Calendar} value={month} onChange={(e) => { setMonth(e.target.value); trackEvent('filtre_exceptions', { mois: e.target.value }) }}>
            <option value="all">Toute la saison ({total} {total > 1 ? 'sorties' : 'sortie'})</option>
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {monthLabel(m.key)} ({m.count} {m.count > 1 ? 'sorties' : 'sortie'})
              </option>
            ))}
          </SelectField>

          <SelectField id="ex-practice" label="Pratique :" icon={Filter} value={discipline} onChange={(e) => { setDiscipline(e.target.value); trackEvent('filtre_exceptions', { discipline: e.target.value }) }}>
            <option value="all">Toutes les pratiques</option>
            <option value="route">Route</option>
            <option value="gravel">Gravel</option>
            <option value="vtt">VTT</option>
          </SelectField>

          <SelectField id="ex-fed" label="Fédération :" icon={Users} value={federation} onChange={(e) => { setFederation(e.target.value); trackEvent('filtre_exceptions', { federation: e.target.value }) }}>
            <option value="all">Toutes les fédérations</option>
            <option value="FSGT">FSGT 31 (Cyclotourisme)</option>
            <option value="FFVélo">FFVélo</option>
            <option value="UFOLEP">UFOLEP</option>
            <option value="autre">Autres organisateurs</option>
          </SelectField>
        </div>

        <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm">
            <input
              type="checkbox"
              checked={montagne}
              onChange={(e) => { setMontagne(e.target.checked); trackEvent('filtre_exceptions', { montagne: e.target.checked }) }}
              className="w-4 h-4 rounded border-gray-300 accent-[#00205b] cursor-pointer"
            />
            <span className="inline-flex items-center gap-1.5 font-bold text-[#00205b]">
              <Mountain className="w-4 h-4 text-[#0077b6]" aria-hidden="true" /> Montagne uniquement
            </span>
          </label>
          <span>
            <strong className="text-[#00205b] font-bold">{shown.length}</strong> {shown.length > 1 ? 'sorties trouvées' : 'sortie trouvée'} avec ces critères
            {dirty && (
              <button type="button" onClick={reset} className="ml-3 inline-flex items-center gap-1 font-bold text-[#0077b6] hover:text-[#00205b] hover:underline cursor-pointer">
                <RotateCcw className="w-3 h-3" aria-hidden="true" /> Réinitialiser les filtres
              </button>
            )}
          </span>
        </div>
      </div>

      {montagne && bcmf}

      {groups.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-10 text-center">
          <p className="text-lg font-bold text-[#00205b]">Aucune sortie ne correspond à ces filtres</p>
        </div>
      ) : (
        <div className="space-y-10">
          {groups.map((group) => (
            <MonthSection key={group.key} month={group.key} count={group.items.length}>
              {group.items.map((e) => {
                const confirmed = e.fiabilite === 'confirmee'
                return (
                  <EventRow
                    key={e.id}
                    start={e.start}
                    end={e.end}
                    title={e.titre}
                    accent={confirmed ? 'border-l-emerald-500' : 'border-l-amber-400'}
                    open={shown.length <= 2}
                    onSummaryClick={() => trackEvent('deplier_sortie_exception', { sortie: e.titre })}
                    trailing={confirmed && <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" aria-label="Vérifié chez l'organisateur" />}
                    meta={
                      <>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" /> {e.lieu_depart}
                        </span>
                        {e.parcours && <span className="text-gray-500">· {e.parcours}</span>}
                        {FEDERATION_STYLES[e.federation] && (
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${FEDERATION_STYLES[e.federation]}`}>
                            {e.federation}
                          </span>
                        )}
                        {(e.disciplines || []).map((d) => {
                          const Icon = DISCIPLINE_ICONS[d]
                          return (
                            <span key={d} className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border bg-gray-100 text-gray-700 border-gray-200">
                              {Icon && <Icon className="w-3 h-3 text-gray-500" aria-hidden="true" />}
                              {DISCIPLINE_LABELS[d] || d}
                            </span>
                          )
                        })}
                        {e.montagne && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-900 border border-sky-200">
                            <Mountain className="w-3 h-3" aria-hidden="true" /> Montagne
                          </span>
                        )}
                      </>
                    }
                  >
                    {e.resume && <p className="text-sm text-gray-700 leading-relaxed">{e.resume}</p>}
                    {e.organisateur && (
                      <p className="text-sm text-gray-500 flex items-start gap-1.5">
                        <Users className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#0077b6]" aria-hidden="true" />
                        <span>Organisé par <strong className="text-gray-700">{e.organisateur}</strong></span>
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {confirmed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          {e.date_label} · vérifié chez l&apos;organisateur
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                          {e.date_label} · dates à vérifier auprès de l&apos;organisateur
                        </span>
                      )}
                      {e.url && <EventLink href={e.url} title={e.titre}>Site de l&apos;événement</EventLink>}
                    </div>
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
