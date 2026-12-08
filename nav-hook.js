// Runs in the page's own JS world (MAIN) so it can see Instagram's SPA
// navigation (history.pushState / replaceState). It only dispatches a DOM event;
// content.js (isolated world) listens for it.
(() => {
  if (window.__reelblockHook) return;
  window.__reelblockHook = true;

  const notify = () => {
    try { window.dispatchEvent(new Event('reelblock:navigate')); } catch (e) { /* ignore */ }
  };

  for (const method of ['pushState', 'replaceState']) {
    const original = history[method];
    history[method] = function () {
      const result = original.apply(this, arguments);
      notify();
      return result;
    };
  }
  window.addEventListener('popstate', notify);
})();
