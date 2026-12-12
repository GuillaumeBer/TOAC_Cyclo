@AGENTS.md

## Relecture par Codex
Après toute modification de code, avant de proposer un commit :
1. Lance `codex review --uncommitted`.
2. Vérifie chaque remarque dans le code avant de l'appliquer.
3. Résume ce que tu as corrigé et ce que tu as écarté, avec la raison.
Ignore cette étape pour une modification de texte seul.

## Explorations avec Antigravity
Pour une exploration large et non urgente (cartographier un module,
chercher tous les usages d'une fonction), lance en arrière-plan :
`agy -p "<question>. Ne modifie aucun fichier." --mode default`
Continue ton travail, puis vérifie la réponse avant de t'en servir.
