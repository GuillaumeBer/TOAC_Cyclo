// Lien d'une sortie : celles organisées par le TOAC pointent vers la page du club, pas vers un site externe
// (la fiche d'une randonnée du club sur veloenfrance.fr, par exemple).
export function rideLink(s) {
  if (/\bTOAC\b/i.test(s?.organisateur || '')) return { href: '/club/', internal: true }
  if (s?.url) return { href: s.url, internal: false }
  return null
}
