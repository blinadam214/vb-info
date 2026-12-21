// Worker de vb-info.fr : sert le site statique et reçoit le formulaire de devis.
// Seule l’adresse /devis/envoyer passe par ce code (voir run_worker_first dans wrangler.jsonc).
//
// Pour activer l’envoi des e-mails (une fois vb-info.fr actif chez Cloudflare) :
//   1. Email Service > Email Sending : ajouter le domaine vb-info.fr.
//   2. Dans wrangler.jsonc, ajouter : "send_email": [{ "name": "EMAIL" }]
//   3. Worker vb-info > Paramètres > Variables et secrets : secret DEVIS_DESTINATAIRE
//      (l’adresse qui reçoit les demandes ; elle n’apparaît ni dans le site ni dans le dépôt).
// Tant que ces trois points manquent, le visiteur est renvoyé vers /devis/erreur/.

import { formules, contenus, delais, limites } from '../src/data/devis.js';

const TAILLE_MAX = 16 * 1024;
const EXPEDITEUR = { email: 'devis@vb-info.fr', name: 'Site VB Info' };
const EMAIL_VALIDE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const TELEPHONE_VALIDE = /^[0-9+().\s-]{6,30}$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/devis/envoyer' || url.pathname === '/devis/envoyer/') {
      if (request.method !== 'POST') return rediriger(url, '/devis/');
      return traiterDevis(request, env, url);
    }
    return env.ASSETS.fetch(request);
  },
};

async function traiterDevis(request, env, url) {
  // Formulaire envoyé depuis ce site uniquement.
  const origine = request.headers.get('Origin');
  if (origine && origine !== url.origin) return new Response('Origine refusée', { status: 403 });

  const type = request.headers.get('Content-Type') || '';
  if (!type.startsWith('application/x-www-form-urlencoded') && !type.startsWith('multipart/form-data')) {
    return rediriger(url, '/devis/erreur/');
  }
  if (Number(request.headers.get('Content-Length') || 0) > TAILLE_MAX) return rediriger(url, '/devis/erreur/');

  let donnees;
  try {
    donnees = await request.formData();
  } catch {
    return rediriger(url, '/devis/erreur/');
  }

  // Champ piège invisible : un humain le laisse vide. On ne signale rien au robot.
  if (texte(donnees, 'adresse_complementaire')) return rediriger(url, '/devis/merci/');

  const demande = lireDemande(donnees);
  if (!demande) return rediriger(url, '/devis/erreur/');

  if (!env.EMAIL || !env.DEVIS_DESTINATAIRE) {
    console.error('Devis non envoyé : liaison EMAIL ou secret DEVIS_DESTINATAIRE absent.');
    return rediriger(url, '/devis/erreur/');
  }

  try {
    await env.EMAIL.send({
      from: EXPEDITEUR,
      to: env.DEVIS_DESTINATAIRE,
      replyTo: { email: demande.email, name: demande.nom },
      subject: `Demande de devis : ${demande.entreprise} (${demande.commune})`,
      text: corpsTexte(demande),
    });
  } catch (erreur) {
    console.error('Échec de l’envoi du devis :', erreur?.code || '', erreur?.message || erreur);
    return rediriger(url, '/devis/erreur/');
  }

  return rediriger(url, '/devis/merci/');
}

function lireDemande(d) {
  const demande = {
    nom: texte(d, 'nom'),
    entreprise: texte(d, 'entreprise'),
    activite: texte(d, 'activite'),
    commune: texte(d, 'commune'),
    email: texte(d, 'email'),
    telephone: texte(d, 'telephone'),
    site_actuel: texte(d, 'site_actuel'),
    message: texte(d, 'message', true),
    formule: choix(d, 'formule', formules),
    contenus: choix(d, 'contenus', contenus),
    delai: choix(d, 'delai', delais),
    rappel: d.get('rappel') === 'oui',
  };

  const obligatoires = ['nom', 'entreprise', 'activite', 'commune', 'email', 'message', 'formule', 'contenus', 'delai'];
  if (obligatoires.some((champ) => !demande[champ])) return null;
  if (d.get('consentement') !== 'oui') return null;
  for (const [champ, max] of Object.entries(limites)) {
    if (demande[champ] && demande[champ].length > max) return null;
  }
  if (!EMAIL_VALIDE.test(demande.email)) return null;
  if (demande.telephone && !TELEPHONE_VALIDE.test(demande.telephone)) return null;
  if (demande.rappel && !demande.telephone) return null;
  return demande;
}

// Texte nettoyé. Hors message, les retours à la ligne sont supprimés (objet et en-têtes de l’e-mail).
function texte(d, champ, multiligne = false) {
  const valeur = d.get(champ);
  if (typeof valeur !== 'string') return '';
  const propre = valeur.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '');
  return (multiligne ? propre : propre.replace(/\s+/g, ' ')).trim();
}

function choix(d, champ, options) {
  const valeur = d.get(champ);
  return options.find((o) => o.valeur === valeur)?.libelle || '';
}

function corpsTexte(x) {
  return [
    'Nouvelle demande de devis reçue depuis vb-info.fr.',
    '',
    `Nom : ${x.nom}`,
    `Entreprise : ${x.entreprise}`,
    `Activité : ${x.activite}`,
    `Commune : ${x.commune}`,
    `E-mail : ${x.email}`,
    `Téléphone : ${x.telephone || 'non renseigné'}`,
    `Préfère être rappelé : ${x.rappel ? 'oui' : 'non'}`,
    '',
    `Formule : ${x.formule}`,
    `Textes et photos : ${x.contenus}`,
    `Délai souhaité : ${x.delai}`,
    `Site actuel : ${x.site_actuel || 'aucun'}`,
    '',
    'Projet :',
    x.message,
    '',
    'Répondre à cet e-mail écrit directement au demandeur.',
  ].join('\n');
}

function rediriger(url, chemin) {
  return Response.redirect(new URL(chemin, url.origin).href, 303);
}
