/* Extracted from inline <script> blocks in index.html for strict CSP readiness.
   1) Syncs <meta name="theme-color"> with data-theme.
   2) Manages legacy mobile "more" drawer helpers (studioMobileMore / studioMobileMoreClose).
   3) Fires deferred __TGAT1_HOME_HOOKS__ once the window finishes loading. */
(function () {
  'use strict';
  var D = document, W = window;

  function syncThemeColor() {
    var dark = D.documentElement.getAttribute('data-theme') === 'dark';
    D.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      m.setAttribute('content', dark ? '#101a2b' : '#f4f7ff');
    });
  }

  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncThemeColor).observe(D.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }
  syncThemeColor();

  W.studioMobileMore = function (btn) {
    var m = D.getElementById('studioMobileMore');
    if (!m) return;
    var show = m.hidden;
    m.hidden = !show;
    if (btn) btn.setAttribute('aria-expanded', String(show));
  };

  W.studioMobileMoreClose = function () {
    var m = D.getElementById('studioMobileMore');
    if (m) m.hidden = true;
    var b = D.querySelector('.studio-mobile-nav [data-page="more"]');
    if (b) b.setAttribute('aria-expanded', 'false');
  };

  D.addEventListener('click', function (e) {
    if (!e.target.closest('.mobile-more-menu') && !e.target.closest('[data-page="more"]')) {
      W.studioMobileMoreClose();
    }
  });

  W.addEventListener('load', function () {
    try {
      if (Array.isArray(W.__TGAT1_HOME_HOOKS__) && typeof W.STUDIO_PAGE !== 'undefined' && W.STUDIO_PAGE === 'home') {
        for (var i = 0; i < W.__TGAT1_HOME_HOOKS__.length; i++) {
          try { W.__TGAT1_HOME_HOOKS__[i](); } catch (_) {}
        }
      }
    } catch (_) {}
  });
})();
