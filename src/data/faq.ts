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
    question: 'Combien ça coûte\u00a0?',
    reponse:
      'Les tarifs sont dans le tableau plus haut. Le devis écrit confirme le prix exact avant que vous ne vous engagiez.',
  },
  {
    question: 'Que comprennent les 35\u00a0€ par mois\u00a0?',
    reponse:
      'L’hébergement, le renouvellement du nom de domaine, les mises à jour, les sauvegardes, la correction des pannes et une petite modification de texte ou de photo par mois.',
  },
  {
    question: 'Combien de temps avant la mise en ligne\u00a0?',
    reponse:
      'Deux semaines pour un site d’une page, trois à quatre semaines pour un site jusqu’à 5 pages. Le délai court à partir de la réception de vos textes et photos.',
  },
  {
    question: 'À qui appartient le site\u00a0?',
    reponse:
      'À vous. Le nom de domaine est enregistré à votre nom, et si vous partez, je vous remets le site sans frais.',
    lien: { texte: 'Voir le détail', href: '#propriete' },
  },
  {
    question: 'Dois-je fournir les textes et les photos\u00a0?',
    reponse:
      'Oui, vous me les fournissez. Je peux rédiger les textes avec vous, en option. Pour les photos, les vôtres valent mieux que des images de banque, même prises au téléphone.',
  },
  {
    question: 'Pourrai-je modifier mon site moi-même\u00a0?',
    reponse:
      'Il n’y a pas d’espace d’administration, c’est ce qui rend le site difficile à pirater. Vous m’envoyez la modification et je la fais. Une petite modification de texte ou de photo par mois est comprise.',
  },
  {
    question: 'Mon site sera-t-il bien placé sur Google\u00a0?',
    reponse:
      'Personne ne peut vous garantir une place sur Google. Votre site sera rapide, lisible sur téléphone et bien décrit pour les moteurs de recherche. Votre fiche Google et les avis de vos clients comptent aussi beaucoup.',
  },
  {
    question: 'Vous déplacez-vous\u00a0?',
    reponse:
      'Oui, à Villers-Bocage et alentours. Le premier échange peut se faire au téléphone ou chez vous.',
  },
  {
    question: 'Et si le site tombe en panne\u00a0?',
    reponse: 'Nous sommes prévenus et j’interviens. Délai d’intervention\u00a0:',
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
