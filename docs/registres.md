# Registres de confiance : domaines et organismes

Deux registres conditionnent toute publication :

- `src/data/organismes.ts` : les organismes compétents ;
- `src/data/sources-autorisees.ts` : les domaines (hôtes) dont les pages peuvent servir de source.

**Ils sont vides tant que le propriétaire du projet n’a validé aucune entrée.** Tant qu’ils sont vides, aucune fiche ne peut être publiée : le build échoue.

Les deux registres sont vérifiés à chaque build par `src/lib/registres.ts`. Toute erreur bloque le build, et les tests sont dans `npm run test:registres`.

## Règles validées par le propriétaire

| Décision | Règle | Contrôle automatique |
|---|---|---|
| D2 | **Un hôte exact par entrée.** Aucun sous-domaine, suffixe ou joker. `www.exemple.ci` et `exemple.ci` sont deux entrées distinctes | Une URL n’est acceptée que si son hôte est identique à une entrée |
| D3 | **Deux preuves par domaine :** (1) une page d’un **portail institutionnel déjà validé** qui renvoie vers le domaine ; (2) une page **du site lui-même** confirmant son identité officielle | Le portail doit être un autre domaine du registre marqué `portailInstitutionnel: true`. La page d’identité doit être sur le domaine lui-même. La chaîne de portails doit remonter à une racine, sans boucle |
| D4 | **Validité de 6 mois.** Au-delà : alerte explicite, et l’entrée ne peut plus servir à une publication tant qu’elle n’a pas été revérifiée | Alerte au build (annotation en CI). Toute fiche publiée qui s’appuie sur une entrée expirée fait échouer le build. **Aucune date n’est jamais renouvelée automatiquement** |

## Format des entrées

### Organisme

```ts
{
  id: 'identifiant-stable',          // minuscules, chiffres, tirets ; unique
  nom: 'Nom officiel complet',
  sigle: 'SIGLE',                     // facultatif
  preuves: [                          // au moins une, publiée sur un domaine du registre
    { url: 'https://…', titre: '…', consulteeLe: 'AAAA-MM-JJ' },
  ],
  verifieLe: 'AAAA-MM-JJ',            // date de la vérification complète
  validePar: 'Nom de la personne',
}
```

### Domaine

```ts
{
  domaine: 'www.exemple.ci',          // hôte exact, minuscules, sans protocole, chemin, port ni joker
  organismeId: 'identifiant-stable',  // organisme propriétaire (registre des organismes)
  portailInstitutionnel: false,       // true si ce site peut servir de preuve pour d’autres domaines
  preuves: {
    lienDepuisPortail: { url: 'https://<portail validé>/…', titre: '…', consulteeLe: 'AAAA-MM-JJ' },
    pageIdentite:      { url: 'https://www.exemple.ci/…',   titre: '…', consulteeLe: 'AAAA-MM-JJ' },
  },
  verifieLe: 'AAAA-MM-JJ',
  validePar: 'Nom de la personne',
}
```

Contrôles appliqués :

- toutes les URL de preuve sont en **https**, sur le **port standard** et sans identifiants ;
- les dates sont réelles (2026-02-30 est refusée), au format `AAAA-MM-JJ`, et jamais dans le futur ;
- une preuve ne peut pas avoir été consultée après `verifieLe` ;
- `validePar` est obligatoire ;
- toute propriété inconnue est refusée, y compris l’ancienne `inclureSousDomaines`.

### Racine de la chaîne de confiance

La règle D3 exige un lien depuis un portail **déjà validé**. Le tout premier portail ne peut donc pas la remplir. Le champ `racineDeConfiance: true` dispense une entrée de la preuve « lien depuis un portail ». Cette entrée doit être un portail institutionnel et garde l’obligation de la page d’identité.

**Ce champ ne doit être activé que sur décision explicite du propriétaire du projet.** Aucune racine n’est définie en production.

## Ajouter ou revérifier une entrée

Les candidats déjà étudiés et leurs preuves sont consignés dans [`referentiel-candidats.md`](referentiel-candidats.md) (statut « candidat » uniquement).

1. Rassembler les preuves sur les sites officiels eux-mêmes, jamais d’après un moteur de recherche seul.
2. Soumettre la proposition au propriétaire du projet : aucune entrée sans sa **validation explicite**.
3. Ouvrir une pull request qui n’ajoute **que** les entrées validées, avec leurs preuves.
4. Tous les 6 mois au plus : refaire la vérification complète, puis mettre à jour **à la main** `verifieLe` et les dates de consultation. Une date ne doit jamais être modifiée sans nouvelle vérification réelle.

## Sources d’une fiche

Chaque source d’une fiche publiée doit remplir quatre conditions :

- être en https, sur le port standard, et sur un hôte **exact** du registre ;
- reposer sur un domaine (et sa chaîne de portails) vérifié depuis moins de 6 mois ;
- citer, via `organismeId`, l’organisme **propriétaire** de ce domaine ;
- appartenir à une fiche dont l’organisme (`organisme.id`) figure au registre et a été vérifié depuis moins de 6 mois.

Une fiche publiée dont la `derniereVerification` dépasse 6 mois déclenche une alerte : nouvelle vérification requise.

## Tests

Les registres fictifs de test sont dans `tests/fixtures/referentiels.json`. Ils utilisent `example.org`, un domaine réservé à la documentation (RFC 2606).

Ils ne sont lus qu’en mode test (`npm run build:test`), via des variables d’environnement. Le code de production ne les importe pas, ce que vérifie `npm run test:decouplage`.
