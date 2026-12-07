/**
 * AIR RAC — Country / Market Selector
 * Explicit user-initiated switching between Global, United Kingdom, and Zimbabwe.
 * Never uses IP geolocation or automatic redirection.
 */
(() => {
  'use strict';

  const selectors = document.querySelectorAll('[data-country-selector]');
  if (!selectors.length) return;

  const closeAll = () => {
    selectors.forEach((el) => {
      el.classList.remove('is-open');
      const btn = el.querySelector('.country-selector__btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  };

  selectors.forEach((selector) => {
    const btn = selector.querySelector('.country-selector__btn');
    const menu = selector.querySelector('.country-selector__menu');
    if (!btn || !menu) return;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = selector.classList.contains('is-open');
      closeAll();
      if (!isOpen) {
        selector.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selector.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        const firstOption = menu.querySelector('a');
        if (firstOption) firstOption.focus();
      } else if (e.key === 'Escape') {
        closeAll();
        btn.focus();
      }
    });

    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAll();
        btn.focus();
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-country-selector]')) {
      closeAll();
    }
  });
})();
