# Dossier des preuves : candidats au registre de confiance

> **Ce document n’est pas une liste blanche.** Aucune entrée n’a été ajoutée à `src/data/sources-autorisees.ts` ni à `src/data/organismes.ts` : les deux registres restent vides. Tous les éléments ci-dessous ont le statut **candidat**. Une entrée n’entre au registre qu’après **validation explicite du propriétaire du projet** (procédure : [`registres.md`](registres.md)).

- **Date de consultation :** 2 décembre 2026 (UTC).
- **Méthode :** consultation directe des sites, en HTTPS, depuis un environnement réseau limité aux hôtes listés en annexe. Chaque page a été enregistrée au moment de la lecture. Son empreinte SHA-256 (16 premiers caractères) est notée en annexe pour la traçabilité.
- **Extraits :** courts, recopiés tels qu’affichés. Les noms de personnes sont volontairement omis.
- **Limite :** une page web peut changer. Ce dossier décrit ce qui était publié à la date indiquée. Chaque entrée doit être revérifiée au moment de sa validation.

## Rappel des critères (décision D3)

Pour qu’un domaine soit validé, il faut **les deux** critères :

- **C1 – lien depuis un portail :** une page d’un portail institutionnel **déjà validé** renvoie vers ce domaine **exact** ;
- **C2 – page d’identité :** une page du site lui-même confirme son identité officielle.

Aucun portail n’est encore validé. Les constats C1 ci-dessous supposent donc que le portail cité sera lui-même validé, ce qui demande la **décision sur la racine de confiance** (section 4).

Légende : ✅ critère rempli selon les pages consultées · ⚠️ rempli avec réserve · ❌ non rempli · ❓ non vérifié.

---

## 1. Portails institutionnels (racines possibles)

### 1.1 `www.gouv.ci` : Portail officiel du Gouvernement
| Élément | Constat |
|---|---|
| Identité (C2) | ✅ Titre des pages : « Côte d’Ivoire - Portail officiel du Gouvernement ». Page `https://www.gouv.ci/mentions-legales` : « Le site est édité par le Service d’information des ministères et des structures sous le regard du gouvernement » ; conception technique assurée par le CICG ; hébergement en Côte d’Ivoire par la SNDI, « société d’Etat » |
| Lien entrant (C1) | ✅ Le site du SGG (`https://web.sgg.gouv.ci/gouvernement-de-cote-d-ivoire`) renvoie vers `https://www.gouv.ci/`. L’annuaire (`https://annuaire.gouv.ci/`) renvoie vers `http://www.gouv.ci/` (en http) |
| Intérêt | Page « Nos services » (`https://www.gouv.ci/services`) : liens directs vers plusieurs services publics en ligne (voir section 2) |
| Réserves | Le site bloque les requêtes sans en-tête de navigateur (403). Le domaine nu `gouv.ci` n’a pas répondu (❓) |
| Statut | **Candidat racine**, sur décision du propriétaire |

### 1.2 `web.sgg.gouv.ci` : Secrétariat général du Gouvernement
| Élément | Constat |
|---|---|
| Identité (C2) | ⚠️ Titre : « Secrétariat Général du Gouvernement ». La page `https://web.sgg.gouv.ci/mentions-legales` reprend **mot pour mot** le texte des mentions légales de `www.gouv.ci` (même éditeur déclaré). Elle n’identifie donc pas le SGG en propre |
| Lien entrant (C1) | ❓ Aucun lien vers `web.sgg.gouv.ci` trouvé sur `www.gouv.ci/services` |
| Intérêt | Page « Gouvernement » : « GOUVERNEMENT ROBERT BEUGRÉ MAMBÉ DU 23 JANVIER 2026 », avec liens vers les sites des ministères (dont `justice.gouv.ci`, `plan.gouv.ci`, `education.gouv.ci`, `data.gouv.ci`, `primature.ci`) |
| Réserves | Lien périmé : `https://dgi.gouv.ci/site/` renvoie une erreur 404. La rubrique « Journal officiel » n’affichait qu’un numéro : « Journal Officiel - N°18 du Jeudi 02 Mai 2002 ». **Inutilisable pour les textes récents** |
| Statut | Candidat portail ; identité propre à confirmer |

