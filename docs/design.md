<!-- Règles de design du projet DémarchesCI. Vérifiées en CI par `npm run lint:ia` (scripts/lint-ia.mjs). -->

# Design sans « look IA »

Appliquer ces règles dès la première version, pas en correction après coup.
Avant de livrer, lancer le détecteur fourni : `npm run lint:ia`
(sans dépendance, Node 18+). Chaque alerte est corrigée, ou gardée volontairement avec un commentaire `ia-ok` sur la ligne.
Le détecteur ne remplace pas le regard : relire aussi la page rendue (capture d'écran) avec la liste ci‑dessous.

## Les 20 signes à éviter

Les exemples entre guillemets sont ceux montrés dans la vidéo de référence.

| # | Signe | Exemple typique | À la place |
|---|-------|-----------------|-----------|
| 1 | **Flèches sur chaque bouton** | `Commencer →` · `Voir la démo →` · `Tarifs →` | Un libellé clair suffit. Flèche seulement pour un vrai « suivant » ou un lien externe. |
| 2 | **Petits points entre les mots** | `STUDIO · PARIS`, `48/48 · EN LIGNE` | Une virgule, un retour à la ligne, ou une seule info. |
| 3 | **Surtitres partout** | `— NOUVEAU` au‑dessus de « La plateforme pour les créateurs », `VOTRE AGENT, EN PRODUCTION`, `TARIFS` | Un titre qui se suffit à lui‑même. Surtitre seulement s'il apporte une info réelle. |
| 4 | **Fonds crème** | Beige pâle + serif : « Des objets faits pour durer » | Une couleur de fond qui découle de la marque, pas `#f5f0e8` par réflexe. |
| 5 | **Un seul mot en italique** | « Une meilleure façon de vivre le *quotidien*. » (mot italique coloré) | Titre d'un seul style. |
| 6 | **Icônes étincelles** | ✦ au‑dessus de « Écrivez moins. Créez plus. », bouton `✦ Générer avec l'IA` | Icône qui décrit l'action réelle, ou pas d'icône. |
| 7 | **Tout dans des cartes** | Trois cartes « Analyse / Rapports / Équipe » à bordure fine, icône grise, texte gris | Hiérarchie par l'espacement et la typo. Carte seulement pour un objet manipulable. |
| 8 | **Le mot « simple »** | « Simple. Transparent. » · « La compta, en plus simple. » | Dire concrètement ce qui est facile, ou ne rien dire. |
| 9 | **Sections numérotées** | `01 Planifier` · `02 Construire` | Numéroter seulement une vraie suite d'étapes obligatoires. |
| 10 | **Un rond vert qui clignote** | `● CONSTELLATION 48/48 · EN LIGNE` sur fond noir | Statut seulement s'il est réel, branché sur une vraie donnée, et utile. |
| 11 | **Un halo flou** | Lueur rose/violette derrière un panneau sombre | Aucun halo décoratif. |
| 12 | **La police Instrument Serif** | « Quatre règles *tranquilles*. » | Une typo choisie pour le produit, pas la serif à la mode. |
| 13 | **Des bordures à gauche** | Encadrés « Astuce » (trait violet), « Attention » (orange), « C'est fait » (vert) | Préfixe en gras ou fond teinté, sans liseré. |
| 14 | **Trois blocs avec icônes** | Trois colonnes, chacune une icône dans un carré coloré (⚡ orange, bleu, ∞ vert) | Le nombre d'éléments que le contenu justifie, sans pictogrammes décoratifs. |
| 15 | **Des pastilles en haut** | `[Nouveau] La v2.4 est là →` au‑dessus de « Un ingénieur qui ne dort jamais. » | Annonce seulement s'il y a une vraie nouveauté, pas collée au titre. |
| 16 | **Le mot « vrai »** | « De vrais résultats. Pour de vraies équipes. » | Des faits précis au lieu d'adjectifs de réassurance. |
| 17 | **Des chiffres inventés** | `99,99 %` · `12 000+` · `4,9/5` en grand sous un trait | Uniquement des chiffres réels et sourcés — sinon aucun chiffre. |
| 18 | **Des phrases de deux mots** | « Une passerelle. Chaque agent. » · « Écrivez moins. Créez plus. » | Une phrase complète qui dit ce que fait le produit. |
| 19 | **Des sections au scroll** | « Une meilleure tasse, en trois étapes. » dont les étapes apparaissent une à une | Contenu visible immédiatement ; animation seulement en réponse à une action. |
| 20 | **L'effet pixel** | Grille de pixels sombres avec une forme rouge qui s'anime | Pas d'effet décoratif gratuit. |

Les signes se cumulent : un hero typique en combine cinq ou six (pastille + surtitre + phrase de
deux mots + mot en italique + boutons à flèches + halo). C'est l'accumulation qui saute aux yeux.

## Aussi à surveiller

- Dégradé violet → indigo → cyan, `backdrop-filter: blur` partout, Inter + police « display » géométrique.
- Accroches interchangeables : si la phrase marcherait pour n'importe quel produit, la réécrire.
- Trame de points en fond de page.

## Méthode

1. Écrire le contenu réel d'abord (ce que fait le produit, pour qui), puis la mise en page.
2. Lancer le détecteur avant chaque livraison ; chaque alerte est corrigée ou marquée `ia-ok` avec une raison.
3. Ne jamais inventer de chiffres, d'avis, de logos clients ni de statuts.
