// Lightweight analytics wrapper for DownGit.
// Set window.DOWNGIT_GA_ID = 'G-XXXXXXXXXX' (e.g. in index.html) to enable GA4.
(function () {
  var gaLoaded = false;

  function loadGA4() {
    var gaId = window.DOWNGIT_GA_ID;
    if (!gaId || gaLoaded) return;
    gaLoaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { anonymize_ip: true });

    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
    document.head.appendChild(script);
  }

  // Defer loading until after window.load + 1s to avoid blocking first paint
  if (typeof window !== 'undefined') {
    window.addEventListener('load', function () {
      setTimeout(loadGA4, 1000);
    });
  }

  window.downGitAnalytics = {
    track: function (eventName, params) {
      try {
        if (typeof window.gtag === 'function') {
          window.gtag('event', eventName, params || {});
        }
      } catch (e) {
        // Never break core functionality due to analytics
      }
    }
  };
})();
