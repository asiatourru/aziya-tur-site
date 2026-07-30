document.addEventListener('cms:ready', initTourPage);
document.addEventListener('cms:updated', initTourPage);
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const main = document.getElementById('tourContent');
    if (main && !main.innerHTML.trim() && typeof TOURS !== 'undefined') {
      initTourPage();
    }
  }, 0);
});

function initTourPage() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  const tour = slug && typeof TOURS !== 'undefined' ? TOURS[slug] : null;
  const main = document.getElementById('tourContent');

  if (!main) return;

  if (!tour) {
    main.innerHTML = `
      <div class="container tour-not-found">
        <h2>Тур не найден</h2>
        <p>Запрашиваемая экскурсия не существует или была удалена.</p>
        <a href="index.html" class="btn btn--primary">На главную</a>
      </div>`;
    document.title = 'Тур не найден — АЗИЯ ТУР';
    return;
  }

  try {
    document.title = `${tour.title} — АЗИЯ ТУР`;
    updateMetaTags(tour);
    injectJsonLd(tour);

    const links = getBookingLinks(tour);
    main.innerHTML = renderTour(tour, links);

    const heroImg = main.querySelector('.tour-hero');
    if (heroImg) {
      heroImg.style.backgroundImage = `url('${getTourCover(tour)}')`;
    }

    main.querySelectorAll('img[data-fallback]').forEach(img => {
      initImageFallback(img, img.dataset.fallback);
    });

    initTimelineObserver();
    initRouteScroll();
    initMobileBookingBar();
    initTourAnimations();
    initTourGallery();
  } catch (err) {
    console.error('Tour page render failed', err);
    main.innerHTML = `
      <div class="container tour-not-found">
        <h2>Не удалось загрузить тур</h2>
        <p>Попробуйте обновить страницу или вернуться на главную.</p>
        <a href="index.html#tours" class="btn btn--primary">К турам</a>
      </div>`;
  }
}

function renderTourGallery(tour) {
  const gallery = (tour.gallery || []).filter(Boolean);
  if (!gallery.length) return '';

  const items = gallery.map((ref, index) => {
    const src = resolveImageRef(ref);
    return `
      <button type="button" class="tour-gallery__item" data-index="${index}">
        <img src="${src}" alt="${tour.title} — фото ${index + 1}" loading="lazy">
      </button>`;
  }).join('');

  return `
    <div class="tour-block glass fade-in tour-gallery-block">
      <h2>Фото</h2>
      <div class="tour-gallery">${items}</div>
    </div>`;
}

function initTourGallery() {
  const items = document.querySelectorAll('.tour-gallery__item');
  if (!items.length) return;

  items.forEach((item) => {
    item.addEventListener('click', () => {
      items.forEach((el) => el.classList.remove('active'));
      item.classList.add('active');
      const hero = document.querySelector('.tour-hero');
      const img = item.querySelector('img');
      if (hero && img?.src) hero.style.backgroundImage = `url('${img.src}')`;
    });
  });
}

function updateMetaTags(tour) {
  const desc = tour.shortDescription;
  const canonical = `${SITE.url}/tour.html?slug=${tour.slug}`;
  setMeta('description', desc);
  setMeta('og:title', `${tour.title} — АЗИЯ ТУР`, 'property');
  setMeta('og:description', desc, 'property');
  setMeta('og:image', `${SITE.url}/${getTourCover(tour)}`, 'property');
  setMeta('og:url', canonical, 'property');
  setMeta('og:type', 'website', 'property');
  setMeta('twitter:card', 'summary_large_image');
  setMeta('twitter:title', tour.title);
  setMeta('twitter:description', desc);

  let canonicalEl = document.querySelector('link[rel="canonical"]');
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.rel = 'canonical';
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.href = canonical;
}

function setMeta(name, content, attr = 'name') {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
}

function injectJsonLd(tour) {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: tour.title,
    description: tour.description,
    touristType: 'RU',
    itinerary: (tour.route || []).map(place => ({ '@type': 'Place', name: place })),
    offers: {
      '@type': 'Offer',
      price: tour.price.replace(/[^\d]/g, '') || '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock'
    },
    provider: {
      '@type': 'TravelAgency',
      name: SITE.name,
      telephone: SITE.phone,
      email: SITE.email,
      address: { '@type': 'PostalAddress', addressLocality: 'Nha Trang', addressCountry: 'VN' }
    }
  });
  document.head.appendChild(script);
}

function renderBookingButtons(links, block = false) {
  const cls = block ? 'btn btn--block' : 'btn';
  return `
    <a href="${links.whatsapp}" class="${cls} btn--whatsapp" target="_blank" rel="noopener">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.882 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      WhatsApp
    </a>
    <a href="${links.telegram}" class="${cls} btn--telegram" target="_blank" rel="noopener">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/></svg>
      Telegram
    </a>`;
}

