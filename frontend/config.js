// API base for split deployment: empty = same origin (local / Render full app).
// On Vercel, set this to the Render backend URL, e.g. 'https://premium-3d-portfolio.onrender.com'.
window.API_BASE = 'https://premium-3d-portfolio.onrender.com';
window.apiUrl = function (path) { const p = String(path); const full = p.startsWith('/api/') ? p : '/api/' + p.replace(/^\//, ''); return (window.API_BASE || '') + full; };
// Attach the admin token (cross-origin login) to API calls automatically.
(function () {
  const origFetch = window.fetch;
  window.fetch = function (url, opts) {
    opts = opts || {};
    try {
      const token = localStorage.getItem('pf_admin_token');
      if (token && typeof url === 'string' && url.includes('/api/')) {
        opts.headers = Object.assign({}, opts.headers || {});
        if (!opts.headers.Authorization) opts.headers.Authorization = 'Bearer ' + token;
      }
    } catch (e) { /* ignore */ }
    return origFetch(url, opts);
  };
})();

window.GOOGLE_CLIENT_ID = "572625044255-di5cti1u65e7n13c44cnjufatus372pd.apps.googleusercontent.com";