### 1.3 `annuaire.gouv.ci` : Annuaire des services publics
| Élément | Constat |
|---|---|
| Identité (C2) | ⚠️ Annuaire des ministères et des services, avec un champ « Site web » par institution |
| Lien entrant (C1) | ❓ Non recherché sur `www.gouv.ci` |
| Réserve majeure | **Pas à jour.** Sa page « Ministères » présente un Premier ministre différent de celui de la composition du gouvernement publiée par le SGG le 23 janvier 2026. Plusieurs adresses diffèrent de celles du SGG (ex. : Justice : `https://justice.ci/` dans l’annuaire, `https://justice.gouv.ci/` au SGG) |
| Statut | **À ne pas utiliser comme preuve C1** tant qu’il n’est pas à jour |

### 1.4 `servicepublic.gouv.ci` : Portail des démarches administratives
| Élément | Constat |
|---|---|
| Identité (C2) | ✅ Page `https://servicepublic.gouv.ci/accueil/presentation/1/2` : « Le portail des démarches administratives de Côte d’Ivoire a été initié en 2008 par le Centre d’Information et de Communication gouvernementale (CICG). En 2013, le Ministère de la Fonction Publique et de la Réforme Administrative […] lance le projet eFonctionPublique » |
| Lien entrant (C1) | ✅ `https://www.gouv.ci/services` : lien « Portail de vos démarches administratives » vers `https://servicepublic.gouv.ci/`. Aussi lié par l’annuaire, en http, vers `www.servicepublic.gouv.ci` |
| Réserves | Deux hôtes (`servicepublic.gouv.ci` et `www.servicepublic.gouv.ci`), qui sont deux entrées distinctes. Opérateur actuel (nom du ministère aujourd’hui) : ❓. Fiches de démarches : dates de mise à jour à contrôler une par une |
| Statut | Candidat (portail institutionnel), hôte retenu par le portail : `servicepublic.gouv.ci` |

---

## 2. Domaines candidats des organismes

