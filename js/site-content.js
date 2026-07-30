document.addEventListener('cms:ready', applyPageContent);
document.addEventListener('cms:updated', applyPageContent);

function applyPageContent() {
  const pages = window.PAGE_CONTENT;
  if (!pages?.home) return;

  const home = pages.home;
  const hero = document.querySelector('.hero');
  if (hero && home.heroBackground) {
    hero.style.backgroundImage = `url('${resolveImageRef(home.heroBackground)}')`;
  }

  setText('.hero__glass h1', home.heroTitle);
  setText('.hero__glass p', home.heroText);
  setText('.hero__buttons .btn--primary', home.heroBtnTours);
  setText('.hero__buttons .btn--glass', home.heroBtnWhatsapp);

  setText('#tours .section-label', home.toursLabel);
  setText('#tours .section-header h2', home.toursTitle);
  setText('#tours .section-header p', home.toursSubtitle);

  setText('#about .section-label', home.aboutLabel);
  setText('#about .section-header h2', home.aboutTitle);

  const features = document.querySelectorAll('#about .feature-tile');
  (home.features || []).forEach((f, i) => {
    const tile = features[i];
    if (!tile) return;
    const icon = tile.querySelector('.feature-tile__icon');
    const title = tile.querySelector('h3');
    const text = tile.querySelector('p');
    if (icon) icon.textContent = f.icon || '';
    if (title) title.textContent = f.title || '';
    if (text) text.textContent = f.text || '';
  });

  setText('.footer__brand > p', home.footerText);
}

function setText(selector, value) {
  if (!value) return;
  const el = document.querySelector(selector);
  if (el) el.textContent = value;
}
