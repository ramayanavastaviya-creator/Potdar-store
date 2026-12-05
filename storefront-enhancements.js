/* Progressive polish layer for the existing Potdar storefront.
 * Include after app.js in index.html. It intentionally does not replace
 * the existing visual system or simulate server-side commerce.
 */
(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
    :root { --motion-standard: cubic-bezier(.4,0,.2,1); }
    .button, button, .icon-button, .cart-button, .category-card, .product-card {
      transition: transform 150ms var(--motion-standard), box-shadow 150ms var(--motion-standard),
        background-color 150ms var(--motion-standard), border-color 150ms var(--motion-standard), opacity 150ms var(--motion-standard);
    }
    button:not(:disabled):active, .button:active, .cart-button:active { transform: scale(.98); }
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible {
      outline: 3px solid color-mix(in srgb, var(--green, #365d43) 55%, white);
      outline-offset: 3px;
    }
    .product-card:hover, .category-card:hover { box-shadow: 0 12px 28px rgba(32,40,32,.10); }
    .product-card.is-entering { animation: potdar-enter 240ms var(--motion-standard) both; }
    .potdar-skeleton { position: relative; overflow: hidden; background: #e9ede5; border-radius: 12px; }
    .potdar-skeleton::after { content: ''; position: absolute; inset: 0; transform: translateX(-100%);
      background: linear-gradient(90deg, transparent, rgba(255,255,255,.62), transparent);
      animation: potdar-shimmer 1.15s ease-in-out infinite; }
    .potdar-loading-card { min-height: 250px; padding: 14px; display: grid; grid-template-rows: 150px 14px 14px 36px; gap: 12px; }
    .potdar-loading-card .potdar-skeleton:nth-child(2) { width: 72%; }
    .potdar-loading-card .potdar-skeleton:nth-child(3) { width: 48%; }
    @keyframes potdar-shimmer { to { transform: translateX(100%); } }
    @keyframes potdar-enter { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; transition-duration: .01ms !important; } }
  `;
  document.head.append(style);

  // Add small, staggered entrance feedback whenever the existing catalog redraws.
  const grid = document.querySelector('#product-grid');
  if (grid) {
    const animateCards = () => grid.querySelectorAll('.product-card').forEach((card, index) => {
      card.classList.remove('is-entering');
      card.style.animationDelay = `${Math.min(index, 8) * 24}ms`;
      requestAnimationFrame(() => card.classList.add('is-entering'));
    });
    new MutationObserver(animateCards).observe(grid, { childList: true });
    animateCards();
  }

  // Make loading feedback reusable for future asynchronous catalog/API calls.
  window.PotdarLoading = {
    show(target = document.querySelector('#product-grid'), count = 4) {
      if (!target) return;
      target.setAttribute('aria-busy', 'true');
      target.dataset.previousContent = target.innerHTML;
      target.innerHTML = Array.from({ length: Math.max(1, Math.min(12, count)) }, () =>
        '<div class="potdar-loading-card" aria-hidden="true"><span class="potdar-skeleton"></span><span class="potdar-skeleton"></span><span class="potdar-skeleton"></span><span class="potdar-skeleton"></span></div>'
      ).join('');
    },
    hide(target = document.querySelector('#product-grid')) {
      if (!target) return;
      target.removeAttribute('aria-busy');
      if (target.dataset.previousContent !== undefined) {
        target.innerHTML = target.dataset.previousContent;
        delete target.dataset.previousContent;
      }
    }
  };
})();
