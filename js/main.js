document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initScrollAnimations();
  setActiveNavLink();
  initContactLinks();
});

function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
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
  const elements = document.querySelectorAll('.fade-in');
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

  elements.forEach(el => observer.observe(el));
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
