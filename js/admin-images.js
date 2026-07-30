function renderImageField({ label, name, value, id = '', hint = '' }) {
  const preview = ImageStore.resolveImageRef(value) || value || '';
  const inputId = id || name;
  return `
    <div class="admin-field admin-image-field" data-image-field="${name}">
      <label>${label}</label>
      ${hint ? `<p class="admin-field-hint">${hint}</p>` : ''}
      <div class="admin-image-picker">
        <div class="admin-image-picker__preview ${preview ? '' : 'is-empty'}">
          ${preview ? `<img src="${esc(preview)}" alt="">` : '<span>Нет изображения</span>'}
        </div>
        <div class="admin-image-picker__actions">
          <label class="btn btn--glass btn--sm admin-image-upload">
            Загрузить
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden data-upload-input>
          </label>
          <button type="button" class="btn btn--glass btn--sm admin-image-remove" ${preview ? '' : 'disabled'}>Удалить</button>
        </div>
        <input type="hidden" ${id ? `id="${inputId}"` : ''} name="${name}" value="${esc(value || '')}">
        <details class="admin-image-url-details">
          <summary>или вставить ссылку</summary>
          <input type="url" class="admin-image-url" placeholder="https://..." value="${esc(isExternalUrl(value) ? value : '')}">
        </details>
      </div>
    </div>`;
}

function renderGalleryField({ label, name, values = [], hint = '' }) {
  const items = (values || []).map((ref, index) => renderGalleryItem(ref, index)).join('');
  return `
    <div class="admin-field admin-gallery-field" data-gallery-field="${name}">
      <label>${label}</label>
      ${hint ? `<p class="admin-field-hint">${hint}</p>` : ''}
      <div class="admin-gallery" data-gallery-root>
        <div class="admin-gallery__grid" data-gallery-grid>${items}</div>
        <label class="admin-gallery__add btn btn--glass btn--sm">
          + Добавить фото
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden data-gallery-upload>
        </label>
      </div>
      <input type="hidden" name="${name}" value="${esc(JSON.stringify(values || []))}">
    </div>`;
}

function renderGalleryItem(ref, index) {
  const preview = ImageStore.resolveImageRef(ref) || ref;
  return `
    <div class="admin-gallery__item" data-index="${index}" data-ref="${esc(ref)}">
      <img src="${esc(preview)}" alt="">
      <div class="admin-gallery__item-actions">
        <button type="button" class="admin-gallery__cover" title="Сделать обложкой">★</button>
        <button type="button" class="admin-gallery__delete" title="Удалить">×</button>
      </div>
    </div>`;
}

function isExternalUrl(value) {
  return typeof value === 'string' && /^https?:\/\//.test(value);
}

function initImageFields(root = document) {
  root.querySelectorAll('.admin-image-field').forEach((field) => initImageField(field));
  root.querySelectorAll('.admin-gallery-field').forEach((field) => initGalleryField(field));
}

function initImageField(field) {
  const hidden = field.querySelector('input[type="hidden"]');
  const previewWrap = field.querySelector('.admin-image-picker__preview');
  const previewImg = previewWrap.querySelector('img');
  const removeBtn = field.querySelector('.admin-image-remove');
  const uploadInput = field.querySelector('[data-upload-input]');
  const urlInput = field.querySelector('.admin-image-url');

  uploadInput?.addEventListener('change', async () => {
    const file = uploadInput.files?.[0];
    uploadInput.value = '';
    if (!file) return;

    try {
      const saved = await ImageStore.saveImageFile(file, file.name);
      hidden.value = saved.ref;
      updateImagePreview(previewWrap, previewImg, saved.url);
      removeBtn.disabled = false;
      if (urlInput) urlInput.value = '';
    } catch (err) {
      showToast(err.message || 'Не удалось загрузить изображение');
    }
  });

  removeBtn?.addEventListener('click', async () => {
    if (hidden.value && ImageStore.isCMSImageRef(hidden.value)) {
      await ImageStore.deleteImageRef(hidden.value);
    }
    hidden.value = '';
    updateImagePreview(previewWrap, previewImg, '');
    removeBtn.disabled = true;
    if (urlInput) urlInput.value = '';
  });

  urlInput?.addEventListener('change', () => {
    const next = urlInput.value.trim();
    if (!next) return;
    hidden.value = next;
    updateImagePreview(previewWrap, previewImg, next);
    removeBtn.disabled = false;
  });
}

