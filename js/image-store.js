const IMAGE_DB_NAME = 'aziya-tur-images';
const IMAGE_DB_VERSION = 1;
const IMAGE_STORE_NAME = 'images';
const CMS_IMAGE_PREFIX = 'cms-image://';

let imageDbPromise = null;
const blobUrlCache = new Map();

function openImageDb() {
  if (imageDbPromise) return imageDbPromise;

  imageDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(IMAGE_DB_NAME, IMAGE_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IMAGE_STORE_NAME)) {
        db.createObjectStore(IMAGE_STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return imageDbPromise;
}

function createImageId() {
  return `img_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function isCMSImageRef(value) {
  return typeof value === 'string' && value.startsWith(CMS_IMAGE_PREFIX);
}

function toCMSImageRef(id) {
  return `${CMS_IMAGE_PREFIX}${id}`;
}

function getCMSImageId(ref) {
  return isCMSImageRef(ref) ? ref.slice(CMS_IMAGE_PREFIX.length) : null;
}

async function compressImage(file, maxWidth = 1920, quality = 0.82) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Можно загружать только изображения');
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => result ? resolve(result) : reject(new Error('Не удалось сжать изображение')),
      'image/jpeg',
      quality
    );
  });

  return {
    blob,
    mimeType: 'image/jpeg',
    extension: 'jpg'
  };
}

async function saveImageFile(file, suggestedName = '') {
  const { blob, mimeType, extension } = await compressImage(file);
  const id = createImageId();
  const db = await openImageDb();
  const baseName = (suggestedName || 'image')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'image';
  const filename = `${baseName}-${id.slice(-6)}.${extension}`;

  await new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, 'readwrite');
    tx.objectStore(IMAGE_STORE_NAME).put({
      id,
      blob,
      mimeType,
      filename,
      createdAt: Date.now()
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  const url = URL.createObjectURL(blob);
  blobUrlCache.set(id, url);

  return {
    id,
    ref: toCMSImageRef(id),
    url,
    filename
  };
}

async function getImageRecord(id) {
  const db = await openImageDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, 'readonly');
    const request = tx.objectStore(IMAGE_STORE_NAME).get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

async function getImageBlobUrl(id) {
  if (blobUrlCache.has(id)) return blobUrlCache.get(id);

  const record = await getImageRecord(id);
  if (!record?.blob) return null;

  const url = URL.createObjectURL(record.blob);
  blobUrlCache.set(id, url);
  return url;
}

async function deleteImageRef(ref) {
  const id = getCMSImageId(ref);
  if (!id) return;

  const db = await openImageDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, 'readwrite');
    tx.objectStore(IMAGE_STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  if (blobUrlCache.has(id)) {
    URL.revokeObjectURL(blobUrlCache.get(id));
    blobUrlCache.delete(id);
  }
}

async function listStoredImages() {
  const db = await openImageDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, 'readonly');
    const request = tx.objectStore(IMAGE_STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

async function clearStoredImages() {
  const db = await openImageDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, 'readwrite');
    tx.objectStore(IMAGE_STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  blobUrlCache.forEach((url) => URL.revokeObjectURL(url));
  blobUrlCache.clear();
}

function resolveImageRef(ref) {
  if (!ref) return ref;
  if (!isCMSImageRef(ref)) return ref;

  const id = getCMSImageId(ref);
  if (id && blobUrlCache.has(id)) return blobUrlCache.get(id);
  return ref;
}

async function preloadCMSImages(data) {
  const refs = collectImageRefs(data);
  await Promise.all(
    refs
      .filter(isCMSImageRef)
      .map((ref) => getImageBlobUrl(getCMSImageId(ref)))
  );
}

function collectImageRefs(value, refs = new Set()) {
  if (!value) return refs;

  if (typeof value === 'string') {
    if (value.startsWith('http') || isCMSImageRef(value) || value.startsWith('assets/')) {
      refs.add(value);
    }
    return refs;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collectImageRefs(item, refs));
    return refs;
  }

  if (typeof value === 'object') {
    Object.values(value).forEach((item) => collectImageRefs(item, refs));
  }

  return refs;
}

async function exportCMSImages(data) {
  const refs = [...collectImageRefs(data)].filter(isCMSImageRef);
  const files = [];
  const refMap = new Map();

  for (const ref of refs) {
    const id = getCMSImageId(ref);
    const record = await getImageRecord(id);
    if (!record) continue;

    const path = `assets/images/uploads/${record.filename || `${id}.jpg`}`;
    refMap.set(ref, path);
    files.push({ path, blob: record.blob });
  }

  return { refMap, files };
}

function replaceImageRefs(value, refMap) {
  if (typeof value === 'string') {
    return refMap.get(value) || value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => replaceImageRefs(item, refMap));
  }

  if (value && typeof value === 'object') {
    const next = {};
    Object.entries(value).forEach(([key, item]) => {
      next[key] = replaceImageRefs(item, refMap);
    });
    return next;
  }

  return value;
}

window.ImageStore = {
  CMS_IMAGE_PREFIX,
  isCMSImageRef,
  toCMSImageRef,
  saveImageFile,
  getImageRecord,
  getImageBlobUrl,
  deleteImageRef,
  listStoredImages,
  clearStoredImages,
  resolveImageRef,
  preloadCMSImages,
  exportCMSImages,
  replaceImageRefs,
  collectImageRefs
};
