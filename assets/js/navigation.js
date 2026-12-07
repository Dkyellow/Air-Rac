/**
 * AIR RAC — Navigation & Header Interactions
 * Handles sticky header state, desktop dropdowns, keyboard navigation,
 * and mobile drawer navigation.
 */
(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const navItems = document.querySelectorAll('.primary-nav__item[data-dropdown]');
  const drawer = document.getElementById('mobile-drawer');
  const drawerOpenBtn = document.querySelector('[data-drawer-open]');
  const drawerCloseBtn = document.querySelector('[data-drawer-close]');
  const mobileAccordions = document.querySelectorAll('[data-mobile-accordion]');

  // Sticky Header Shadow on Scroll
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Desktop Dropdowns (Mouse, Click, Keyboard)
  const closeAllDropdowns = (exceptItem = null) => {
    navItems.forEach((item) => {
      if (item !== exceptItem) {
        item.classList.remove('is-open');
        const trigger = item.querySelector('.primary-nav__trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
    });
  };

  navItems.forEach((item) => {
    const trigger = item.querySelector('.primary-nav__trigger');
    const dropdown = item.querySelector('.nav-dropdown');
    if (!trigger || !dropdown) return;

    let closeTimer = null;

    const open = () => {
      clearTimeout(closeTimer);
      closeAllDropdowns(item);
      item.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    };

    const scheduleClose = () => {
      closeTimer = setTimeout(() => {
        item.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      }, 140);
    };

    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', scheduleClose);

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = item.classList.contains('is-open');
      if (isOpen) {
        item.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      } else {
        open();
      }
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        open();
        const firstLink = dropdown.querySelector('a');
        if (firstLink) firstLink.focus();
      } else if (e.key === 'Escape') {
        closeAllDropdowns();
        trigger.focus();
      }
    });

    dropdown.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        trigger.focus();
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.primary-nav__item[data-dropdown]')) {
      closeAllDropdowns();
    }
  });

  // Mobile Drawer
  let lastFocusedEl = null;

  const openDrawer = () => {
    if (!drawer) return;
    lastFocusedEl = document.activeElement;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (drawerOpenBtn) drawerOpenBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (drawerCloseBtn) drawerCloseBtn.focus();
  };

  const closeDrawer = () => {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (drawerOpenBtn) drawerOpenBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  if (drawerOpenBtn && drawer) {
    drawerOpenBtn.addEventListener('click', openDrawer);
  }
  if (drawerCloseBtn && drawer) {
    drawerCloseBtn.addEventListener('click', closeDrawer);
  }
  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) closeDrawer();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  // Mobile Sub-menu Accordions
  mobileAccordions.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });
})();