function initGalleryField(field) {
  const hidden = field.querySelector('input[type="hidden"]');
  const grid = field.querySelector('[data-gallery-grid]');
  const uploadInput = field.querySelector('[data-gallery-upload]');

  const readValues = () => {
    try {
      return JSON.parse(hidden.value || '[]');
    } catch {
      return [];
    }
  };

  const writeValues = (values) => {
    hidden.value = JSON.stringify(values);
    grid.innerHTML = values.map((ref, index) => renderGalleryItem(ref, index)).join('');
    bindGalleryItems(field, hidden, readValues, writeValues);
  };

  uploadInput?.addEventListener('change', async () => {
    const files = [...(uploadInput.files || [])];
    uploadInput.value = '';
    if (!files.length) return;

    const values = readValues();
    for (const file of files) {
      try {
        const saved = await ImageStore.saveImageFile(file, file.name);
        values.push(saved.ref);
      } catch (err) {
        showToast(err.message || 'Не удалось загрузить изображение');
      }
    }
    writeValues(values);
  });

  bindGalleryItems(field, hidden, readValues, writeValues);
}

function bindGalleryItems(field, hidden, readValues, writeValues) {
  field.querySelectorAll('.admin-gallery__delete').forEach((btn) => {
    btn.onclick = async () => {
      const item = btn.closest('.admin-gallery__item');
      const ref = item?.dataset.ref;
      const values = readValues().filter((value) => value !== ref);
      if (ref && ImageStore.isCMSImageRef(ref)) await ImageStore.deleteImageRef(ref);
      writeValues(values);
    };
  });

  field.querySelectorAll('.admin-gallery__cover').forEach((btn) => {
    btn.onclick = () => {
      const item = btn.closest('.admin-gallery__item');
      const ref = item?.dataset.ref;
      if (!ref) return;

      const card = field.closest('.admin-card');
      const imageField = card?.querySelector('[data-image-field="tour_image"]');
      const hidden = imageField?.querySelector('input[type="hidden"]');
      const previewWrap = imageField?.querySelector('.admin-image-picker__preview');
      const previewImg = previewWrap?.querySelector('img');
      const removeBtn = imageField?.querySelector('.admin-image-remove');

      if (hidden) hidden.value = ref;
      if (previewWrap) updateImagePreview(previewWrap, previewImg, ImageStore.resolveImageRef(ref) || ref);
      if (removeBtn) removeBtn.disabled = false;
      showToast('Обложка тура обновлена');
    };
  });
}

function updateImagePreview(wrapper, img, url) {
  if (!url) {
    wrapper.classList.add('is-empty');
    wrapper.innerHTML = '<span>Нет изображения</span>';
    return;
  }

  wrapper.classList.remove('is-empty');
  if (img) {
    img.src = url;
  } else {
    wrapper.innerHTML = `<img src="${esc(url)}" alt="">`;
  }
}

function collectAllImageRefs(data) {
  return ImageStore.collectImageRefs(data);
}

function readGalleryValue(root, name) {
  const input = root.querySelector(`[name="${name}"]`);
  if (!input) return [];
  try {
    return JSON.parse(input.value || '[]');
  } catch {
    return [];
  }
}

async function exportSitePackage(data) {
  if (typeof JSZip === 'undefined') {
    showToast('JSZip не загружен');
    return;
  }

  const exportData = JSON.parse(JSON.stringify(data));
  exportData.pages = collectPagesData(document.getElementById('pagesForm'));
  const editor = document.getElementById('tourEditor');
  const slug = editor?.dataset.slug;
  if (slug && exportData.tours?.[slug]) {
    exportData.tours[slug] = { ...exportData.tours[slug], ...collectTourData(slug) };
  }

  const { refMap, files } = await ImageStore.exportCMSImages(exportData);
  const publishedData = ImageStore.replaceImageRefs(exportData, refMap);
  const zip = new JSZip();
  zip.file('data/cms.json', JSON.stringify(publishedData, null, 2));

  files.forEach(({ path, blob }) => {
    zip.file(path, blob);
  });

  const blob = await zip.generateAsync({ type: 'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'aziya-tur-site-export.zip';
  a.click();
  URL.revokeObjectURL(a.href);
  showToast('ZIP скачан: загрузите файлы на GitHub');
}
