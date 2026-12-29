// Questions de la FAQ (page /questions/ et FAQ locales). Sert à la fois à l'affichage et au JSON-LD FAQPage.
// `reponse` est du texte simple : c'est lui qui est repris mot pour mot dans le JSON-LD.
// Une question avec `aRemplacer` reste affichée, mais n'entre pas dans le JSON-LD
// tant que l'information manque.

export interface QuestionFaq {
  question: string;
  reponse: string;
  /** Lien affiché après la réponse (hors JSON-LD). */
  lien?: { texte: string; href: string };
  /** Information encore manquante, affichée en surligné. */
  aRemplacer?: string;
}

export const faq: QuestionFaq[] = [
  {
    question: 'Quel est le coût d’un site web\u00a0?',
    reponse:
      'Pendant l’offre de lancement, 350\u00a0€ TTC pour un site d’une page et 690\u00a0€ TTC pour un site jusqu’à cinq pages, puis 35\u00a0€ TTC par mois pour l’hébergement, la maintenance et la sécurité. Le devis écrit confirme le prix définitif avant tout engagement de votre part.',
    lien: { texte: 'Voir le détail des tarifs', href: '/prestations/#tarifs' },
  },
  {
    question: 'Que comprend l’abonnement de 35\u00a0€ par mois\u00a0?',
    reponse:
      'L’hébergement, le renouvellement du nom de domaine, les mises à jour, les sauvegardes, la correction des pannes et une modification mineure de texte ou de photo par mois.',
  },
  {
    question: 'Que se passe-t-il après les 12 mois\u00a0?',
    reponse:
      'L’abonnement est souscrit pour 12 mois. Il est ensuite résiliable à tout moment, avec un préavis d’un mois. Si vous partez, je vous remets l’intégralité du site sans frais.',
  },
  {
    question: 'Quel est le délai de mise en ligne\u00a0?',
    reponse:
      'Deux semaines pour un site d’une page, trois à quatre semaines pour un site jusqu’à cinq pages. Ce délai court à compter de la réception de vos textes et photos.',
  },
  {
    question: 'À qui appartient le site\u00a0?',
    reponse:
      'À vous. Le nom de domaine est enregistré à votre nom et, en cas de résiliation, je vous remets l’intégralité du site sans frais.',
    lien: { texte: 'Voir les conditions', href: '/prestations/#propriete' },
  },
  {
    question: 'Je n’ai ni textes ni photos\u00a0: comment fait-on\u00a0?',
    reponse:
      'Je peux rédiger les textes avec vous, en option. Pour les photos, vos propres images, même prises au téléphone, sont préférables aux images de banque.',
  },
  {
    question: 'Pourrai-je modifier mon site moi-même\u00a0?',
    reponse:
      'Le site ne comporte pas d’espace d’administration, ce qui le rend nettement plus difficile à pirater. Vous me transmettez vos demandes de modification et je les réalise. Une modification mineure par mois est comprise dans l’abonnement.',
  },
  {
    question: 'Mon site sera-t-il bien référencé sur Google\u00a0?',
    reponse:
      'Aucun prestataire ne peut garantir un classement sur Google. Votre site est conçu pour être rapide, lisible sur mobile et correctement décrit pour les moteurs de recherche. Votre fiche d’établissement Google et les avis de vos clients jouent également un rôle important.',
  },
  {
    question: 'Vous déplacez-vous\u00a0?',
    reponse:
      'Oui, à Villers-Bocage et dans les communes alentour. Le premier échange peut avoir lieu par téléphone ou dans vos locaux.',
  },
  {
    question: 'Que se passe-t-il en cas de panne\u00a0?',
    reponse: 'Nous sommes alertés et j’interviens en moins de 24\u00a0h.',
  },
];

/** Données structurées FAQPage : uniquement les réponses complètes. */
export function faqJsonLd(questions: QuestionFaq[] = faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions
      .filter((q) => !q.aRemplacer)
      .map((q) => ({
        '@type': 'Question',
        name: q.question,
        acceptedAnswer: { '@type': 'Answer', text: q.reponse },
      })),
  };
}

const trouver = (debut: string) => {
  const q = faq.find((x) => x.question.startsWith(debut));
  if (!q) throw new Error(`Question introuvable : ${debut}`);
  return q;
};

// FAQ de la page Villers-Bocage : réponses reprises des textes déjà publiés sur le site.
// TODO(Adam) : relire ces réponses dans leur version locale.
export const faqVillersBocage: QuestionFaq[] = [
  {
    question: 'Peut-on se rencontrer\u00a0?',
    reponse:
      'Oui. Je suis installé à Villers-Bocage et je me déplace jusqu’à 30\u00a0km autour. Le premier rendez-vous est gratuit, par téléphone ou en visio. Si le projet vous intéresse, on voit la suite ensemble.',
  },
  {
    question: 'Combien coûte un site web à Villers-Bocage\u00a0?',
    reponse: trouver('Quel est le coût').reponse,
    lien: trouver('Quel est le coût').lien,
  },
  {
    question: 'Qui héberge le site\u00a0?',
    reponse:
      'Je m’en occupe. Le site est hébergé sur une infrastructure professionnelle, sous votre nom de domaine, et le renouvellement du domaine est compris dans l’abonnement de 35\u00a0€ TTC par mois.',
  },
  trouver('Je n’ai ni textes'),
  {
    question: 'Le site et le nom de domaine sont-ils à mon nom\u00a0?',
    reponse: trouver('À qui appartient').reponse,
    lien: trouver('À qui appartient').lien,
  },
];
