// Bandeau VB Info : les parcelles se referment au rythme de la barre de défilement,
// colonne par colonne, de gauche à droite (comme celles de l'en-tête), et se rouvrent
// quand on remonte. Si le bandeau est visible dès l'arrivée (grand écran), l'effet part
// du haut de la page ; sinon (téléphone), il part du moment où le bandeau apparaît.
// Sans ce script, ou si le visiteur a demandé moins d'animations, les parcelles sont en place.
(() => {
  const svg = document.querySelector('.parcelles');
  if (!svg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const parcelles = [...svg.children].map((el) => ({
    el,
    colonne: Number((el.getAttribute('class').match(/col(\d)/) || [0, 1])[1]) - 1,
    dy: el.classList.contains('haut') ? -26 : el.classList.contains('bas') ? 26 : 0,
  }));

  const ECART = 0.12; // décalage entre deux colonnes, en part de la course
  const PART = 0.64; // part de la course que met chaque colonne à se poser
  let enAttente = false;

  const borner = (x) => Math.min(1, Math.max(0, x));

  const mettreAJour = () => {
    enAttente = false;
    const hauteurEcran = window.innerHeight;
    const hautBandeau = svg.getBoundingClientRect().top + window.scrollY;
    const defilementMax = document.documentElement.scrollHeight - hauteurEcran;
    const debut = Math.max(0, hautBandeau - hauteurEcran);
    const course = Math.max(1, Math.min(hauteurEcran * 0.6, defilementMax - debut));
    const avancement = borner((window.scrollY - debut) / course);

    for (const { el, colonne, dy } of parcelles) {
      const t = borner((avancement - colonne * ECART) / PART);
      const pose = 1 - (1 - t) ** 3; // ralentit en fin de course : la parcelle se pose
      el.style.opacity = String(borner(t / 0.45));
      el.style.transform = `translate(${(-20 * (1 - pose)).toFixed(2)}px, ${(dy * (1 - pose)).toFixed(2)}px)`;
    }
  };

  const demander = () => {
    if (!enAttente) {
      enAttente = true;
      requestAnimationFrame(mettreAJour);
    }
  };

  window.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);
  window.addEventListener('load', demander);
  mettreAJour();
})();
