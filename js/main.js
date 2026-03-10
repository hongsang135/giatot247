/* main.js
   - Bind CTA buttons to affiliate links stored in config.js
   - Smooth scroll from hero CTA to campaigns
   - FAQ accordion toggle
   - IntersectionObserver to reveal elements on scroll
*/

document.addEventListener('DOMContentLoaded', function () {
  // Smooth scroll from hero CTA to campaigns
  const heroCta = document.getElementById('hero-cta');
  const campaignsEl = document.getElementById('campaigns');
  const scrollIndicator = document.getElementById('scroll-indicator');
  const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 64;

  function smoothScrollTo(el) {
    const top = el.getBoundingClientRect().top + window.pageYOffset - headerHeight - 12;
    window.scrollTo({top, behavior: 'smooth'});
  }

  if (heroCta) {
    heroCta.addEventListener('click', function () {
      smoothScrollTo(campaignsEl);
    });
  }
  if (scrollIndicator) {
    scrollIndicator.addEventListener('click', function () { smoothScrollTo(campaignsEl); });
  }

  // Bind campaign CTA buttons to the affiliate links in CAMPAIGNS
  const campaignButtons = document.querySelectorAll('[data-campaign-btn]');
  campaignButtons.forEach(btn => {
    const campaignKey = btn.getAttribute('data-campaign-btn');
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const cfg = CAMPAIGNS[campaignKey];
      if (!cfg || !cfg.affiliateLink) {
        console.warn('Affiliate link not found for', campaignKey);
        return;
      }
      // Open in new tab
      window.open(cfg.affiliateLink, '_blank', 'noopener');
    });
  });

  // FAQ accordion
  const faqButtons = document.querySelectorAll('.faq-question');
  faqButtons.forEach(btn => {
    btn.addEventListener('click', toggleFaq);
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFaq.call(btn, e); }
    });
  });

  function toggleFaq(e) {
    const btn = (this instanceof Element) ? this : e.currentTarget;
    const targetId = btn.getAttribute('aria-controls');
    const panel = document.getElementById(targetId);
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    if (expanded) {
      // collapse
      btn.setAttribute('aria-expanded', 'false');
      slideUp(panel);
    } else {
      btn.setAttribute('aria-expanded', 'true');
      slideDown(panel);
    }
  }

  /* Simple slide up/down animations for content panels */
  function slideUp(el) {
    if (!el) return;
    el.style.height = el.scrollHeight + 'px';
    requestAnimationFrame(() => {
      el.style.transition = 'height 300ms ease';
      el.style.height = '0px';
    });
    el.addEventListener('transitionend', function _end() {
      el.hidden = true;
      el.style.removeProperty('height');
      el.style.removeProperty('transition');
      el.removeEventListener('transitionend', _end);
    });
  }

  function slideDown(el) {
    if (!el) return;
    el.hidden = false;
    const h = el.scrollHeight;
    el.style.height = '0px';
    requestAnimationFrame(() => {
      el.style.transition = 'height 300ms ease';
      el.style.height = h + 'px';
    });
    el.addEventListener('transitionend', function _end() {
      el.style.removeProperty('height');
      el.style.removeProperty('transition');
      el.removeEventListener('transitionend', _end);
    });
  }

  // IntersectionObserver for reveal animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // Nav links smooth scroll binding (logo and header nav)
  document.querySelectorAll('[data-scroll-target]').forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('data-scroll-target');
      const targetEl = document.getElementById(targetId);
      if (targetEl) smoothScrollTo(targetEl);
    });
  });

  // Search overlay: open/close behavior bound to the new "Tìm kiếm" nav item
  const navSearch = document.getElementById('nav-search');
  const searchOverlay = document.getElementById('search-overlay');
  const searchClose = document.getElementById('search-close');
  const searchInput = document.getElementById('search-input');

  function openSearch() {
    if (!searchOverlay) return;
    searchOverlay.hidden = false;
    searchOverlay.setAttribute('aria-hidden', 'false');
    // small timeout to ensure element is visible before focusing
    setTimeout(() => searchInput && searchInput.focus(), 50);
  }

  function closeSearch() {
    if (!searchOverlay) return;
    searchOverlay.hidden = true;
    searchOverlay.setAttribute('aria-hidden', 'true');
    if (navSearch) navSearch.focus();
  }

  if (navSearch) {
    // Disable search functionality temporarily (still visible, not clickable)
    navSearch.style.pointerEvents = 'none';
    navSearch.style.opacity = '0.6';
    navSearch.setAttribute('aria-disabled', 'true');

    // Keep the event handler commented out while disabled
    // navSearch.addEventListener('click', function (e) {
    //   e.preventDefault();
    //   openSearch();
    // });
  }
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (searchOverlay) {
    // close when clicking the dimmed background
    searchOverlay.addEventListener('click', function (e) { if (e.target === searchOverlay) closeSearch(); });
  }
  // keyboard: ESC to close search overlay
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && searchOverlay && !searchOverlay.hidden) closeSearch();
  });

});
