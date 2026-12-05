/* Saved-items collection for Potdar Store's static storefront preview. */
(() => {
  'use strict';
  const KEY = 'potdar-preview-wishlist';
  const grid = document.querySelector('#product-grid');
  const shop = document.querySelector('#shop');
  if (!grid || !shop || document.querySelector('#saved-items-section')) return;

  const templates = new Map();
  grid.querySelectorAll('.product-card').forEach(card => {
    const saveButton = card.querySelector('[data-save]');
    if (saveButton?.dataset.save) templates.set(saveButton.dataset.save, card.cloneNode(true));
  });

  const section = document.createElement('section');
  section.id = 'saved-items-section';
  section.className = 'wrap saved-items-section';
  section.setAttribute('aria-labelledby', 'saved-items-title');
  section.innerHTML = `
    <div class="section-heading">
      <div><span class="eyebrow">Your favourites</span><h2 id="saved-items-title">Saved items <span id="saved-items-count">0</span></h2>
      <p class="muted">Your saved picks stay in this browser.</p></div>
      <a class="text-link" href="#shop">Continue shopping <span aria-hidden="true">↗</span></a>
    </div>
    <div class="product-grid saved-items-grid" id="saved-items-grid"></div>
    <div class="saved-items-empty" id="saved-items-empty"><span aria-hidden="true">♡</span><h3>No saved items yet</h3><p>Tap the heart on a product to keep it here for later.</p><a class="button button-dark" href="#shop">Explore products</a></div>`;
  shop.insertAdjacentElement('beforebegin', section);

  const listNode = section.querySelector('#saved-items-grid');
  const emptyNode = section.querySelector('#saved-items-empty');
  const countNode = section.querySelector('#saved-items-count');

  const readIds = () => {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string'))] : [];
    } catch {
      return [];
    }
  };

  const render = () => {
    const ids = readIds();
    listNode.replaceChildren();
    let rendered = 0;
    ids.forEach(id => {
      const template = templates.get(id);
      if (!template) return;
      const card = template.cloneNode(true);
      const saveButton = card.querySelector('[data-save]');
      if (saveButton) {
        saveButton.setAttribute('aria-pressed', 'true');
        saveButton.setAttribute('aria-label', 'Remove saved item');
        saveButton.setAttribute('title', 'Remove saved item');
      }
      listNode.append(card);
      rendered += 1;
    });
    countNode.textContent = String(rendered);
    emptyNode.hidden = rendered > 0;
    listNode.hidden = rendered === 0;
    section.dataset.hasItems = String(rendered > 0);
  };

  // The legacy handler shows only a toast on empty lists. Own this action so
  // both desktop and mobile wishlist controls always open a real collection.
  document.addEventListener('click', event => {
    const wishlistTrigger = event.target.closest('.wishlist-open, .mobile-wishlist');
    if (!wishlistTrigger) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    render();
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    section.querySelector('h2').setAttribute('tabindex', '-1');
    section.querySelector('h2').focus({ preventScroll: true });
  }, true);

  // app.js handles product heart clicks and persists them. Render after that
  // handler completes; also refresh the saved collection when an item is removed.
  document.addEventListener('click', event => {
    if (event.target.closest('[data-save]')) window.setTimeout(render, 0);
  });
  window.addEventListener('storage', event => {
    if (event.key === KEY || event.key === null) render();
  });
  render();
})();
