#!/usr/bin/env node
// Tests unitaires des registres de confiance et du contrôle des URL (src/lib/registres.ts).
// T1 : contrôle des URL ; T2 : registre des domaines ; T3 : registre des organismes ; règle des 6 mois (D4).
// Toutes les données sont FICTIVES (example.org, réservé par la RFC 2606).
import {
  ajouterMois,
  analyserUrlSource,
  dateExpiration,
  domainesEnVigueur,
  estDateIsoValide,
  estExpire,
  estUrlAutorisee,
  organismesEnVigueur,
  validerRegistres,
} from '../../src/lib/registres.ts';

const AUJOURDHUI = '2026-02-01';
const clone = (o) => structuredClone(o);

/* Registres fictifs valides servant de base -------------------------------- */
const preuve = (url, consulteeLe = '2026-01-10') => ({ url, titre: '[FICTIF] preuve', consulteeLe });
const ORGS = [
  { id: 'fictif-portail', nom: '[FICTIF] Portail', preuves: [preuve('https://portail.example.org/id')], verifieLe: '2026-01-12', validePar: '[FICTIF] testeur' },
  { id: 'fictif-org', nom: '[FICTIF] Organisme', sigle: 'TEST', preuves: [preuve('https://example.org/id')], verifieLe: '2026-01-12', validePar: '[FICTIF] testeur' },
];
const DOMS = [
  {
    domaine: 'portail.example.org', organismeId: 'fictif-portail', portailInstitutionnel: true, racineDeConfiance: true,
    preuves: { pageIdentite: preuve('https://portail.example.org/id') }, verifieLe: '2026-01-12', validePar: '[FICTIF] testeur',
  },
  {
    domaine: 'example.org', organismeId: 'fictif-org', portailInstitutionnel: false,
    preuves: { lienDepuisPortail: preuve('https://portail.example.org/annuaire'), pageIdentite: preuve('https://example.org/id') },
    verifieLe: '2026-01-12', validePar: '[FICTIF] testeur',
  },
];
const base = () => ({ domaines: clone(DOMS), organismes: clone(ORGS), aujourdHui: AUJOURDHUI });

/* Petit outil de test ------------------------------------------------------ */
let total = 0;
let echecs = 0;
function verifier(nom, condition, detail = '') {
  total++;
  if (condition) console.log(`✓ ${nom}`);
  else {
    echecs++;
    console.log(`✗ ${nom}${detail ? `\n   ${detail}` : ''}`);
  }
}
/** Le registre modifié doit être refusé avec un message contenant `attendu`. */
function refuse(nom, modifier, attendu) {
  const e = base();
  modifier(e);
  const { erreurs } = validerRegistres(e);
  verifier(nom, erreurs.some((m) => m.includes(attendu)), `attendu : « ${attendu} » ; obtenu : ${JSON.stringify(erreurs)}`);
}

/* T1 – Contrôle des URL ---------------------------------------------------- */
console.log('— T1 : contrôle des URL de sources');
const D = DOMS;
verifier('hôte exact enregistré : accepté', estUrlAutorisee('https://example.org/page', D));
verifier('majuscules dans l’URL : acceptées (normalisées)', estUrlAutorisee('https://EXAMPLE.ORG/page', D));
verifier('port 443 explicite (port standard) : accepté', estUrlAutorisee('https://example.org:443/page', D));
verifier('sous-domaine non enregistré : refusé', !estUrlAutorisee('https://sous.example.org/page', D));
verifier('sous-sous-domaine non enregistré : refusé', !estUrlAutorisee('https://a.b.example.org/page', D));
verifier('domaine parent non enregistré : refusé', !estUrlAutorisee('https://org/page', D));
verifier('www non enregistré : refusé', !estUrlAutorisee('https://www.example.org/page', D));
verifier('http : refusé', !estUrlAutorisee('http://example.org/page', D));
verifier('port non standard 8443 : refusé', !estUrlAutorisee('https://example.org:8443/page', D));
verifier('port non standard 80 en https : refusé', !estUrlAutorisee('https://example.org:80/page', D));
verifier('message explicite pour le port', analyserUrlSource('https://example.org:8443/').raison?.includes('port non standard'));
verifier('identifiants dans l’URL : refusés', !estUrlAutorisee('https://user:pass@example.org/page', D));
verifier('tromperie par « @ » : refusée', !estUrlAutorisee('https://example.org@pirate.test/page', D));
verifier('faux domaine par suffixe : refusé', !estUrlAutorisee('https://example.org.pirate.test/', D));
verifier('domaine dont le nom finit pareil : refusé', !estUrlAutorisee('https://fauxexample.org/', D));
verifier('URL officielle en paramètre : refusée', !estUrlAutorisee('https://pirate.test/?u=https://example.org', D));
verifier('point final : refusé', !estUrlAutorisee('https://example.org./page', D));
verifier('adresse IP : refusée', !estUrlAutorisee('https://93.184.216.34/', D));
verifier('javascript: : refusé', !estUrlAutorisee('javascript:alert(1)', D));
verifier('URL invalide : refusée', !estUrlAutorisee('pas une url', D));
verifier('registre vide : tout est refusé', !estUrlAutorisee('https://example.org/page', []));

