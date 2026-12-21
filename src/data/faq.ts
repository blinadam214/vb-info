// Questions de la FAQ d'accueil. Sert à la fois à l'affichage et au JSON-LD FAQPage.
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
    question: 'Quel est le coût d’un site\u00a0?',
    reponse:
      'Les tarifs figurent dans le tableau ci-dessus. Le devis écrit confirme le prix définitif avant tout engagement de votre part.',
  },
  {
    question: 'Que comprend l’abonnement de 35\u00a0€ par mois\u00a0?',
    reponse:
      'L’hébergement, le renouvellement du nom de domaine, les mises à jour, les sauvegardes, la correction des pannes et une modification mineure de texte ou de photo par mois.',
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
    lien: { texte: 'Voir les conditions', href: '#propriete' },
  },
  {
    question: 'Dois-je fournir les textes et les photos\u00a0?',
    reponse:
      'Oui. Je peux également rédiger les textes avec vous, en option. Pour les photos, vos propres images, même prises au téléphone, sont préférables aux images de banque.',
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
    reponse: 'Nous sommes alertés et j’interviens. Délai d’intervention\u00a0:',
    aRemplacer: '[À REMPLACER]',
  },
];

/** Données structurées FAQPage : uniquement les réponses complètes. */
export function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq
      .filter((q) => !q.aRemplacer)
      .map((q) => ({
        '@type': 'Question',
        name: q.question,
        acceptedAnswer: { '@type': 'Answer', text: q.reponse },
      })),
  };
}
