// Champs du formulaire de devis : partagés par la page /devis/ et le Worker qui le reçoit.
// Modifier une option ici la change des deux côtés.

export const formules = [
  { valeur: 'une-page', libelle: 'Site d’une page' },
  { valeur: 'cinq-pages', libelle: 'Site jusqu’à 5 pages' },
  { valeur: 'a-definir', libelle: 'Je ne sais pas encore' },
];

export const contenus = [
  { valeur: 'fournis', libelle: 'Je fournis mes textes et mes photos' },
  { valeur: 'en-partie', libelle: 'J’en ai une partie' },
  { valeur: 'redaction', libelle: 'Je souhaite que vous les rédigiez (option)' },
];

export const delais = [
  { valeur: 'des-que-possible', libelle: 'Dès que possible' },
  { valeur: '1-3-mois', libelle: 'Dans 1 à 3 mois' },
  { valeur: 'sans-date', libelle: 'Pas de date précise' },
];

// Longueurs maximales, vérifiées dans la page (maxlength) et dans le Worker.
export const limites = {
  nom: 100,
  entreprise: 120,
  activite: 120,
  commune: 80,
  email: 200,
  telephone: 30,
  site_actuel: 200,
  message: 3000,
};
