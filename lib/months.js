// Regroupement par mois des listes d'événements, utilisable côté serveur comme côté navigateur.
export const monthKey = (iso) => iso.slice(0, 7)
export const monthLabel = (key) =>
  new Date(`${key}-15T12:00:00`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })

// Découpe une liste déjà triée par date `start` en groupes mensuels.
export function groupByMonth(items) {
  const groups = []
  for (const item of items) {
    const key = monthKey(item.start)
    let g = groups[groups.length - 1]
    if (!g || g.key !== key) {
      g = { key, items: [] }
      groups.push(g)
    }
    g.items.push(item)
  }
  return groups
}