/* T2 – Registre des domaines ----------------------------------------------- */
console.log('\n— T2 : registre des domaines');
verifier('registres fictifs de référence : valides', validerRegistres(base()).erreurs.length === 0, JSON.stringify(validerRegistres(base()).erreurs));
verifier('registres vides (production) : valides', validerRegistres({ domaines: [], organismes: [], aujourdHui: AUJOURDHUI }).erreurs.length === 0);
refuse('majuscules dans le domaine', (e) => { e.domaines[1].domaine = 'Example.org'; }, 'minuscules obligatoires');
refuse('protocole dans le domaine', (e) => { e.domaines[1].domaine = 'https://example.org'; }, 'format invalide');
refuse('chemin dans le domaine', (e) => { e.domaines[1].domaine = 'example.org/page'; }, 'format invalide');
refuse('port dans le domaine', (e) => { e.domaines[1].domaine = 'example.org:443'; }, 'format invalide');
refuse('joker dans le domaine', (e) => { e.domaines[1].domaine = '*.example.org'; }, 'format invalide');
refuse('point final dans le domaine', (e) => { e.domaines[1].domaine = 'example.org.'; }, 'format invalide');
refuse('adresse IP comme domaine', (e) => { e.domaines[1].domaine = '93.184.216.34'; }, 'format invalide');
refuse('domaine sans extension', (e) => { e.domaines[1].domaine = 'localhost'; }, 'format invalide');
refuse('domaine en double', (e) => { e.domaines.push(clone(e.domaines[1])); }, 'domaine en double');
refuse('ancienne option inclureSousDomaines : refusée', (e) => { e.domaines[1].inclureSousDomaines = true; }, 'propriété inconnue « inclureSousDomaines »');
refuse('organisme propriétaire inexistant', (e) => { e.domaines[1].organismeId = 'organisme-inconnu'; }, 'organisme inexistant');
refuse('preuves absentes', (e) => { delete e.domaines[1].preuves; }, 'preuves obligatoires');
refuse('page d’identité absente', (e) => { delete e.domaines[1].preuves.pageIdentite; }, 'page d’identité : preuve absente');
refuse('lien depuis un portail absent', (e) => { delete e.domaines[1].preuves.lienDepuisPortail; }, 'lien depuis un portail : preuve absente');
refuse('page d’identité sur un autre domaine', (e) => { e.domaines[1].preuves.pageIdentite.url = 'https://portail.example.org/id'; }, 'doit être publiée sur le domaine lui-même');
refuse('lien depuis un site qui n’est pas un portail', (e) => { e.domaines[1].preuves.lienDepuisPortail.url = 'https://autre.example.net/x'; }, 'n’est pas un portail institutionnel validé');
refuse('lien depuis le domaine lui-même', (e) => { e.domaines[1].preuves.lienDepuisPortail.url = 'https://example.org/x'; }, 'doit provenir d’un autre domaine');
refuse('preuve en http', (e) => { e.domaines[1].preuves.pageIdentite.url = 'http://example.org/id'; }, 'https obligatoire');
refuse('preuve avec port non standard', (e) => { e.domaines[1].preuves.pageIdentite.url = 'https://example.org:8443/id'; }, 'port non standard');
refuse('titre de preuve vide', (e) => { e.domaines[1].preuves.pageIdentite.titre = ' '; }, 'titre de la preuve absent');
refuse('date invalide (30 février)', (e) => { e.domaines[1].verifieLe = '2026-02-30'; }, 'date invalide');
refuse('date au mauvais format', (e) => { e.domaines[1].verifieLe = '12/01/2026'; }, 'date invalide');
refuse('date de vérification future', (e) => { e.domaines[1].verifieLe = '2026-03-01'; }, 'date future');
refuse('date de consultation future', (e) => { e.domaines[1].preuves.pageIdentite.consulteeLe = '2027-01-01'; }, 'date future');
refuse('preuve consultée après la vérification', (e) => { e.domaines[1].preuves.pageIdentite.consulteeLe = '2026-01-20'; }, 'consultée après la date de vérification');
refuse('validePar absent', (e) => { e.domaines[1].validePar = ''; }, 'validePar obligatoire');
refuse('portailInstitutionnel non booléen', (e) => { e.domaines[1].portailInstitutionnel = 'oui'; }, 'portailInstitutionnel doit valoir');
refuse('racine qui n’est pas un portail', (e) => { e.domaines[0].portailInstitutionnel = false; }, 'une racine de confiance doit être un portail');
refuse('chaîne circulaire sans racine', (e) => {
  delete e.domaines[0].racineDeConfiance;
  e.domaines[0].preuves.lienDepuisPortail = preuve('https://autre-portail.example.org/x');
  e.domaines.push({ ...clone(e.domaines[0]), domaine: 'autre-portail.example.org',
    preuves: { lienDepuisPortail: preuve('https://portail.example.org/x'), pageIdentite: preuve('https://autre-portail.example.org/id') } });
}, 'chaîne de confiance rompue ou circulaire');

