// Communes où VB Info intervient. Sert au pied de page, à la page « Où j'interviens »,
// à la page Villers-Bocage et aux données structurées (areaServed).
//
// TODO(Adam) : valider cette liste (ajouter, retirer, ordre). Proposition reprise du brief.
// `page` : une page dédiée existe. N'en créer une que si son contenu est réellement propre
// à la commune (pas de page clonée où seul le nom change).

export interface Commune {
  nom: string;
  slug: string;
  page: boolean;
}

export const communes: Commune[] = [
  { nom: 'Villers-Bocage', slug: 'villers-bocage', page: true },
  { nom: 'Les Monts d’Aunay', slug: 'les-monts-d-aunay', page: false },
  { nom: 'Tilly-sur-Seulles', slug: 'tilly-sur-seulles', page: false },
  { nom: 'Évrecy', slug: 'evrecy', page: false },
  { nom: 'Caumont-sur-Aure', slug: 'caumont-sur-aure', page: false },
  { nom: 'Noyers-Missy', slug: 'noyers-missy', page: false },
  { nom: 'Seulline', slug: 'seulline', page: false },
  { nom: 'Val d’Arry', slug: 'val-d-arry', page: false },
  { nom: 'Caen', slug: 'caen', page: false },
];

export const lienCommune = (c: Commune) => `/creation-site-internet/${c.slug}/`;

/** areaServed pour le JSON-LD : une entrée City par commune. */
export const zonesJsonLd = communes.map((c) => ({ '@type': 'City', name: c.nom }));
