import type { Categorie, CategorieId } from './types';

/** Identifiants des catégories (utilisés par le schéma des fiches). */
export const CATEGORIE_IDS = [
  'etat-civil',
  'identite-voyage',
  'education',
  'emploi-travail',
  'entreprise',
  'foncier-logement',
  'justice',
  'sante-social',
  'transport',
  'fiscalite',
] as const;

/**
 * Classement thématique PROVISOIRE servant à organiser le site.
 * Ces catégories ne décrivent aucune procédure officielle ;
 * la liste est à valider avant la mise en ligne des premiers contenus.
 */
export const CATEGORIES: Categorie[] = [
  { id: 'etat-civil', nom: 'État civil', description: 'Naissance, mariage, décès et documents associés.' },
  { id: 'identite-voyage', nom: 'Identité et voyage', description: 'Documents d’identité et de voyage.' },
  { id: 'education', nom: 'Éducation', description: 'Scolarité, examens et diplômes.' },
  { id: 'emploi-travail', nom: 'Emploi et travail', description: 'Recherche d’emploi et vie professionnelle.' },
  { id: 'entreprise', nom: 'Entreprise', description: 'Création et gestion d’une activité.' },
  { id: 'foncier-logement', nom: 'Foncier et logement', description: 'Terrain, construction et habitation.' },
  { id: 'justice', nom: 'Justice', description: 'Documents et démarches judiciaires.' },
  { id: 'sante-social', nom: 'Santé et social', description: 'Couverture santé et protection sociale.' },
  { id: 'transport', nom: 'Transport', description: 'Permis de conduire et véhicules.' },
  { id: 'fiscalite', nom: 'Fiscalité', description: 'Impôts et obligations fiscales.' },
];

export function getCategorie(id: CategorieId): Categorie | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