/* T3 – Registre des organismes --------------------------------------------- */
console.log('\n— T3 : registre des organismes');
refuse('identifiant d’organisme invalide', (e) => { e.organismes[1].id = 'Organisme Test'; }, 'identifiant invalide');
refuse('identifiant d’organisme en double', (e) => { e.organismes.push(clone(e.organismes[1])); }, 'identifiant en double');
refuse('nom officiel absent', (e) => { e.organismes[1].nom = ''; }, 'nom officiel obligatoire');
refuse('organisme sans preuve', (e) => { e.organismes[1].preuves = []; }, 'au moins une preuve est obligatoire');
refuse('preuve d’organisme hors registre des domaines', (e) => { e.organismes[1].preuves[0].url = 'https://non-enregistre.example.net/x'; }, 'domaine enregistré');
refuse('date de vérification d’organisme future', (e) => { e.organismes[1].verifieLe = '2026-12-31'; }, 'date future');
refuse('propriété inconnue sur un organisme', (e) => { e.organismes[1].tutelle = 'non vérifiée'; }, 'propriété inconnue « tutelle »');

/* D4 – Validité de 6 mois -------------------------------------------------- */
console.log('\n— D4 : validité de six mois');
verifier('dates ISO : 2026-02-28 valide, 2026-02-29 invalide', estDateIsoValide('2026-02-28') && !estDateIsoValide('2026-02-29'));
verifier('ajouterMois : 2026-01-12 + 6 mois = 2026-07-12', ajouterMois('2026-01-12', 6) === '2026-07-12');
verifier('ajouterMois : fin de mois ramenée (2026-08-31 + 6 = 2027-02-28)', ajouterMois('2026-08-31', 6) === '2027-02-28');
verifier('expiration le jour J : encore valide (2026-07-12)', !estExpire('2026-01-12', '2026-07-12'));
verifier('expiration à J+1 : expirée (2026-07-13)', estExpire('2026-01-12', '2026-07-13'));
{
  const e = { ...base(), aujourdHui: '2026-07-13' };
  const r = validerRegistres(e);
  verifier('vérification de plus de 6 mois : pas d’erreur bloquante du registre', r.erreurs.length === 0, JSON.stringify(r.erreurs));
  verifier('vérification de plus de 6 mois : alerte explicite pour le domaine',
    r.alertes.some((a) => a.includes('Vérification expirée : domaine « example.org »') && a.includes('Nouvelle vérification requise')));
  verifier('vérification de plus de 6 mois : alerte explicite pour l’organisme',
    r.alertes.some((a) => a.includes('organisme « fictif-org »')));
  verifier('domaine expiré : retiré des domaines utilisables pour une publication',
    domainesEnVigueur(e.domaines, e.aujourdHui).length === 0);
  verifier('organisme expiré : retiré des organismes utilisables', organismesEnVigueur(e.organismes, e.aujourdHui).length === 0);
  verifier('aucune date n’est modifiée par la validation (pas de renouvellement automatique)',
    e.domaines[1].verifieLe === '2026-01-12' && e.organismes[1].verifieLe === '2026-01-12');
}
{
  const e = base();
  e.domaines[0].verifieLe = '2025-07-01'; // portail racine expiré
  e.domaines[0].preuves.pageIdentite.consulteeLe = '2025-07-01';
  const enVigueur = domainesEnVigueur(e.domaines, e.aujourdHui).map((d) => d.domaine);
  verifier('portail de la chaîne expiré : le domaine qui en dépend n’est plus utilisable', !enVigueur.includes('example.org'), JSON.stringify(enVigueur));
}
verifier('dans les délais : domaines utilisables', domainesEnVigueur(DOMS, AUJOURDHUI).length === 2);
verifier('date d’expiration affichable', dateExpiration('2026-01-12') === '2026-07-12');

console.log(echecs ? `\n${echecs}/${total} test(s) en échec.` : `\n✓ ${total} tests conformes.`);
process.exit(echecs ? 1 : 0);
