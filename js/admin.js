const ADMIN_SESSION_KEY = 'aziya-tur-admin';

document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem(ADMIN_SESSION_KEY) === '1') {
    showDashboard();
  }
  initLogin();
});

document.addEventListener('cms:ready', () => {
  if (sessionStorage.getItem(ADMIN_SESSION_KEY) === '1') {
    renderDashboard();
  }
});

function initLogin() {
  const form = document.getElementById('loginForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('loginError');
    const data = getCMSData();

    if (!data?.admin?.password) {
      errorEl.textContent = 'Не удалось загрузить настройки';
      return;
    }

    if (password !== data.admin.password) {
      errorEl.textContent = 'Неверный пароль';
      return;
    }

    sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    showDashboard();
  });
}

function showDashboard() {
  document.getElementById('loginScreen').hidden = true;
  document.getElementById('dashboard').classList.add('active');
  renderDashboard();
}

function renderDashboard() {
  const data = getCMSData();
  if (!data) return;

  renderPagesForm(data);
  renderToursList(data);
  initTabs();
  initDashboardActions(data);
}

function initTabs() {
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.panel).classList.add('active');
    });
  });
}

function renderPagesForm(data) {
  const home = data.pages.home;
  const form = document.getElementById('pagesForm');
  if (!form) return;

  form.innerHTML = `
    <div class="admin-card glass">
      <h2>Главная — Hero</h2>
      ${renderImageField({
        label: 'Фоновое изображение',
        name: 'heroBackground',
        value: home.heroBackground,
        hint: 'Загрузите файл или вставьте ссылку. Для публикации на GitHub используйте «Скачать ZIP».'
      })}
      <div class="admin-field">
        <label>Заголовок</label>
        <input type="text" name="heroTitle" value="${esc(home.heroTitle)}">
      </div>
      <div class="admin-field">
        <label>Текст под заголовком</label>
        <textarea name="heroText">${esc(home.heroText)}</textarea>
      </div>
      <div class="admin-field-row">
        <div class="admin-field">
          <label>Кнопка «Туры»</label>
          <input type="text" name="heroBtnTours" value="${esc(home.heroBtnTours)}">
        </div>
        <div class="admin-field">
          <label>Кнопка WhatsApp</label>
          <input type="text" name="heroBtnWhatsapp" value="${esc(home.heroBtnWhatsapp)}">
        </div>
      </div>
    </div>
    <div class="admin-card glass">
      <h2>Блок «Наши туры»</h2>
      <div class="admin-field">
        <label>Метка</label>
        <input type="text" name="toursLabel" value="${esc(home.toursLabel)}">
      </div>
      <div class="admin-field">
        <label>Заголовок</label>
        <input type="text" name="toursTitle" value="${esc(home.toursTitle)}">
      </div>
      <div class="admin-field">
        <label>Описание</label>
        <textarea name="toursSubtitle">${esc(home.toursSubtitle)}</textarea>
      </div>
    </div>
    <div class="admin-card glass">
      <h2>Блок «О нас»</h2>
      <div class="admin-field">
        <label>Метка</label>
        <input type="text" name="aboutLabel" value="${esc(home.aboutLabel)}">
      </div>
      <div class="admin-field">
        <label>Заголовок</label>
        <input type="text" name="aboutTitle" value="${esc(home.aboutTitle)}">
      </div>
      ${(home.features || []).map((f, i) => `
        <div class="admin-field-row">
          <div class="admin-field">
            <label>Преимущество ${i + 1} — иконка</label>
            <input type="text" name="feature_icon_${i}" value="${esc(f.icon)}">
          </div>
          <div class="admin-field">
            <label>Заголовок</label>
            <input type="text" name="feature_title_${i}" value="${esc(f.title)}">
          </div>
        </div>
        <div class="admin-field">
          <label>Текст</label>
          <textarea name="feature_text_${i}">${esc(f.text)}</textarea>
        </div>
      `).join('')}
      <div class="admin-field">
        <label>Текст в footer</label>
        <textarea name="footerText">${esc(home.footerText)}</textarea>
      </div>
    </div>
  `;

  initImageFields(form);
}

