// Worker de vb-info.fr : sert le site statique et reçoit les formulaires.
// Passent par ce code :
//   /devis/envoyer        demande de devis            (voir run_worker_first dans wrangler.jsonc)
//   /site-pirate/envoyer  « Mon site a un problème »  (idem)
//   les adresses qui ne correspondent à aucun fichier du site
//
// Envoi : liaison EMAIL (wrangler.jsonc) depuis devis@vb-info.fr, vers le secret
// DEVIS_DESTINATAIRE défini dans Cloudflare (Worker vb-info > Variables et secrets).
// Si l’un des deux manque, le visiteur est renvoyé vers la page d’erreur du formulaire.

import { formules, contenus, delais, limites } from '../src/data/devis.js';
import { problemes, limitesDepannage } from '../src/data/depannage.js';

const TAILLE_MAX = 16 * 1024;
const EXPEDITEUR = { email: 'devis@vb-info.fr', name: 'Site VB Info' };
const EMAIL_VALIDE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const TELEPHONE_VALIDE = /^[0-9+().\s-]{6,30}$/;

const FORMULAIRES = {
  '/devis/envoyer': {
    nom: 'Devis',
    page: '/devis/',
    merci: '/devis/merci/',
    erreur: '/devis/erreur/',
    lire: lireDevis,
    objet: (x) => `Demande de devis : ${x.entreprise} (${x.commune})`,
    corps: corpsDevis,
  },
  '/site-pirate/envoyer': {
    nom: 'Dépannage',
    page: '/site-pirate/',
    merci: '/site-pirate/merci/',
    erreur: '/site-pirate/erreur/',
    lire: lireDepannage,
    objet: (x) => `Site en difficulté : ${x.site} (${x.probleme})`,
    corps: corpsDepannage,
  },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const formulaire = FORMULAIRES[url.pathname.replace(/\/$/, '')];
    if (formulaire) {
      if (request.method !== 'POST') return rediriger(url, formulaire.page);
      return traiter(request, env, url, formulaire);
    }
    return sansMemoriserLesErreurs(await env.ASSETS.fetch(request));
  },
};

// public/_headers fait garder un an tout ce qui est sous /_astro/, même une erreur 404.
// Or, pendant une mise en ligne, un fichier peut manquer quelques secondes : sans ceci,
// le navigateur du visiteur garderait la page sans mise en forme.
function sansMemoriserLesErreurs(reponse) {
  if (reponse.status < 400) return reponse;
  const copie = new Response(reponse.body, reponse);
  copie.headers.set('Cache-Control', 'no-store');
  return copie;
}

async function traiter(request, env, url, f) {
  // Formulaire envoyé depuis ce site uniquement.
  const origine = request.headers.get('Origin');
  if (origine && origine !== url.origin) return new Response('Origine refusée', { status: 403 });

  const type = request.headers.get('Content-Type') || '';
  if (!type.startsWith('application/x-www-form-urlencoded') && !type.startsWith('multipart/form-data')) {
    return rediriger(url, f.erreur);
  }
  if (Number(request.headers.get('Content-Length') || 0) > TAILLE_MAX) return rediriger(url, f.erreur);

  let donnees;
  try {
    donnees = await request.formData();
  } catch {
    return rediriger(url, f.erreur);
  }

  // Champ piège invisible : un humain le laisse vide. On ne signale rien au robot.
  // Nom volontairement neutre, pour que le remplissage automatique du navigateur l'ignore.
  if (texte(donnees, 'vb_zx_verif')) {
    console.log(`${f.nom} ignoré : champ piège rempli.`);
    return rediriger(url, f.merci);
  }

  const demande = f.lire(donnees);
  if (!demande || donnees.get('consentement') !== 'oui') {
    console.log(`${f.nom} refusé : champ manquant ou invalide.`);
    return rediriger(url, f.erreur);
  }

  if (!env.EMAIL || !env.DEVIS_DESTINATAIRE) {
    console.error(`${f.nom} non envoyé : liaison EMAIL ou secret DEVIS_DESTINATAIRE absent.`);
    return rediriger(url, f.erreur);
  }

  try {
    await env.EMAIL.send({
      from: EXPEDITEUR,
      to: env.DEVIS_DESTINATAIRE,
      replyTo: { email: demande.email, name: demande.nom },
      subject: f.objet(demande),
      text: f.corps(demande),
    });
  } catch (erreur) {
    console.error(`Échec de l’envoi (${f.nom}) :`, erreur?.code || '', erreur?.message || erreur);
    return rediriger(url, f.erreur);
  }

  console.log(`${f.nom} envoyé.`);
  return rediriger(url, f.merci);
}

function lireDevis(d) {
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
  return verifier(demande, limites);
}

function lireDepannage(d) {
  const demande = {
    nom: texte(d, 'nom'),
    email: texte(d, 'email'),
    telephone: texte(d, 'telephone'),
    site: texte(d, 'site'),
    probleme: choix(d, 'probleme', problemes),
    message: texte(d, 'message', true),
    rappel: d.get('rappel') === 'oui',
  };

  const obligatoires = ['nom', 'email', 'site', 'probleme', 'message'];
  if (obligatoires.some((champ) => !demande[champ])) return null;
  return verifier(demande, limitesDepannage);
}

// Contrôles communs : longueurs, e-mail, téléphone, rappel demandé sans numéro.
function verifier(demande, limitesChamps) {
  for (const [champ, max] of Object.entries(limitesChamps)) {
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

function corpsDevis(x) {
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

function corpsDepannage(x) {
  return [
    'Nouvelle demande « Mon site a un problème » reçue depuis vb-info.fr.',
    '',
    `Nom : ${x.nom}`,
    `E-mail : ${x.email}`,
    `Téléphone : ${x.telephone || 'non renseigné'}`,
    `Préfère être rappelé : ${x.rappel ? 'oui' : 'non'}`,
    '',
    `Site concerné : ${x.site}`,
    `Problème : ${x.probleme}`,
    '',
    'Description :',
    x.message,
    '',
    'Répondre à cet e-mail écrit directement au demandeur.',
  ].join('\n');
}

function rediriger(url, chemin) {
  return Response.redirect(new URL(chemin, url.origin).href, 303);
}
