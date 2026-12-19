#!/usr/bin/env bash
# Met à jour les sorties avec l'agent Paperclip (agy + Gemini Helium).
# Usage : agent-sorties/paperclip/run.sh ["4 prochaines semaines"]
# Variables : AGY_MODEL (défaut gemini-helium-high), AGY_FLAGS (défaut --mode auto), PYTHON (défaut python3), ALERT_CMD (commande appelée avec le message en cas d'échec), HORIZON=0|force (repérage à 6 mois : défaut 1 fois / HORIZON_JOURS=14 jours), BASE_REF (défaut origin/main : base de la branche de relecture, pour tester avant fusion).
# Commite et pousse les deux sorties-weekend.json (jamais autre chose) sur PUSH_BRANCH, à définir explicitement :
# main déclenche le déploiement OVH ; une autre branche (ex. sorties-auto, recréée depuis main à chaque run) se relit avant fusion. PUSH=0 pour désactiver.
# À lancer depuis un clone dédié au serveur, sans modification locale.
set -euo pipefail
# Le script tourne depuis une copie : le checkout ci-dessous peut remplacer run.sh en cours d'exécution.
if [ -z "${RUN_SH_COPY:-}" ]; then
  ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; TMP="$(mktemp)"; cp "$0" "$TMP"
  RUN_SH_COPY=1 RUN_SH_ROOT="$ROOT" exec bash "$TMP" "$@"
fi
cd "$RUN_SH_ROOT"
OUT=agent-sorties/output
mkdir -p "$OUT"
# Journal d'état et alerte : $OUT/last-status.txt, et ALERT_CMD (commande facultative, reçoit le message en $1) en cas d'échec.
fin() {
  local rc=$?
  if [ "$rc" -eq 0 ]; then
    echo "$(date -Is) ok" > "$OUT/last-status.txt"
  else
    local msg="Agent sorties TOAC : échec (code $rc) le $(date -Is) sur $(hostname). Journal : agent-sorties/output/cron.log"
    echo "$msg" > "$OUT/last-status.txt"
    [ -z "${ALERT_CMD:-}" ] || $ALERT_CMD "$msg" || true
  fi
}
trap fin EXIT
BRANCH="${PUSH_BRANCH:-}"
FILES=(data/sorties-weekend.json public/data/sorties-weekend.json)

