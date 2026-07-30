document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initScrollAnimations();
  setActiveNavLink();
  initContactLinks();
  renderHomeTourCards();
});

document.addEventListener('cms:ready', renderHomeTourCards);
document.addEventListener('cms:updated', renderHomeTourCards);

function renderHomeTourCards() {
  const container = document.getElementById('tourCards');
  if (!container || typeof TOURS === 'undefined') return;

  const tours = Object.values(TOURS);
  if (!tours.length) return;

  container.innerHTML = tours.map(tour => {
    const cover = getTourCover(tour);
    const fallback = resolveImageRef(tour.imageFallback || tour.image);
    return `
      <a href="tour.html?slug=${tour.slug}" class="tour-card glass fade-in">
        <div class="tour-card__image">
          <img src="${cover}" alt="${tour.title}" width="400" height="220" loading="lazy"
               data-fallback="${fallback}" onerror="if(this.dataset.fallback)this.src=this.dataset.fallback">
          <span class="tour-card__badge">${tour.badge}</span>
        </div>
        <div class="tour-card__body">
          <h3 class="tour-card__title">${tour.title}</h3>
          <div class="tour-card__meta">
            <span>${tour.duration}</span>
            <span>${tour.participants}</span>
          </div>
          <p class="tour-card__desc">${tour.shortDescription}</p>
          <div class="tour-card__footer">
            <div class="tour-card__price">${tour.price}<span>${tour.slug === 'jeep-vietnam' ? ' / группа' : ' / чел'}</span></div>
            <span class="tour-card__link">Подробнее →</span>
          </div>
        </div>
      </a>`;
  }).join('');

  observeFadeIn(container.querySelectorAll('.fade-in'));
}

function initHeader() {
  const header = document.querySelector('.header');
  const gloss = header?.querySelector('.header__gloss');
  const main = document.querySelector('main');
  if (!header) return;

  const mq = window.matchMedia('(max-width: 768px)');
  const SCROLL_RANGE = 100;
  let lastScrollY = window.scrollY;
  let lastTime = performance.now();
  let ticking = false;
  let glossAnimating = false;

  function applyDesktopScroll() {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }

  function resetLiquidGlass() {
    header.classList.remove('liquid-glass');
    header.style.removeProperty('--liquid-progress');
    if (main) main.style.removeProperty('--lens-scale');
    applyDesktopScroll();
  }

  function triggerGloss(velocity) {
    if (!gloss || glossAnimating) return;
    const duration = Math.max(0.12, Math.min(0.55, 0.35 / velocity));
    gloss.style.setProperty('--gloss-duration', `${duration}s`);
    gloss.classList.remove('is-active');
    void gloss.offsetWidth;
    gloss.classList.add('is-active');
    glossAnimating = true;
    gloss.addEventListener('animationend', () => {
      gloss.classList.remove('is-active');
      glossAnimating = false;
    }, { once: true });
  }

  function updateLiquidGlass() {
    const scrollY = window.scrollY;
    const now = performance.now();
    const dt = Math.max(now - lastTime, 1);
    const velocity = Math.abs(scrollY - lastScrollY) / dt;
    const progress = Math.min(scrollY / SCROLL_RANGE, 1);

    header.style.setProperty('--liquid-progress', progress.toFixed(4));
    header.classList.toggle('scrolled', progress > 0.35);

    if (main) {
      main.style.setProperty('--lens-scale', (1 + progress * 0.025).toFixed(4));
    }

    if (velocity > 0.2 && scrollY > 5) {
      triggerGloss(velocity);
    }

    lastScrollY = scrollY;
    lastTime = now;
    ticking = false;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      if (mq.matches) {
        updateLiquidGlass();
      } else {
        applyDesktopScroll();
        ticking = false;
      }
    });
  }

  function initMode() {
    if (mq.matches) {
      header.classList.add('liquid-glass');
      lastScrollY = window.scrollY;
      lastTime = performance.now();
      updateLiquidGlass();
    } else {
      resetLiquidGlass();
    }
  }

  mq.addEventListener('change', initMode);
  window.addEventListener('scroll', onScroll, { passive: true });
  initMode();
}

function initMobileMenu() {
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  const backdrop = document.querySelector('.nav-backdrop');
  const closeBtn = document.querySelector('.nav__close');
  if (!burger || !nav) return;

  const setMenuOpen = (open) => {
    burger.classList.toggle('active', open);
    nav.classList.toggle('open', open);
    backdrop?.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (isMobile) {
      nav.setAttribute('aria-hidden', String(!open));
      backdrop?.setAttribute('aria-hidden', String(!open));
    } else {
      nav.removeAttribute('aria-hidden');
      backdrop?.setAttribute('aria-hidden', 'true');
    }
  };

  setMenuOpen(false);

  const closeMenu = () => setMenuOpen(false);
  const openMenu = () => setMenuOpen(true);

  burger.addEventListener('click', () => {
    nav.classList.contains('open') ? closeMenu() : openMenu();
  });

  closeBtn?.addEventListener('click', closeMenu);
  backdrop?.addEventListener('click', closeMenu);

  nav.querySelectorAll('.nav__link, .nav__actions a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) closeMenu();
  });
}

function setActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  const isTour = path === 'tour.html';
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    } else if (isTour && href === 'index.html') {
      link.classList.remove('active');
    }
  });
}

function initScrollAnimations() {
  observeFadeIn(document.querySelectorAll('.fade-in'));
}

function observeFadeIn(elements) {
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach(el => {
    if (!el.classList.contains('visible')) observer.observe(el);
  });
}

function initImageFallback(img, fallback) {
  if (!img || !fallback) return;
  img.addEventListener('error', () => {
    if (img.src !== fallback) img.src = fallback;
  }, { once: true });
}

function initContactLinks() {
  if (typeof getWhatsAppLink !== 'function' || typeof getTelegramLink !== 'function') return;

  document.querySelectorAll('[data-contact]').forEach(el => {
    const type = el.dataset.contact;
    const message = el.dataset.message || DEFAULT_BOOKING_MESSAGE;

    if (type === 'whatsapp') {
      el.href = getWhatsAppLink(message);
    } else if (type === 'telegram') {
      el.href = getTelegramLink(message);
    }
  });
}
