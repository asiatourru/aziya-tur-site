const CMS_STORAGE_KEY = 'aziya-tur-cms';
const CMS_JSON_PATH = (() => {
  const path = window.location.pathname;
  const base = path.includes('/admin') ? '../data/cms.json' : 'data/cms.json';
  return base + '?v=' + Date.now();
})();

let CMS_DATA = null;

async function loadCMS() {
  let serverData = null;

  try {
    const res = await fetch(CMS_JSON_PATH);
    if (!res.ok) throw new Error('CMS fetch failed');
    serverData = await res.json();
    CMS_DATA = serverData;
  } catch (err) {
    console.warn('CMS: using embedded fallback', err);
    if (typeof TOURS !== 'undefined') {
      CMS_DATA = {
        version: 1,
        admin: { password: '0000' },
        contacts: typeof CONTACTS !== 'undefined' ? CONTACTS : {},
        site: typeof SITE !== 'undefined' ? SITE : {},
        pages: window.PAGE_CONTENT || null,
        tours: TOURS
      };
    }
  }

  const saved = localStorage.getItem(CMS_STORAGE_KEY);
  if (saved && CMS_DATA) {
    try {
      CMS_DATA = mergeCMSData(CMS_DATA, JSON.parse(saved));
    } catch (err) {
      console.warn('CMS: invalid localStorage data', err);
    }
  }

  if (!CMS_DATA) return;

  try {
    if (window.ImageStore) {
      await ImageStore.preloadCMSImages(CMS_DATA);
    }
  } catch (err) {
    console.warn('CMS: image preload failed', err);
  }

  applyCMSGlobals(CMS_DATA);
  document.dispatchEvent(new CustomEvent('cms:ready', { detail: CMS_DATA }));
}

function bootCMSFallback() {
  if (typeof TOURS === 'undefined') return;

  CMS_DATA = CMS_DATA || {
    version: 1,
    admin: { password: '0000' },
    contacts: typeof CONTACTS !== 'undefined' ? CONTACTS : {},
    site: typeof SITE !== 'undefined' ? SITE : {},
    pages: window.PAGE_CONTENT || null,
    tours: TOURS
  };

  applyCMSGlobals(CMS_DATA);
  document.dispatchEvent(new CustomEvent('cms:ready', { detail: CMS_DATA }));
}

loadCMS().catch((err) => {
  console.error('CMS: load failed', err);
  bootCMSFallback();
});

function mergeCMSData(base, local) {
  const mergedTours = { ...(base.tours || {}) };
  if (local.tours && Object.keys(local.tours).length) {
    Object.entries(local.tours).forEach(([slug, tour]) => {
      mergedTours[slug] = { ...(base.tours?.[slug] || {}), ...tour };
    });
  }

  return {
    ...base,
    ...local,
    contacts: { ...base.contacts, ...local.contacts },
    site: { ...base.site, ...local.site },
    pages: {
      ...base.pages,
      ...local.pages,
      home: { ...base.pages?.home, ...local.pages?.home }
    },
    tours: mergedTours
  };
}

function applyCMSGlobals(data) {
  if (data.contacts) window.CONTACTS = data.contacts;
  if (data.site) window.SITE = data.site;
  if (data.tours && Object.keys(data.tours).length) window.TOURS = data.tours;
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
