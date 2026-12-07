/**
 * AIR RAC — Blog Filtering & Static Content Index
 * Structured cleanly so a future PHP/MySQL backend or headless CMS can
 * replace the static markup/data without altering frontend presentation.
 */
(() => {
  'use strict';

  const blogGrid = document.querySelector('[data-blog-grid]');
  if (!blogGrid) return;

  const filterBtns = document.querySelectorAll('[data-blog-filter]');
  const cards = Array.from(blogGrid.querySelectorAll('[data-blog-card]'));
  const emptyMsg = document.querySelector('[data-blog-empty]');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');

      const category = btn.dataset.blogFilter || 'all';
      let visible = 0;

      cards.forEach((card) => {
        const cardCat = card.dataset.category || '';
        const cardMarket = card.dataset.market || '';
        const show = category === 'all' || cardCat === category || cardMarket === category;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (emptyMsg) {
        emptyMsg.hidden = visible > 0;
      }
    });
  });
})();
