import Image from 'next/image'
import { Map, MapPin, ExternalLink, MessageCircle, InfinityIcon, ChevronDown } from 'lucide-react'
import SectionTitle from '@/components/SectionTitle'
import LongueDistanceClient from '@/components/LongueDistanceClient'
import { EventRow, EventLink, MonthSection } from '@/components/EventList'
import { groupByMonth } from '@/lib/months'
import data from '@/data/longue-distance.json'

const CARD = 'bg-white rounded-lg shadow-sm p-6 md:p-8 border-l-4 border-[#00b5e2]'
const BUTTON = 'inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-[#00205b] rounded-sm hover:bg-gray-200 transition-colors text-sm font-bold'
const H3 = 'display text-3xl font-bold text-[#00205b]'

const CHIFFRES = [
  ['1 230 km', 'de Paris à Brest et retour'],
  ['11 000 m', 'de dénivelé positif'],
  ['80-90 h', 'de délai, selon la vague'],
  ['8 000', 'participants'],
  ['70', 'pays'],
]

const DATES_CLES = [
  ['1er nov. 2025 – 31 oct. 2026', 'BRM facultatifs : le plus long validé avance l’ouverture de la pré-inscription.'],
  ['16 janv. – 27 mars 2027', 'Ouverture des pré-inscriptions (facultatives, 50 €), pour choisir sa vague de départ. Sans BRM en 2026 : le 27 mars.'],
  ['1er nov. 2026 – 30 juin 2027', 'Série des 4 BRM qualificatifs (200, 300, 400 et 600 km), obligatoire.'],
  ['29 mai – 4 juil. 2027', 'Inscriptions définitives, avec au moins 3 des 4 BRM déjà validés.'],
]

const ZONES = [
  ['toulouse', 'Proche de Toulouse'],
  ['sud-ouest', 'Un peu plus loin dans le sud-ouest'],
  ['plus-loin', 'Pour découvrir de nouvelles routes'],
]

const CARTES_DIAGONALES = [
  ['/images/diagonales-france.png', 1100, 850, 'Carte des neuf Diagonales de France entre Dunkerque, Strasbourg, Menton, Perpignan, Hendaye et Brest, avec distances et délais'],
  ['/images/euro-diagonales.png', 820, 790, 'Carte des Euro-diagonales vers Copenhague, Budapest, Bari, Malaga, Lisbonne et Inverness, avec distances et délais'],
]

