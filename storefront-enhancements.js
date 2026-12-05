/* Optional storefront experience layer. Load after app.js. */
(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
    :root{--motion-standard:cubic-bezier(.4,0,.2,1)}
    .button,button,.icon-button,.cart-button,.category-card,.product-card{transition:transform 150ms var(--motion-standard),box-shadow 150ms var(--motion-standard),background-color 150ms var(--motion-standard),border-color 150ms var(--motion-standard),opacity 150ms var(--motion-standard)}
    button:not(:disabled):active,.button:active,.cart-button:active{transform:scale(.98)}
    button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid color-mix(in srgb,var(--green,#365d43) 55%,white);outline-offset:3px}
    .product-card:hover,.category-card:hover{box-shadow:0 12px 28px rgba(32,40,32,.10)}
    .product-card.is-entering{animation:potdar-enter 240ms var(--motion-standard) both}
    .potdar-info{padding:clamp(22px,4vw,40px);margin:28px auto;border:1px solid var(--line,#e4e8df);border-radius:var(--radius,18px);background:var(--white,#fff)}
    .potdar-info-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:22px}
    .potdar-info-card{min-height:150px;padding:20px;border-radius:14px;background:var(--soft,#eef2e8);display:flex;flex-direction:column;gap:9px}
    .potdar-info-card strong{font-size:1.04rem;color:var(--ink,#202820)}
    .potdar-info-card p,.potdar-info-note{margin:0;color:var(--muted,#6d766d);line-height:1.6}
    .potdar-info-cta{display:inline-flex;align-items:center;gap:8px;margin-top:20px}
    .potdar-service-result{display:block;margin-top:12px;padding:12px 14px;border:1px solid var(--line,#e4e8df);border-radius:12px;background:var(--paper,#f7f8f4);font-size:.92rem;line-height:1.5}
    .potdar-service-result[data-state=checking]{color:var(--muted,#6d766d)}
    .potdar-service-result[data-state=available]{border-color:#b8d5bd;background:#f0f8f0;color:#24452f}
    .potdar-service-result[data-state=unavailable],.potdar-service-result[data-state=error]{border-color:#e8c6bf;background:#fff7f5;color:#843b31}
    .potdar-skeleton{position:relative;overflow:hidden;background:#e9ede5;border-radius:12px}
    .potdar-skeleton::after{content:'';position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(255,255,255,.62),transparent);animation:potdar-shimmer 1.15s ease-in-out infinite}
    .potdar-loading-card{min-height:250px;padding:14px;display:grid;grid-template-rows:150px 14px 14px 36px;gap:12px}
    .potdar-loading-card .potdar-skeleton:nth-child(2){width:72%}.potdar-loading-card .potdar-skeleton:nth-child(3){width:48%}
    @keyframes potdar-shimmer{to{transform:translateX(100%)}}
    @keyframes potdar-enter{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
    @media(max-width:700px){.potdar-info-grid{grid-template-columns:1fr}.potdar-info-card{min-height:0}}
    @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}}
  `;
  document.head.append(style);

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

  // Add useful store and pricing cards while preserving the original hero and theme.
  const main = document.querySelector('main');
  if (main && !document.querySelector('#potdar-store-details')) {
    const details = document.createElement('section');
    details.id = 'potdar-store-details';
    details.className = 'wrap potdar-info';
    details.setAttribute('aria-labelledby', 'potdar-details-title');
    details.innerHTML = `
      <span class="eyebrow">A local store, made easy</span>
      <h2 id="potdar-details-title">Everyday essentials, with the details up front.</h2>
      <p class="potdar-info-note">Potdar Store is building a simpler way to browse neighbourhood groceries and home essentials. This storefront preview uses sample products and prices.</p>
      <div class="potdar-info-grid">
        <article class="potdar-info-card"><strong>Clear sample pricing</strong><p>Prices shown in the catalogue are illustrative only. Final prices, taxes and delivery charges must be confirmed by the store.</p></article>
        <article class="potdar-info-card"><strong>Local-first service</strong><p>We are preparing service for customers in Maharashtra and Madhya Pradesh. Enter a PIN code to check the state-level service region.</p></article>
        <article class="potdar-info-card"><strong>About Potdar Store</strong><p>A neighbourhood-market experience for groceries, snacks, beverages, dairy and daily home-care essentials.</p></article>
      </div>
      <a class="button button-dark potdar-info-cta" href="#shop">Explore the sample shop <span aria-hidden="true">↗</span></a>
      <p class="potdar-info-note" style="margin-top:12px">This preview does not accept orders or payments. PIN lookup indicates supported states only—not live delivery coverage for a particular address.</p>`;
    const hero = main.querySelector('.hero');
    if (hero) hero.insertAdjacentElement('afterend', details);
    else main.prepend(details);
  }

  // PIN lookup calls India's public postal directory. A result means the state
  // is in the requested region; only the store backend can confirm deliverability.
  const locationForm = document.querySelector('#location-form');
  const pinInput = document.querySelector('#location-input');
  if (locationForm && pinInput && !document.querySelector('#potdar-service-result')) {
    const status = document.createElement('output');
    status.id = 'potdar-service-result';
    status.className = 'potdar-service-result';
    status.setAttribute('aria-live', 'polite');
    status.hidden = true;
    locationForm.append(status);
    let timer;
    let requestId = 0;
    const supportedStates = new Set(['Maharashtra', 'Madhya Pradesh']);
    const show = (message, state) => {
      status.hidden = false;
      status.dataset.state = state;
      status.textContent = message;
    };
    const lookup = async (pin) => {
      const currentRequest = ++requestId;
      if (!/^\d{6}$/.test(pin)) {
        status.hidden = true;
        status.textContent = '';
        return;
      }
      show('Checking the PIN code…', 'checking');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      try {
        const response = await fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pin)}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' }
        });
        if (!response.ok) throw new Error('Postal directory unavailable');
        const payload = await response.json();
        if (currentRequest !== requestId) return;
        const record = Array.isArray(payload) ? payload[0] : null;
        const offices = record?.Status === 'Success' && Array.isArray(record.PostOffice) ? record.PostOffice : [];
        if (!offices.length) {
          show('We could not find this Indian PIN code. Check the six digits and try again.', 'error');
          return;
        }
        const states = [...new Set(offices.map(item => item.State).filter(Boolean))];
        const place = [...new Set(offices.map(item => item.District || item.Name).filter(Boolean))].slice(0, 2).join(', ');
        const matchingState = states.find(name => supportedStates.has(name));
        if (matchingState) {
          show(`${place ? `${place} · ` : ''}${matchingState} is in Potdar Store’s planned service region. This is a state-level check only; exact address coverage and order availability are not yet verified.`, 'available');
        } else {
          show(`${place ? `${place} · ` : ''}${states.join(', ') || 'This location'} is outside the currently planned Maharashtra and Madhya Pradesh service region.`, 'unavailable');
        }
      } catch (error) {
        if (currentRequest !== requestId) return;
        show(error.name === 'AbortError'
          ? 'The PIN lookup timed out. Please try again.'
          : 'We could not check this PIN right now. Check your connection and try again.', 'error');
      } finally {
        clearTimeout(timeout);
      }
    };
    pinInput.setAttribute('inputmode', 'numeric');
    pinInput.setAttribute('autocomplete', 'postal-code');
    pinInput.setAttribute('pattern', '[0-9]{6}');
    pinInput.setAttribute('maxlength', '6');
    pinInput.addEventListener('input', () => {
      clearTimeout(timer);
      const pin = pinInput.value.trim();
      if (!pin) { status.hidden = true; status.textContent = ''; return; }
      if (!/^\d{6}$/.test(pin)) {
        show('Enter a valid six-digit Indian PIN code to check the supported region.', 'checking');
        return;
      }
      timer = setTimeout(() => lookup(pin), 350);
    });
    locationForm.addEventListener('submit', event => {
      const pin = pinInput.value.trim();
      if (/^\d{6}$/.test(pin)) lookup(pin);
      else if (pin) {
        event.preventDefault();
        event.stopImmediatePropagation();
        show('Enter a valid six-digit Indian PIN code.', 'error');
        pinInput.focus();
      }
    }, true);
  }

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