function renderTour(tour, links) {
  const timeline = tour.timeline || [];
  const route = tour.route || [];
  const places = tour.places || [];
  const included = tour.included || [];
  const notIncluded = tour.notIncluded || [];
  const important = tour.important || [];

  const timelineHtml = timeline.map(step => {
    const parsed = parseTimelineStep(step);
    return `
      <div class="timeline-step fade-in">
        ${parsed.time ? `<div class="timeline-step__time">${parsed.time}</div>` : ''}
        <div class="timeline-step__text">${parsed.text || step}</div>
      </div>`;
  }).join('');

  const routeHtml = route.map((place, i) => `
    <div class="route-card glass">
      <div class="route-card__num">${i + 1}</div>
      <div class="route-card__title">${place}</div>
    </div>`).join('');

  const bookingCard = `
    <div class="tour-booking-card glass fade-in">
      <div class="tour-booking-card__price">${tour.price}</div>
      <p class="tour-booking-card__price-note">${tour.priceDetails}</p>
      <div class="tour-booking-card__specs">
        <div class="tour-spec"><span>Транспорт</span><strong>${tour.transport}</strong></div>
        <div class="tour-spec"><span>Длительность</span><strong>${tour.duration}</strong></div>
        <div class="tour-spec"><span>Группа</span><strong>${tour.participants}</strong></div>
        <div class="tour-spec"><span>Дети</span><strong>${tour.children}</strong></div>
        <div class="tour-spec"><span>Расписание</span><strong>${tour.schedule}</strong></div>
        <div class="tour-spec"><span>Бронирование</span><strong>${tour.bookingMin}</strong></div>
        <div class="tour-spec"><span>Встреча</span><strong>${tour.meeting}</strong></div>
      </div>
      <div class="tour-booking-card__actions tour-booking-card__actions--desktop">
        ${renderBookingButtons(links, true)}
      </div>
    </div>`;

  return `
    <article>
      <section class="tour-hero">
        <div class="container tour-hero__content fade-in">
          <a href="index.html#tours" class="tour-breadcrumb">← Все туры</a>
          <h1>${tour.title}</h1>
          <div class="tour-hero__meta">
            <span>${tour.city}</span>
            <span>${tour.duration}</span>
            <span>${tour.participants}</span>
            <span>${tour.price}</span>
          </div>
        </div>
      </section>

      <section class="section tour-detail">
        <div class="container">
          <div class="tour-detail__inner">
            ${bookingCard}

            <div class="tour-block glass fade-in">
              <h2>Описание</h2>
              <p>${tour.description}</p>
            </div>

            ${renderTourGallery(tour)}

            <div class="tour-block glass fade-in">
              <h2>Программа по времени</h2>
              <div class="timeline">${timelineHtml}</div>
            </div>

            <div class="tour-block glass fade-in route-scroll">
              <div class="route-scroll__header">
                <h2>Маршрут</h2>
                <div class="route-scroll__nav">
                  <button class="route-scroll__btn route-scroll__btn--prev" aria-label="Назад">‹</button>
                  <button class="route-scroll__btn route-scroll__btn--next" aria-label="Вперёд">›</button>
                </div>
              </div>
              <div class="route-scroll__track">${routeHtml}</div>
            </div>

            <div class="tour-block glass fade-in">
              <h2>Что вы увидите</h2>
              <ul class="tour-places-list">
                ${places.map(p => `<li>${p}</li>`).join('')}
              </ul>
            </div>

            <div class="included-grid fade-in">
              <div class="tour-block glass included-list">
                <h3>Включено в стоимость</h3>
                <ul>${included.map(i => `<li>${i}</li>`).join('')}</ul>
              </div>
              <div class="tour-block glass included-list included-list--muted">
                <h3>Не включено</h3>
                <ul>${notIncluded.map(i => `<li>${i}</li>`).join('')}</ul>
              </div>
            </div>

            <div class="tour-block glass fade-in">
              <h2>Важная информация</h2>
              <ul class="tour-places-list">
                ${important.map(i => `<li>${i}</li>`).join('')}
              </ul>
              ${tour.documents ? `<p style="margin-top:16px;font-size:0.875rem;color:var(--color-text-muted)"><strong>Документы:</strong> ${tour.documents}</p>` : ''}
            </div>
          </div>
        </div>
      </section>
    </article>

    <div class="mobile-booking-bar active" id="mobileBookingBar">
      ${renderBookingButtons(links)}
    </div>`;
}

function initTimelineObserver() {
  const steps = document.querySelectorAll('.timeline-step');
  if (!steps.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle('active', entry.isIntersecting);
      });
    },
    { threshold: 0.5, rootMargin: '-10% 0px -10% 0px' }
  );

  steps.forEach(step => observer.observe(step));
}

function initRouteScroll() {
  const track = document.querySelector('.route-scroll__track');
  const prev = document.querySelector('.route-scroll__btn--prev');
  const next = document.querySelector('.route-scroll__btn--next');
  if (!track) return;

  const scrollAmount = 280;
  if (prev) prev.addEventListener('click', () => track.scrollBy({ left: -scrollAmount, behavior: 'smooth' }));
  if (next) next.addEventListener('click', () => track.scrollBy({ left: scrollAmount, behavior: 'smooth' }));
}

function initMobileBookingBar() {
  if (window.matchMedia('(max-width: 900px)').matches) {
    document.body.classList.add('has-mobile-bar');
  }
}

function initTourAnimations() {
  const elements = document.querySelectorAll('#tourContent .fade-in');
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  elements.forEach(el => observer.observe(el));
}