// Vue « Longue distance » : Paris-Brest-Paris, brevets (BRM) qualificatifs et voyages au long cours.
// Organisés par d'autres clubs ; des membres du TOAC Cyclo y participent.
export default function LongueDistance() {
  const evenements = groupByMonth(data.evenements)

  return (
    <>
      <SectionTitle
        icon={Map}
        eyebrow="Brevets et grands raids"
        title="Longue distance"
        text="En 2027, la longue distance s’articule autour du mythique Paris-Brest-Paris et des 4 brevets qui y mènent. Mais les adeptes de voyages au long cours trouveront aussi leur bonheur sur d’autres événements."
      />

      <section className="space-y-4" aria-labelledby="pbp">
        <h3 id="pbp" className={H3}>Paris-Brest-Paris 2027 : du 22 au 26 août</h3>
        <div className={CARD}>
          <p className="text-gray-600 leading-relaxed">
            Paris-Brest-Paris Randonneur est l’épreuve de cyclisme longue distance la plus ancienne au monde. Courue pour la première fois en 1891, c’est depuis 1931 une épreuve sportive non compétitive ouverte à tous. Elle a lieu tous les 4 ans : sa 21ème édition, organisée par l’Audax Club Parisien, se tiendra en août 2027. Plusieurs membres du TOAC Cyclo envisagent d’y participer !
          </p>
          <ul className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-4 border-y border-gray-100 py-5">
            {CHIFFRES.map(([valeur, libelle]) => (
              <li key={libelle} className="text-center">
                <span className="display block text-3xl font-bold text-[#00205b]">{valeur}</span>
                <span className="block text-xs text-gray-500">{libelle}</span>
              </li>
            ))}
          </ul>
          <h4 className="font-bold text-[#00205b] mt-6 mb-3">Les dates clés de l’inscription</h4>
          <ol className="space-y-3">
            {DATES_CLES.map(([dates, texte]) => (
              <li key={dates} className="grid sm:grid-cols-[13rem_1fr] gap-x-4 border-l-2 border-[#00b5e2] pl-4 text-sm">
                <strong className="text-[#00205b]">{dates}</strong>
                <span className="text-gray-600 leading-relaxed">{texte}</span>
              </li>
            ))}
          </ol>
          <a href="https://www.paris-brest-paris.org/" target="_blank" rel="noopener noreferrer" className={`mt-6 ${BUTTON}`}>
            <ExternalLink className="w-4 h-4" aria-hidden="true" /> Site officiel de Paris-Brest-Paris
          </a>
          <p className="text-xs text-gray-500 mt-3">Infos à vérifier sur le site officiel de l’événement avant de vous inscrire.</p>
        </div>
      </section>

      <section className="mt-16 space-y-4" aria-labelledby="brm">
        <h3 id="brm" className={H3}>Les BRM, en route vers Paris-Brest-Paris</h3>
        <div className={CARD}>
          <p className="text-gray-600 leading-relaxed mb-4">
            Les Brevets des Randonneurs Mondiaux (BRM) sont organisés tous les ans partout dans le monde pour accompagner les randonneurs dans la longue distance. En 2027, ils sont à la fois le pré-requis et la rampe de lancement de Paris-Brest-Paris.
          </p>
          <ul className="text-gray-600 leading-relaxed text-sm space-y-2">
            <li><strong>4 brevets à valider dans les délais :</strong> 200 km (13h30), 300 km (20h00), 400 km (27h00) et 600 km (40h00).</li>
            <li><strong>Médaille Super Randonneur :</strong> la section pourra se charger de la commander pour les membres qui valideront ces quatre brevets.</li>
          </ul>
          <a href="https://www.audax-club-parisien.com/organisation/brm-monde/#calendrier-BRM" target="_blank" rel="noopener noreferrer" className={`mt-4 ${BUTTON}`}>
            <ExternalLink className="w-4 h-4" aria-hidden="true" /> Carte et calendrier de l’Audax Club Parisien
          </a>
        </div>
        <div className="bg-sky-50 border border-sky-200 rounded-lg p-5 flex gap-3 text-sm text-sky-900">
          <MessageCircle className="w-5 h-5 flex-shrink-0 text-[#0077b6]" aria-hidden="true" />
          <p className="leading-relaxed">
            Le groupe WhatsApp « TOACyclo Longue Distance » permet d’échanger et de coordonner notre participation à chaque étape vers Paris-Brest-Paris 2027.
          </p>
        </div>

        <p className="text-gray-600 pt-4">Pour préparer la saison ensemble, voici les dates des organisations sélectionnées par la section.</p>
        <LongueDistanceClient />

        <details className="group bg-white rounded-lg border border-gray-100 shadow-sm">
          <summary className="flex items-center justify-between gap-4 cursor-pointer list-none p-5 font-bold text-[#00205b] [&::-webkit-details-marker]:hidden">
            Les clubs organisateurs et leurs sites
            <ChevronDown className="w-4 h-4 flex-shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-5 pb-5 grid sm:grid-cols-3 gap-5">
            {ZONES.map(([zone, label]) => (
              <div key={zone}>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{label}</h4>
                <ul className="space-y-2 text-sm">
                  {data.organisateurs.filter((o) => o.zone === zone).map((o) => (
                    <li key={o.id}>
                      <a href={o.url} target="_blank" rel="noopener noreferrer" className="text-[#0077b6] hover:underline font-bold">{o.ville} ({o.dep})</a>
                      <span className="block text-xs text-gray-500">{o.club}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </section>

      <section className="mt-16 space-y-8" aria-labelledby="autres-evenements">
        <div>
          <h3 id="autres-evenements" className={H3}>Autres événements</h3>
          <p className="mt-2 text-gray-600">Une liste non exhaustive, partagée à titre informatif.</p>
        </div>

        <div className={CARD}>
          <h4 className="flex items-center gap-2 text-xl font-bold text-[#00205b] mb-1">
            <InfinityIcon className="w-5 h-5 text-[#00b5e2]" aria-hidden="true" /> Diagonales de France et Euro-diagonales
          </h4>
          <p className="text-sm font-bold text-gray-500 mb-3">À la carte, toute l’année</p>
          <p className="text-gray-600 leading-relaxed mb-4">
            L’Amicale des Diagonalistes de France propose, sous l’égide de la FFCT, des randonnées longue distance à travers la France (Diagonales de France) ou hors de France (Euro-diagonales). Elles se réalisent en autonomie et dans un délai donné, seul ou en groupe.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mb-3">
            {CARTES_DIAGONALES.map(([src, width, height, alt]) => (
              <Image key={src} src={src} width={width} height={height} alt={alt} sizes="(min-width: 640px) 400px, 100vw" className="w-full h-auto" />
            ))}
          </div>
          <p className="text-xs text-gray-500 mb-4">Cartes : Amicale des Diagonalistes de France.</p>
          <a href="https://diagonales-de-france.fr/" target="_blank" rel="noopener noreferrer" className={BUTTON}>
            <ExternalLink className="w-4 h-4" aria-hidden="true" /> Site des Diagonales de France
          </a>
        </div>

        <div className="space-y-10">
          {evenements.map((group) => (
            <MonthSection key={group.key} month={group.key} count={group.items.length} noun={['événement', 'événements']}>
              {group.items.map((e) => (
                <EventRow
                  key={e.id}
                  start={e.start}
                  end={e.end}
                  title={e.titre}
                  accent="border-l-[#00b5e2]"
                  meta={
                    <>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" /> {e.lieu}
                      </span>
                      <span className="text-gray-500">· {e.repere}</span>
                    </>
                  }
                >
                  <p className="text-sm text-gray-700 leading-relaxed">{e.resume}</p>
                  <EventLink href={e.url} title={e.titre}>Site de l’événement</EventLink>
                </EventRow>
              ))}
            </MonthSection>
          ))}
        </div>

        <p className="text-sm text-gray-600">
          À noter : il n’y aura pas de semaine fédérale en 2027. Le prochain grand rassemblement de la FFCT se tiendra à Redon (CoDep35), à la confluence de l’Ille-et-Vilaine, du Morbihan et de la Loire-Atlantique.
        </p>
      </section>

      <p className="text-xs text-gray-500 mt-6">
        Dates annoncées par les organisateurs : à vérifier sur leur site avant de vous inscrire. Sous 200 km, voyez l’onglet « Sorties d’exception ».
      </p>
    </>
  )
}
