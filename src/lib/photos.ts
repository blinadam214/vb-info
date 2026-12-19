import type { ImageMetadata } from 'astro';

// Toutes les photos déposées dans src/assets/photos/ (jpg, png, webp, avif).
const fichiers = import.meta.glob('/src/assets/photos/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
}) as Record<string, { default: ImageMetadata }>;

/** Retourne la photo dont le nom (sans extension) correspond, sinon undefined. */
export function trouverPhoto(nom: string): ImageMetadata | undefined {
  for (const [chemin, module] of Object.entries(fichiers)) {
    const base = chemin.split('/').pop()?.replace(/\.[^.]+$/, '');
    if (base === nom) return module.default;
  }
  return undefined;
}

/** Vrai pendant `npm run dev` uniquement : sert à afficher les emplacements vides. */
export const enDev: boolean = import.meta.env.DEV;
