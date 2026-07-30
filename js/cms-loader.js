const CMS_STORAGE_KEY = 'aziya-tur-cms';
const CMS_JSON_PATH = (() => {
  const path = window.location.pathname;
  const base = path.includes('/admin') ? '../data/cms.json' : 'data/cms.json';
  return base + '?v=' + Date.now();
})();

let CMS_DATA = null;

async function loadCMS() {
  try {
    const res = await fetch(CMS_JSON_PATH);
    if (!res.ok) throw new Error('CMS fetch failed');
    CMS_DATA = await res.json();

    const saved = localStorage.getItem(CMS_STORAGE_KEY);
    if (saved) {
      CMS_DATA = JSON.parse(saved);
    }
  } catch (err) {
    console.warn('CMS: using embedded fallback', err);
    if (typeof TOURS !== 'undefined') {
      CMS_DATA = {
        version: 1,
        admin: { password: 'aziatour' },
        contacts: typeof CONTACTS !== 'undefined' ? CONTACTS : {},
        site: typeof SITE !== 'undefined' ? SITE : {},
        pages: window.PAGE_CONTENT || null,
        tours: TOURS
      };
    }
  }

  if (!CMS_DATA) return;

  applyCMSGlobals(CMS_DATA);
  document.dispatchEvent(new CustomEvent('cms:ready', { detail: CMS_DATA }));
}

function applyCMSGlobals(data) {
  if (data.contacts) window.CONTACTS = data.contacts;
  if (data.site) window.SITE = data.site;
  if (data.tours) window.TOURS = data.tours;
  if (data.pages) window.PAGE_CONTENT = data.pages;
}

function saveCMSToStorage(data) {
  localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(data));
  CMS_DATA = data;
  applyCMSGlobals(data);
  document.dispatchEvent(new CustomEvent('cms:updated', { detail: data }));
}

function getCMSData() {
  return CMS_DATA;
}

function clearCMSStorage() {
  localStorage.removeItem(CMS_STORAGE_KEY);
}

loadCMS();
