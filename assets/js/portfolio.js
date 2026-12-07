/**
 * AIR RAC — Project Portfolio Filtering & Accessible Lightbox
 * Uses clearly labeled template/placeholder case studies until verified AIR RAC project
 * documentation and photographs are supplied.
 */
(() => {
  'use strict';

  const grid = document.querySelector('[data-portfolio-grid]');
  if (!grid) return;

  const countryButtons = document.querySelectorAll('[data-filter-country]');
  const categoryButtons = document.querySelectorAll('[data-filter-category]');
  const cards = Array.from(grid.querySelectorAll('[data-project-card]'));
  const emptyState = document.querySelector('[data-portfolio-empty]');

  let activeCountry = grid.dataset.defaultCountry || 'all';
  let activeCategory = 'all';

  const applyFilters = () => {
    let visibleCount = 0;
    cards.forEach((card) => {
      const cardCountry = card.dataset.country || '';
      const cardCategory = card.dataset.category || '';
      const matchCountry = activeCountry === 'all' || cardCountry === activeCountry;
      const matchCategory = activeCategory === 'all' || cardCategory === activeCategory;
      const show = matchCountry && matchCategory;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  };

  countryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      countryButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      activeCountry = btn.dataset.filterCountry || 'all';
      applyFilters();
    });
  });

  categoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      categoryButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      activeCategory = btn.dataset.filterCategory || 'all';
      applyFilters();
    });
  });

  applyFilters();

  // Accessible Lightbox
  const lightbox = document.getElementById('project-lightbox');
  if (!lightbox) return;

  const lbImg = lightbox.querySelector('[data-lightbox-img]');
  const lbTitle = lightbox.querySelector('[data-lightbox-title]');
  const lbMeta = lightbox.querySelector('[data-lightbox-meta]');
  const lbDesc = lightbox.querySelector('[data-lightbox-desc]');
  const lbClose = lightbox.querySelector('[data-lightbox-close]');
  let lastTrigger = null;

  const openLightbox = (card, trigger) => {
    lastTrigger = trigger;
    const img = card.querySelector('img');
    const title = card.querySelector('[data-project-title]');
    const meta = card.querySelector('[data-project-meta]');
    const desc = card.querySelector('[data-project-desc]');

    if (lbImg && img) {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
    }
    if (lbTitle && title) lbTitle.textContent = title.textContent;
    if (lbMeta && meta) lbMeta.textContent = meta.textContent;
    if (lbDesc && desc) lbDesc.textContent = desc.textContent;

    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  grid.querySelectorAll('[data-lightbox-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('[data-project-card]');
      if (card) openLightbox(card, btn);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });
})();
