// Champs du formulaire « Mon site a un problème » (/site-pirate/) :
// partagés par la page et le Worker qui le reçoit.

export const problemes = [
  { valeur: 'pirate', libelle: 'Piraté ou modifié sans mon accord' },
  { valeur: 'lent', libelle: 'Devenu très lent' },
  { valeur: 'panne', libelle: 'Inaccessible ou en panne' },
  { valeur: 'autre', libelle: 'Autre chose' },
];

// Longueurs maximales, vérifiées dans la page (maxlength) et dans le Worker.
export const limitesDepannage = {
  nom: 100,
  email: 200,
  telephone: 30,
  site: 200,
  message: 3000,
};
