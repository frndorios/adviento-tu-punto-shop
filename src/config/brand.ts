export const BRAND = {
  name: import.meta.env.VITE_BRAND_NAME || 'Adviento Libre',
  shortPrefix: import.meta.env.VITE_BRAND_PREFIX || 'Adviento',
  shortAccent: import.meta.env.VITE_BRAND_ACCENT || 'Libre',
  tagline: 'Calendarios de Adviento digitales con tus recuerdos',
  communityNote: 'Proyecto gratuito y de código abierto para la comunidad',
  repoUrl: import.meta.env.VITE_REPO_URL || 'https://github.com/tu-usuario/adviento-libre',
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || '',
  defaultYear: new Date().getFullYear(),
} as const