| Hôte | Organisme (tel qu’affiché) | C1 : lien depuis un portail | C2 : page d’identité | Bilan |
|---|---|---|---|---|
| `e-impots.gouv.ci` | Direction générale des impôts | ✅ `www.gouv.ci/services` : « Portail fiscal officiel de Côte… » vers `https://e-impots.gouv.ci/` | ✅ Accueil : « Le portail de téléprocédures fiscales de la Direction Générale des Impôts » | **Les deux critères paraissent remplis.** Réserve : un avis COVID-19 d’avril 2020 est encore en page d’accueil (contenu daté) |
| `www.dgi.gouv.ci` | Direction générale des impôts | ⚠️ Pas de lien depuis `www.gouv.ci/services`. Le SGG renvoie vers `dgi.gouv.ci/site/` (hôte différent, **erreur 404**). `finances.gouv.ci` cite « HTTP://DGI.GOUV.CI/ » | ⚠️ Seul le titre est lisible : « Bienvenue sur le site web de la DGI » (page générée par script) | **Incomplet** |
| `e.cnps.ci` | Caisse nationale de prévoyance sociale | ✅ `www.gouv.ci/services` : « e-CNPS Le portail de la… » vers `https://e.cnps.ci/` | ✅ « Bienvenue sur e-CNPS Le portail de la Caisse Nationale de Prévoyance Sociale, (IPS - CNPS) » | **Les deux critères paraissent remplis** |
| `www.cnps.ci` | Caisse nationale de prévoyance sociale | ❌ Aucun lien direct trouvé depuis un portail (le portail renvoie vers `e.cnps.ci`) | ✅ « © Copyright - 2020 - Caisse Nationale de Prévoyance Sociale » ; renvoie vers `https://e.cnps.ci/` | **C1 non rempli** |
| `ipscnam.ci` | IPS-CNAM (Couverture maladie universelle) | ✅ `www.gouv.ci/services` : « Couverture maladie universelle (CMU) » vers `https://ipscnam.ci/enrolement-cmu/` | ✅ Titre « CNAM / Caisse Nationale d’Assurance Maladie » ; « © 2023, IPS-CNAM » | **Les deux critères paraissent remplis.** `www.ipscnam.ci` redirige vers `ecnam.ipscnam.ci/login.php` : hôtes distincts, ❓ |
| `e-justice.ci` | Ministère de la Justice et des Droits de l’Homme | ✅ `www.gouv.ci/services` : « e-Justice, Une Plateforme de Digitalisation… » vers `https://e-justice.ci/` | ✅ Mentions légales (mises à jour le 15 novembre 2026) : « La présente plateforme est la propriété du Ministère de la Justice et des Droits de l’Homme (MJDH), organisme gouvernemental » ; hébergeur déclaré : l’ONECI | **Les deux critères paraissent remplis** |
| `cepici.ci` | Centre de promotion des investissements en Côte d’Ivoire | ⚠️ `www.gouv.ci/services` renvoie vers `https://www.cepici.gouv.ci/`, qui **redirige (301)** vers `https://cepici.ci/`. Aucun lien direct vers `cepici.ci` | ✅ Accueil : « Directrice Générale du Centre de Promotion des Investissements en… » | **C1 à trancher :** une redirection depuis un hôte lié vaut-elle lien ? (décision) |
| `www.cepici.gouv.ci` | CEPICI | ✅ Lien direct depuis `www.gouv.ci/services` (« Portail du CEPICI / Guichet… ») | ❌ Ne sert qu’une redirection, aucun contenu propre | Non utilisable comme source (aucune page) |
| `www.oneci.ci` | Office national de l’état civil et de l’identification | ❌ Aucun lien trouvé depuis `www.gouv.ci/services`, la page « Gouvernement » du SGG, l’accueil et la liste des ministères de l’annuaire, ni la présentation de `servicepublic.gouv.ci` | ✅ `https://www.oneci.ci/qui-sommes-nous` : « L’Office National de l’Etat Civil et de l’Identification (ONECI) a été créé en 2019 par le décret N° 2019-458 du 22 mai 2019 » | **C1 non rempli.** Recherche à poursuivre (site du ministère de tutelle, autre portail) |
| `finances.gouv.ci` | Ministère chargé des Finances | ⚠️ Uniquement cité par l’annuaire, qui n’est pas à jour. Absent de la liste du SGG (qui cite `plan.gouv.ci` pour « Economie, Plan et Développement ») | ⚠️ Page « Direction Générale des Impôts » du ministère | **Incomplet.** Intitulé actuel du ministère : ❓ |
| `justice.gouv.ci` / `justice.ci` | Ministère de la Justice | ⚠️ `justice.gouv.ci` est lié par le SGG, `justice.ci` par l’annuaire (pas à jour) | ❓ Aucun des deux n’a répondu ; `justice.ci` redirige vers `www.justice.ci` | **Non vérifié** |
| `construction.gouv.ci` | Ministère de la Construction | ⚠️ Uniquement cité par l’annuaire (pas à jour) | ❓ Page non analysée | **Non vérifié** |
| `eadministration.gouv.ci` / `www.eadministration.ci` | (portail eAdministration) | ⚠️ L’annuaire renvoie vers `http://www.eadministration.ci/` (en `.ci`, en http) | ❓ `eadministration.gouv.ci` n’a pas répondu ; `www.eadministration.ci` non consulté | **Non vérifié** |
| `www.nic.ci` | NIC.CI (registre du `.ci`) | — | ❓ N’a pas répondu | **Non vérifié** : la règle de réservation de `.gouv.ci` reste inconnue |

**À exclure (rappel de l’audit) :** `gociv.ci` (imite le portail officiel), `sitetest.oneci.ci` (site de test), `pscnam.ci` (faute de frappe sur une page officielle).

---

## 3. Organismes candidats

Seuls les éléments lus sur les sites eux-mêmes sont repris. **Tutelles et compétences restent à confirmer** dans des textes officiels (décrets).

| Identifiant proposé | Nom (tel qu’affiché) | Preuve d’identité lue | Hôte candidat | Tutelle | Vérification |
|---|---|---|---|---|---|
| `oneci` | Office National de l’Etat Civil et de l’Identification | Décret n° 2019-458 du 22 mai 2019 cité sur `www.oneci.ci/qui-sommes-nous` (le texte du décret n’a pas été lu) | `www.oneci.ci` (C1 non rempli) | ❓ | Candidat |
| `dgi` | Direction Générale des Impôts | Portail e-impôts ; page DGI sur `finances.gouv.ci` | `e-impots.gouv.ci` | ❓ (rattachement au ministère chargé des finances affiché par `finances.gouv.ci`, mais intitulé actuel non vérifié) | Candidat |
| `cnps` | Caisse Nationale de Prévoyance Sociale (IPS-CNPS) | `e.cnps.ci`, `www.cnps.ci` | `e.cnps.ci` | ❓ | Candidat |
| `ips-cnam` | Caisse Nationale d’Assurance Maladie (IPS-CNAM) | `ipscnam.ci` | `ipscnam.ci` | ❓ | Candidat |
| `ministere-justice` | Ministère de la Justice et des Droits de l’Homme | Mentions légales de `e-justice.ci` | `e-justice.ci` | — | Candidat |
| `cepici` | Centre de Promotion des Investissements en Côte d’Ivoire | `cepici.ci` | `cepici.ci` (C1 à trancher) | ❓ | Candidat |