function renderToursList(data) {
  const list = document.getElementById('tourList');
  const editor = document.getElementById('tourEditor');
  if (!list) return;

  const tours = Object.values(data.tours);
  list.innerHTML = tours.map(t => `
    <button type="button" class="admin-tour-item" data-slug="${t.slug}">
      <img src="${esc(ImageStore.resolveImageRef(t.imageFallback || t.image) || t.imageFallback || t.image)}" alt="">
      <div class="admin-tour-item__info">
        <strong>${esc(t.title)}</strong>
        <span>${esc(t.price)} · ${esc(t.badge)}</span>
      </div>
    </button>
  `).join('');

  list.querySelectorAll('.admin-tour-item').forEach(btn => {
    btn.addEventListener('click', () => {
      list.querySelectorAll('.admin-tour-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderTourEditor(data.tours[btn.dataset.slug], editor);
    });
  });

  if (tours[0]) {
    list.querySelector('.admin-tour-item')?.classList.add('active');
    renderTourEditor(tours[0], editor);
  }
}

function renderTourEditor(tour, container) {
  if (!container || !tour) return;

  container.innerHTML = `
    <div class="admin-card glass">
      <h2>${esc(tour.title)}</h2>
      <div class="admin-field-row">
        <div class="admin-field">
          <label>Название</label>
          <input type="text" id="tour_title" value="${esc(tour.title)}">
        </div>
        <div class="admin-field">
          <label>Бейдж</label>
          <input type="text" id="tour_badge" value="${esc(tour.badge)}">
        </div>
      </div>
      <div class="admin-field">
        <label>Краткое описание (карточка)</label>
        <textarea id="tour_shortDescription">${esc(tour.shortDescription)}</textarea>
      </div>
      <div class="admin-field">
        <label>Полное описание (страница тура)</label>
        <textarea id="tour_description" style="min-height:140px">${esc(tour.description)}</textarea>
      </div>
      <div class="admin-field-row">
        <div class="admin-field">
          <label>Цена</label>
          <input type="text" id="tour_price" value="${esc(tour.price)}">
        </div>
        <div class="admin-field">
          <label>Детали цены</label>
          <input type="text" id="tour_priceDetails" value="${esc(tour.priceDetails)}">
        </div>
      </div>
      ${renderImageField({
        label: 'Обложка тура',
        name: 'tour_image',
        id: 'tour_image',
        value: tour.image,
        hint: 'Показывается в карточке и в шапке страницы тура.'
      })}
      ${renderImageField({
        label: 'Запасное изображение',
        name: 'tour_imageFallback',
        id: 'tour_imageFallback',
        value: tour.imageFallback,
        hint: 'Используется, если основная обложка недоступна.'
      })}
      ${renderGalleryField({
        label: 'Галерея фото',
        name: 'tour_gallery',
        values: tour.gallery || [],
        hint: 'Можно загрузить несколько фото. Кнопка ★ делает фото обложкой.'
      })}
    </div>
  `;

  container.dataset.slug = tour.slug;
  initImageFields(container);
}

function collectPagesData(form) {
  const home = {};
  const fields = ['heroBackground', 'heroTitle', 'heroText', 'heroBtnTours', 'heroBtnWhatsapp',
    'toursLabel', 'toursTitle', 'toursSubtitle', 'aboutLabel', 'aboutTitle', 'footerText'];
  fields.forEach(f => {
    home[f] = form.querySelector(`[name="${f}"]`)?.value || '';
  });
  home.features = [0, 1, 2].map(i => ({
    icon: form.querySelector(`[name="feature_icon_${i}"]`)?.value || '',
    title: form.querySelector(`[name="feature_title_${i}"]`)?.value || '',
    text: form.querySelector(`[name="feature_text_${i}"]`)?.value || ''
  }));
  return { home };
}

function collectTourData(slug) {
  const editor = document.getElementById('tourEditor');
  return {
    slug,
    title: document.getElementById('tour_title')?.value || '',
    badge: document.getElementById('tour_badge')?.value || '',
    shortDescription: document.getElementById('tour_shortDescription')?.value || '',
    description: document.getElementById('tour_description')?.value || '',
    price: document.getElementById('tour_price')?.value || '',
    priceDetails: document.getElementById('tour_priceDetails')?.value || '',
    image: document.getElementById('tour_image')?.value || '',
    imageFallback: document.getElementById('tour_imageFallback')?.value || '',
    gallery: readGalleryValue(editor, 'tour_gallery')
  };
}

function initDashboardActions(data) {
  document.getElementById('saveBtn')?.addEventListener('click', () => {
    const pagesForm = document.getElementById('pagesForm');
    data.pages = collectPagesData(pagesForm);

    const editor = document.getElementById('tourEditor');
    const slug = editor?.dataset.slug;
    if (slug && data.tours[slug]) {
      const updated = collectTourData(slug);
      data.tours[slug] = { ...data.tours[slug], ...updated };
    }

    saveCMSToStorage(data);
    renderToursList(data);
    showToast('Сохранено! Изменения видны на сайте в этом браузере.');
  });

  document.getElementById('exportBtn')?.addEventListener('click', async () => {
    await exportSitePackage({ ...data });
  });

  document.getElementById('exportJsonBtn')?.addEventListener('click', () => {
    const pagesForm = document.getElementById('pagesForm');
    data.pages = collectPagesData(pagesForm);
    const editor = document.getElementById('tourEditor');
    const slug = editor?.dataset.slug;
    if (slug && data.tours[slug]) {
      data.tours[slug] = { ...data.tours[slug], ...collectTourData(slug) };
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cms.json';
    a.click();
    showToast('Файл cms.json скачан — загрузите его в папку data/ на GitHub');
  });

  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    location.reload();
  });

  document.getElementById('resetBtn')?.addEventListener('click', async () => {
    if (!confirm('Сбросить локальные изменения и удалить загруженные фото из этого браузера?')) return;
    clearCMSStorage();
    if (window.ImageStore) await ImageStore.clearStoredImages();
    location.reload();
  });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
