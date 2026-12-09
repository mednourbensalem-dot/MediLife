(function () {
  var api = window.MEDILIFE_API_URL || '';

  api = String(api).trim().replace(/\/+$/, '').replace(/\/api$/, '');

  window.MEDILIFE_CONFIG = {
    apiUrl: api,
    demoMode: window.MEDILIFE_DEMO_MODE === true
  };

  document.documentElement.dataset.demo =
    window.MEDILIFE_CONFIG.demoMode ? 'on' : 'off';
})();