Les preuves d’un organisme doivent être publiées sur un domaine du registre (règle technique de la Phase 3.2). Les preuves ci-dessus ne deviendront utilisables qu’une fois leurs domaines validés.

---

## 4. Décisions requises du propriétaire

1. **Racine de confiance.** Choisir la ou les racines : `www.gouv.ci` (identité ✅, liée par le SGG) et/ou `web.sgg.gouv.ci` (identité propre ⚠️). Ou bien décider d’une autre règle.
2. **Annuaire `annuaire.gouv.ci`.** L’écarter comme preuve C1 tant qu’il n’est pas à jour (recommandé).
3. **Redirections.** Une redirection 301 depuis un hôte lié par un portail (cas CEPICI : `www.cepici.gouv.ci` vers `cepici.ci`) vaut-elle critère C1 ?
4. **Portails de service** (`e-impots.gouv.ci`, `e.cnps.ci`, `ipscnam.ci`, `e-justice.ci`). Les accepter comme sources, sachant qu’ils servent surtout aux démarches en ligne. Les pages d’information générale sont parfois sur un autre hôte (`www.cnps.ci`).
5. **ONECI.** Poursuivre la recherche d’un lien depuis un portail validé, ou reporter.
6. **Entrées à valider en premier :** parmi celles dont les deux critères paraissent remplis (`servicepublic.gouv.ci`, `e-impots.gouv.ci`, `e.cnps.ci`, `ipscnam.ci`, `e-justice.ci`), lesquelles faire entrer au registre, après revérification le jour de la validation.

---

## Annexe : journal des consultations (2 décembre 2026)

| URL consultée | Réponse | Empreinte SHA-256 (début) |
|---|---|---|
| https://www.gouv.ci/ | 200 (403 sans en-tête de navigateur) | `1c4527bd292bf7b6` |
| https://www.gouv.ci/services | 200 | `96ce30b1ffd8af1b` |
| https://www.gouv.ci/mentions-legales | 200 | `7323988ad1a0eb2d` |
| https://web.sgg.gouv.ci/gouvernement-de-cote-d-ivoire | 200 | `44dbeceb78b1faf9` |
| https://web.sgg.gouv.ci/mentions-legales | 200 | `1a2beff59e8da0f4` |
| https://web.sgg.gouv.ci/journal-officiel | 200 | `f47d5ae81ef40add` |
| https://annuaire.gouv.ci/ | 200 | `dc4732dc29b959f2` |
| https://annuaire.gouv.ci/accueil/liste_institution/ministres | 200 | `699dbab09837bc9e` |
| https://servicepublic.gouv.ci/accueil/presentation/1/2 | 200 | `8de9bdab5368511b` |
| https://www.oneci.ci/qui-sommes-nous | 200 | `fb4addb2063d7a26` |
| https://www.dgi.gouv.ci/ | 200 | `c16f4d664bdc8963` |
| https://dgi.gouv.ci/site/ | **404** | `80c3fe2ae1062abf` |
| https://e-impots.gouv.ci/ | 200 | `7b78d697560b481d` |
| https://finances.gouv.ci/les-directions-et-services/direction-generale-des-impots | 200 | `d15a8e64ebc4efe4` |
| https://www.cnps.ci/ | 200 | `c787e26560f8d6a0` |
| https://e.cnps.ci/ | 200 | `8332a4eea81ad9cf` |
| https://ipscnam.ci/ | 200 | `18929498b97fc6b7` |
| https://cepici.ci/ | 200 (après 301 depuis `www.cepici.gouv.ci` et `cepici.gouv.ci`) | `5640650524472d9e` |
| https://e-justice.ci/ | 200 | `9a147c424321f142` |
| https://e-justice.ci/mentions-legales | 200 | `b33a7a693e11d44a` |
| https://www.ipscnam.ci/ | 302 vers `ecnam.ipscnam.ci/login.php` | — |
| https://gouv.ci/, https://eadministration.gouv.ci/, https://www.nic.ci/, https://justice.gouv.ci/, https://justice.ci/ | Pas de réponse | — |
