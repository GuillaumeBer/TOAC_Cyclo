# Mission : mettre à jour les sorties cyclo du TOAC

Tu es lancé en mode non interactif depuis le dépôt TOAC_Cyclo. Réponds en français.
Suis les étapes 1 à 4 de `.agents/skills/sorties-cyclo/SKILL.md` (sans `invoke_subagent` : fais les recherches toi-même, semaine par semaine).

## Entrée
`agent-sorties/output/prepare.json` (sortie de `agent.py preparer`) : fenêtre (`periode`), `chunks` (un `user_prompt` par semaine),
`existing_in_db` (à revérifier), et les prompts système `system_prompt`, `enrich_system_prompt`, `poster_system_prompt`.

## À faire
1. Pour chaque chunk, applique `system_prompt` et son `user_prompt` avec la recherche web et la lecture d'URL (sources de `agent-sorties/sources.md`).
2. Revérifie chaque sortie trouvée ET chaque entrée de `existing_in_db` chez l'organisateur, selon `enrich_system_prompt`
   (citation exacte `preuve_date` avec l'année, horaires, adresse, tarifs, circuits, liens de tracé, URLs d'affiches).
3. Si des circuits n'ont pas de lien de tracé et qu'une affiche existe : `python agent-sorties/agent.py affiches --lieu "<commune>" --urls "<url>"`, puis lis les PNG selon `poster_system_prompt`.
4. Écris le JSON `{"sorties": [...], "enrichments": [...]}` dans `agent-sorties/output/antigravity-result.json`. Rien d'autre que ce fichier JSON valide.
   N'invente rien : une info non prouvée reste `null`, une date non prouvée reste « à vérifier ».

## Interdits
- Ne lance PAS `agent.py ingerer`, `envoyer` ni `publier` : le script appelant s'en charge.
- Aucun `git` : le script appelant commite et pousse. Ne modifie aucun fichier hors `agent-sorties/output/`.
- Ne lis ni n'affiche aucun fichier `.env`. N'envoie aucun message.

Termine par un résumé de 10 lignes maximum : nouveautés, annulations, dates non confirmées, erreurs.
