# Rédiger et vérifier une fiche

Ce guide s'adresse aux personnes qui ajoutent ou mettent à jour une fiche de démarche.

## Principe

DémarchesCI ne publie que ce qu'une **source officielle** permet de vérifier. Le build refuse automatiquement une fiche qui ne respecte pas les règles ci-dessous : il est impossible de les contourner sans modifier le schéma (`src/lib/schema-demarche.ts`), ce qui nécessite une revue.

## Créer une fiche

1. Copier `docs/modele-fiche.yaml` dans `src/content/demarches/<slug>.yaml`.
2. Le **slug** (nom du fichier) devient l'adresse de la page. Minuscules, chiffres et tirets. Il ne change plus après publication.
3. Laisser `statut: brouillon` pendant la rédaction. Une fiche en `brouillon` ou `en-verification` ne génère **aucune page**.
4. Lancer `npm run check` et `npm run build` : les erreurs indiquent le champ à corriger.

## Règles imposées par le schéma

| Règle | Contrôle au build |
|---|---|
| Au moins une source par fiche | Oui |
| Chaque document, étape, frais et délai cite au moins une source de la fiche | Oui |
| Une référence de source doit exister dans `sources` | Oui |
| Frais et délai : `verifie` (valeur + sources + date) ou `non-verifie` (rien n'est affiché) | Oui |
| « Gratuit » se déclare `montant: 0` et doit être sourcé comme tout montant | Oui |
| Aucune date dans le futur ; aucune date postérieure à `derniereVerification` | Oui |
| Résumé de 160 caractères maximum | Oui |
| Fiche publiée : organisme présent dans `src/data/organismes.ts` | Oui |
| Fiche publiée : chaque source en `https` sur un domaine de `src/data/sources-autorisees.ts` | Oui |
| Fiche fictive (`fictif: true`) interdite hors mode test | Oui |

## Ce qu'il ne faut jamais faire

- Écrire une information de mémoire, d'après un forum, un réseau social ou un site non officiel.
- Indiquer un montant ou un délai « habituel » ou « approximatif » sans source officielle : utiliser `non-verifie`.
- Marquer un document « obligatoire » si la source ne le dit pas : utiliser `selon-situation` ou ne pas le mentionner.
- Ajouter un domaine à `sources-autorisees.ts` ou un organisme à `organismes.ts` sans validation explicite du responsable éditorial.

## Liste de contrôle avant de passer une fiche en « publie »

- [ ] Chaque information a été relue **sur la source officielle**, à la date indiquée.
- [ ] Les liens des sources s'ouvrent et pointent vers la bonne page.
- [ ] Les frais et délais non confirmés sont en `non-verifie`.
- [ ] L'exigence de chaque document (obligatoire ou selon la situation) correspond à la source.
- [ ] `derniereVerification` est la date de la relecture complète.
- [ ] Une **deuxième personne** a relu la fiche.
- [ ] Le passage à `publie` est validé par le responsable éditorial.

## Mettre à jour une fiche

Relire toutes les sources, corriger, puis mettre à jour `consulteeLe`, `verifieLe` et `derniereVerification`. Ne pas changer le nom du fichier.

## Fiches de test

Les fiches fictives vivent dans `tests/fixtures/demarches/` et commencent par `fictif-`. Elles ne sont chargées que par `npm run build:test` (dossier `dist-test/`, jamais publié). Le garde-fou `npm run verify:prod` fait échouer tout build de production qui en contiendrait une trace ; il est lancé en CI et avant chaque publication.
