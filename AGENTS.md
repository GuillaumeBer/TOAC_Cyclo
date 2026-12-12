# TOAC Cyclo : règles communes aux agents

Site de la section cyclotourisme du TOAC (https://toac-cyclo.com) et agent de veille des sorties.
Répondre et rédiger les contenus du site en français.

## Pile et commandes
- Next.js 16 (App Router), React 19, Tailwind CSS 4, export statique (`output: 'export'`, dossier `out/`).
- `npm run dev` et `npm run build` lancent d'abord `scripts/optimize-images.mjs`.
- Export statique : pas de fonction nécessitant un serveur Next.js.
- Il n'y a pas de script de test ni de lint : vérifier une modification avec `npm run build`.

## Arborescence
- `app/` pages, `components/` composants, `lib/` configuration (`lib/site.js`), `data/` contenu JSON.
- `agent-sorties/` agent Python (base SQLite, publication, envois). Voir son `README.md`.
- `apps-script/` script Google du formulaire de sortie d'essai. Voir son `README.md`.
- `data/sorties-weekend.json` et `public/data/sorties-weekend.json` sont générés par l'agent : ne pas les éditer à la main.
- La section « Structure » et la mention de Vercel dans `README.md` ne correspondent plus au code : se fier au code et à `.github/workflows/`.

## Interdits sans accord explicite
- `git push` sur `main` : il déclenche le déploiement en production sur OVH.
- Modifier `.github/workflows/`.
- `python agent-sorties/agent.py envoyer ... --oui` : envoi réel de messages WhatsApp.
- Lire, afficher ou commiter un fichier `.env`.

## Méthode
- Une branche par tâche, petites modifications, diff relu avant fusion.
- Ne pas écraser les modifications non commitées déjà présentes.
- Mise à jour des sorties : suivre `.agents/skills/sorties-cyclo/SKILL.md`.