if [ "${PUSH:-1}" = 1 ]; then
  [ -n "$BRANCH" ] || { echo "PUSH_BRANCH non défini (ex. main ou sorties-auto) : abandon." >&2; exit 5; }
  [ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Modifications locales présentes : abandon." >&2; exit 5; }
  git fetch -q origin
  if [ "$BRANCH" = main ]; then
    [ "$(git rev-parse --abbrev-ref HEAD)" = main ] || git checkout -q main
    git merge -q --ff-only origin/main
  else
    # Branche de relecture : repartie de main à chaque run (les données sont régénérées sur toute la fenêtre).
    git checkout -q -B "$BRANCH" "${BASE_REF:-origin/main}"
  fi
fi

PERIODE="${1:-4 prochaines semaines}"
PY="${PYTHON:-python3}"
RESULT="$OUT/antigravity-result.json"

# agy ne se reconnaît connecté que si SSH_TTY est défini (constaté sur sorare-bot).
export SSH_TTY="${SSH_TTY:-/dev/pts/0}"
agy login --status >/dev/null 2>&1 || { echo "agy non connecté : lancer 'agy login' sur ce serveur." >&2; exit 2; }

# passe PERIODE BRIEF ENTREE SORTIE : prépare, fait travailler l'agent, valide son JSON puis ingère.
passe() {
  local periode="$1" brief="$2" entree="$3" sortie="$4"
  rm -f "$sortie"
  "$PY" agent-sorties/agent.py preparer --periode "$periode" > "$entree"
  # shellcheck disable=SC2086
  agy -p "$(cat "$brief")" --model "${AGY_MODEL:-gemini-helium-high}" ${AGY_FLAGS:---mode auto} \
    --print-timeout "${AGY_TIMEOUT:-3600s}"
  [ -s "$sortie" ] || { echo "Pas de $sortie : l'agent n'a rien produit, rien n'est ingéré." >&2; exit 3; }
  "$PY" -c "import json,sys; d=json.load(open(sys.argv[1],encoding='utf-8')); assert isinstance(d.get('sorties'),list)" "$sortie" \
    || { echo "JSON invalide ou sans 'sorties' : $sortie." >&2; exit 4; }
  "$PY" agent-sorties/agent.py ingerer --periode "$periode" --fichier "$sortie"
}

passe "$PERIODE" agent-sorties/paperclip/brief.md "$OUT/prepare.json" "$RESULT"

# Vision longue (jusqu'à 26 semaines) : repérage allégé par tranches de 8 semaines, comme `rechercher`.
# Fait au plus une fois tous les HORIZON_JOURS jours (défaut 14), date du dernier repérage réussi dans $OUT/horizon.last.
# HORIZON=0 pour l'éviter, HORIZON=force pour l'imposer.
STAMP="$OUT/horizon.last"
horizon_du() {
  [ "${HORIZON:-1}" = force ] && return 0
  [ "${HORIZON:-1}" = 1 ] || return 1
  [ -f "$STAMP" ] || return 0
  [ $(( $(date +%s) - $(cat "$STAMP") )) -ge $(( ${HORIZON_JOURS:-14} * 86400 - 43200 )) ]
}
if [ "$PERIODE" = "4 prochaines semaines" ] && horizon_du; then
  while IFS= read -r longue; do
    [ -n "$longue" ] || continue
    echo "--- Vision longue : $longue ---"
    passe "$longue" agent-sorties/paperclip/brief-horizon.md "$OUT/prepare-horizon.json" "$OUT/result-horizon.json"
  done < <("$PY" -c "
import sys, datetime
sys.path.insert(0, 'agent-sorties')
import agent
from periode import parse_periode
for p in agent.horizon_periodes(datetime.date.today(), parse_periode('4 prochaines semaines').end):
    print(f'{p.start}/{p.end}')
")
  date +%s > "$STAMP"
else
  echo "Vision longue ignorée (dernier repérage il y a moins de ${HORIZON_JOURS:-14} jours, ou HORIZON=0)."
fi

"$PY" -c "import json,sys; d=json.load(open(sys.argv[1],encoding='utf-8')); assert d.get('sorties') is not None and d.get('updatedAt')" "${FILES[0]}" \
  || { echo "Fichier publié invalide : pas de commit." >&2; exit 6; }

# Garde-fou : on ne publie pas un fichier qui perd plus de 60 % de ses sorties par rapport à la version en ligne.
if [ "${PUSH:-1}" = 1 ] && git cat-file -e "HEAD:${FILES[0]}" 2>/dev/null; then
  git show "HEAD:${FILES[0]}" > "$OUT/avant.json"
  "$PY" - "$OUT/avant.json" "${FILES[0]}" <<'PYEOF' || { echo "Le fichier perd trop de sorties : publication annulée (voir $OUT/avant.json)." >&2; exit 7; }
import json, sys
n = lambda p: (lambda d: sum(len(d.get(k) or []) for k in ("sorties", "apercu")))(json.load(open(p, encoding="utf-8")))
avant, apres = n(sys.argv[1]), n(sys.argv[2])
sys.exit(0 if avant < 5 or apres >= 0.4 * avant else 1)
PYEOF
fi

if [ "${PUSH:-1}" = 1 ]; then
  git add -- "${FILES[@]}"
  if git diff --cached --quiet; then echo "Aucun changement à publier."; exit 0; fi
  git commit -q -m "data: update rides ($(date +%F))" -m "Mise à jour automatique par l'agent Paperclip (${AGY_MODEL:-gemini-helium-high})." -- "${FILES[@]}"
  if [ "$BRANCH" = main ]; then git push -q origin "HEAD:$BRANCH"; else git push -q --force-with-lease origin "HEAD:$BRANCH"; fi
  echo "Publié sur $BRANCH."
else
  echo "Terminé (PUSH=0). Relire : git diff data/ public/data/"
fi
