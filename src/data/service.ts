// Données structurées Service, partagées par les pages métier et dépannage.
import { zonesJsonLd } from './communes';

export function serviceJsonLd(nom: string, serviceType: string, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: nom,
    serviceType,
    url,
    areaServed: zonesJsonLd,
    provider: { '@type': 'ProfessionalService', name: 'VB Info', url: 'https://vb-info.fr/', telephone: '+33635121205' },
  };
}
