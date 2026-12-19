#!/usr/bin/env bash
# Met à jour les sorties avec l'agent Paperclip (agy + Gemini Helium).
# Usage : agent-sorties/paperclip/run.sh ["4 prochaines semaines"]
# Variables : AGY_MODEL (défaut gemini-helium-high), AGY_FLAGS (défaut --mode auto), PYTHON (défaut python3).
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
BRANCH="${PUSH_BRANCH:-}"
FILES=(data/sorties-weekend.json public/data/sorties-weekend.json)

if [ "${PUSH:-1}" = 1 ]; then
  [ -n "$BRANCH" ] || { echo "PUSH_BRANCH non défini (ex. main ou sorties-auto) : abandon." >&2; exit 5; }
  [ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Modifications locales présentes : abandon." >&2; exit 5; }
  git fetch -q origin main
  if [ "$BRANCH" = main ]; then
    [ "$(git rev-parse --abbrev-ref HEAD)" = main ] || git checkout -q main
    git merge -q --ff-only origin/main
  else
    # Branche de relecture : repartie de main à chaque run (les données sont régénérées sur toute la fenêtre).
    git checkout -q -B "$BRANCH" origin/main
  fi
fi

PERIODE="${1:-4 prochaines semaines}"
PY="${PYTHON:-python3}"
OUT=agent-sorties/output
RESULT="$OUT/antigravity-result.json"
mkdir -p "$OUT"

# agy ne se reconnaît connecté que si SSH_TTY est défini (constaté sur sorare-bot).
export SSH_TTY="${SSH_TTY:-/dev/pts/0}"
agy login --status >/dev/null 2>&1 || { echo "agy non connecté : lancer 'agy login' sur ce serveur." >&2; exit 2; }

rm -f "$RESULT"
"$PY" agent-sorties/agent.py preparer --periode "$PERIODE" > "$OUT/prepare.json"

# shellcheck disable=SC2086
agy -p "$(cat agent-sorties/paperclip/brief.md)" \
  --model "${AGY_MODEL:-gemini-helium-high}" ${AGY_FLAGS:---mode auto} \
  --print-timeout "${AGY_TIMEOUT:-3600s}"

[ -s "$RESULT" ] || { echo "Pas de $RESULT : l'agent n'a rien produit, rien n'est ingéré." >&2; exit 3; }
"$PY" -c "import json,sys; d=json.load(open(sys.argv[1],encoding='utf-8')); assert isinstance(d.get('sorties'),list)" "$RESULT" \
  || { echo "JSON invalide ou sans 'sorties'." >&2; exit 4; }

"$PY" agent-sorties/agent.py ingerer --periode "$PERIODE" --fichier "$RESULT"

"$PY" -c "import json,sys; d=json.load(open(sys.argv[1],encoding='utf-8')); assert d.get('sorties') is not None and d.get('updatedAt')" "${FILES[0]}" \
  || { echo "Fichier publié invalide : pas de commit." >&2; exit 6; }

if [ "${PUSH:-1}" = 1 ]; then
  git add -- "${FILES[@]}"
  if git diff --cached --quiet; then echo "Aucun changement à publier."; exit 0; fi
  git commit -q -m "data: update rides ($(date +%F))" -m "Mise à jour automatique par l'agent Paperclip (${AGY_MODEL:-gemini-helium-high})." -- "${FILES[@]}"
  if [ "$BRANCH" = main ]; then git push -q origin "HEAD:$BRANCH"; else git push -q --force-with-lease origin "HEAD:$BRANCH"; fi
  echo "Publié sur $BRANCH."
else
  echo "Terminé (PUSH=0). Relire : git diff data/ public/data/"
fi
