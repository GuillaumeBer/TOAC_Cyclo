# Mission : repérage allégé des sorties à venir (vision longue)

Tu es lancé en mode non interactif depuis le dépôt TOAC_Cyclo. Réponds en français.
Il s'agit d'un repérage des dates ANNONCÉES au-delà des 4 prochaines semaines, sans vérification chez les organisateurs.

## Entrée
`agent-sorties/output/prepare-horizon.json` (sortie de `agent.py preparer`) : `periode`, `chunks` (un `user_prompt` par tranche), `system_prompt`.
Ignore `enrich_system_prompt`, `poster_system_prompt` et `existing_in_db`.

## À faire
1. Pour chaque chunk, applique `system_prompt` et son `user_prompt` avec la recherche web et la lecture d'URL (sources de `agent-sorties/sources.md`, calendriers des comités en priorité).
2. Écris `{"sorties": [...], "enrichments": []}` dans `agent-sorties/output/result-horizon.json` (JSON valide, rien d'autre).
   N'invente rien ; une date non prouvée par la source reste « à vérifier » (`fiabilite`).

## Interdits
- Ne lance PAS `agent.py ingerer`, `envoyer` ni `publier`. Aucun `git`. Ne modifie aucun fichier hors `agent-sorties/output/`.
- Ne lis ni n'affiche aucun fichier `.env`. N'envoie aucun message.

Termine par un résumé de 3 lignes maximum.
