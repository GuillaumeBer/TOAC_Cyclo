# TOAC Cyclo

Site web de la section cyclotourisme du TOAC (Toulouse Olympique Aéronautique Club) : https://toac-cyclo.com

Le dépôt contient aussi l'agent Python qui recherche les sorties ouvertes à tous autour de Toulouse (`agent-sorties/`).

## Technologies

- Next.js 16 (App Router), React 19, Tailwind CSS 4
- Export statique (`output: 'export'`) : le build produit le dossier `out/`, sans serveur Next.js
- Icônes : Lucide React
- Mesure d'audience : Umami Cloud, sans cookie (`lib/analytics.js`, identifiant dans `lib/site.js`)
- Hébergement : OVH (dossier `www/`, par FTP)

## Démarrage

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # export statique dans out/
```

`npm run dev` et `npm run build` lancent d'abord `scripts/optimize-images.mjs`, qui génère des WebP redimensionnés
depuis `public/images` et le fichier `lib/image-manifest.json` (non versionné). Il n'y a ni script de test ni lint :
on vérifie une modification avec `npm run build`.

## Pages

- `/` : accueil (présentation, sorties régulières, prochaines sorties du week-end, agenda, invitation à rejoindre le club)
- `/sorties` : onglets « Autour de Toulouse », « Sorties d'exception » et « Longue distance » (BRM, Paris-Brest-Paris)
- `/club` : sorties régulières du club et dates à retenir
- `/histoire` : histoire du club
- `/rejoindre` : sortie d'essai, adhésion, tarifs, documents et questions fréquentes
- `/mentions-legales` et `/confidentialite`
- `/calendrier.ics` : calendrier des dates du club, généré depuis `data/calendrier.json`
- `/sitemap.xml` et `/robots.txt` : générés par `app/sitemap.js` et `app/robots.js` ; `public/llms.txt` décrit le club pour les assistants IA

Le menu et le plan du site du pied de page sont définis dans `lib/navigation.js`.

## Structure

- `app/` : pages et `layout.js` (navigation, pied de page, balisage JSON-LD du club)
- `components/` : composants des pages
- `lib/` : configuration (`site.js` : URL, Umami, coordonnées du club), navigation, SEO, chargeur d'images
- `data/` : contenu JSON
  - Modifiable à la main :
    - `adhesion.json` : saison en cours et ouverture de la campagne (`campaignOpen`)
    - `featured-event.json` : événement mis en avant sur l'accueil
    - `calendrier.json` : dates à retenir (accueil, `/club`, `calendrier.ics`)
    - `sorties.json` : sorties régulières du club
    - `longue-distance.json` et `archive-longue-distance.json` : BRM et autres événements longue distance
    - `social.json` : réseaux sociaux affichés dans le pied de page (liste vide = aucune icône)
  - Générés par l'agent, à ne pas éditer à la main :
    - `sorties-weekend.json` : sorties du week-end
    - `activites.json` : sorties d'exception
- `public/` : images, documents PDF, `llms.txt`. `public/data/` contient les copies générées de `sorties-weekend.json`
  et `activites.json`.
- `agent-sorties/` : agent Python (base SQLite, publication, envois). Voir son `README.md`.
- `.agents/skills/sorties-cyclo/SKILL.md` : procédure de mise à jour des sorties.

## Données des sorties

Pour les sorties du week-end, la base SQLite de `agent-sorties/` (`db/sorties.sqlite`) est la source de vérité : les
fichiers JSON du site en sont dérivés. Les sorties d'exception ont leur propre base, `agent-sorties/db/exceptions.json` ;
à sa première utilisation, `agent-sorties/exceptions.py` y reprend la sélection saisie à la main dans
`data/activites.json`.

L'agent écrit les sorties dans `data/` (lues au build) et dans `public/data/` (copie servie telle quelle). Seule la
page `/sorties` relit `/data/sorties-weekend.json` et `/data/activites.json` au chargement : sur OVH, mettre à jour ces
deux fichiers suffit pour elle. L'accueil utilise les données intégrées au build et demande une reconstruction du site.

## Déploiement

Le workflow `.github/workflows/deploy-ovh.yml` se lance à chaque push sur `main` (ou à la main depuis GitHub). Il
installe les dépendances (Node 20), exécute `npm run build`, puis envoie `out/` par FTP dans `./www/` sur OVH. Les
identifiants viennent des secrets GitHub `OVH_FTP_SERVER`, `OVH_FTP_USERNAME` et `OVH_FTP_PASSWORD`.

## Contact

toac.cyclo@gmail.com
