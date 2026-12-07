/**
 * AIR RAC — Core UI Initializers
 * FAQ Accordions, Back-to-Top control, Quick Solution Finder, and dynamic year.
 */
(() => {
  'use strict';

  // FAQ Accordions
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      panel.hidden = isExpanded;
    });
  });

  // Hero Quick Solution Finder (routes cleanly to localized UK or Zimbabwe service page)
  const quickFinder = document.querySelector('[data-quick-finder]');
  if (quickFinder) {
    quickFinder.addEventListener('submit', (e) => {
      e.preventDefault();
      const market = quickFinder.querySelector('[name="qf_market"]')?.value || 'uk';
      const service = quickFinder.querySelector('[name="qf_service"]')?.value || 'air-conditioning';
      const basePrefix = quickFinder.dataset.prefix || '';
      const targetMarket = market === 'zimbabwe' ? 'zimbabwe' : 'uk';
      window.location.href = `${basePrefix}${targetMarket}/${service}.html`;
    });
  }

  // Back-to-Top Button
  const backToTop = document.querySelector('[data-back-to-top]');
  if (backToTop) {
    const toggleBackToTop = () => {
      backToTop.classList.toggle('is-visible', window.scrollY > 480);
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTop.addEventListener('click', () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  // Dynamic Year
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
