// ReelBlock content script (isolated world, document_start)
(() => {
  'use strict';
  if (window.__reelblockLoaded) return;
  window.__reelblockLoaded = true;

  const ROOT = document.documentElement;
  const HIDDEN_ATTR = 'data-reelblock-hidden';
  // /reels, /reel/<id>, /<user>/reels, /<user>/reel/<id>, /reels/audio/<id> ...
  const BLOCKED_PATH = /^\/(?:reels?|[^/]+\/reels?)(?:\/|$)/i;
  const NAV_REELS_PATH = /^\/(?:reels?|[^/]+\/reels)\/?$/i; // nav button & profile "Reels" tab

  let enabled = null; // unknown until storage answers
  let observer = null;
  let scanTimer = null;
  let lastHref = location.href;

  /* ---------- helpers ---------- */

  function isInstagramHost(host) {
    return host === 'instagram.com' || host === 'www.instagram.com';
  }

  function isBlockedUrl(href) {
    try {
      const u = new URL(href, location.href);
      return isInstagramHost(u.hostname) && BLOCKED_PATH.test(u.pathname);
    } catch (e) {
      return false;
    }
  }

  function inDirect() {
    return /^\/direct(\/|$)/i.test(location.pathname);
  }

  /* ---------- toast ---------- */

  let toastEl = null;
  let toastTimer = null;
  function showToast() {
    if (!document.body) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.textContent = 'ReelBlock: Reels are blocked';
      toastEl.style.cssText =
        'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483647;' +
        'background:#111;color:#fff;padding:10px 18px;border-radius:999px;font:600 13px/1.2 system-ui,sans-serif;' +
        'box-shadow:0 6px 24px rgba(0,0,0,.35);pointer-events:none;transition:opacity .25s;opacity:0';
    }
    if (!toastEl.isConnected) document.body.appendChild(toastEl);
    requestAnimationFrame(() => { toastEl.style.opacity = '1'; });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.style.opacity = '0';
      setTimeout(() => toastEl.remove(), 300);
    }, 2500);
  }

  function showPendingToast() {
    let pending = false;
    try {
      pending = sessionStorage.getItem('reelblock_toast') === '1';
      if (pending) sessionStorage.removeItem('reelblock_toast');
    } catch (e) { /* ignore */ }
    if (!pending) return;
    if (document.body) showToast();
    else document.addEventListener('DOMContentLoaded', showToast, { once: true });
  }

  /* ---------- URL enforcement ---------- */

  function updateFlags() {
    if (enabled) ROOT.setAttribute('data-reelblock', 'on');
    else ROOT.removeAttribute('data-reelblock');
    if (enabled && inDirect()) ROOT.setAttribute('data-reelblock-dm', '1');
    else ROOT.removeAttribute('data-reelblock-dm');
  }

  function enforce() {
    lastHref = location.href;
    updateFlags();
    if (!enabled) return;
    if (BLOCKED_PATH.test(location.pathname)) {
      try { sessionStorage.setItem('reelblock_toast', '1'); } catch (e) { /* ignore */ }
      location.replace(location.origin + '/');
      return;
    }
    scheduleScan();
  }

  /* ---------- interface hiding (complements content.css) ---------- */

  function hide(el) {
    if (!el || el.hasAttribute(HIDDEN_ATTR)) return;
    el.setAttribute(HIDDEN_ATTR, '1');
    el.style.setProperty('display', 'none', 'important');
  }

  // Climb out of wrapper elements that contain nothing but the link, so no empty
  // gaps/padding are left behind (nav item, profile tab, grid tile).
  function hideWithWrappers(anchor) {
    let el = anchor;
    for (let i = 0; i < 6; i++) {
      const p = el.parentElement;
      if (!p || p === document.body || p.children.length > 1) break;
      if (['NAV', 'MAIN', 'SECTION', 'ARTICLE', 'HEADER'].includes(p.tagName)) break;
      if (p.getAttribute('role') === 'tablist') break;
      el = p;
    }
    hide(el);
  }

  function scan() {
    scanTimer = null;
    if (!enabled || inDirect() || !document.body) return;

    const anchors = document.querySelectorAll('a[href*="/reel"]');
    for (const a of anchors) {
      if (a.closest('[' + HIDDEN_ATTR + ']')) continue;
      const href = a.getAttribute('href') || '';
      let path;
      try { path = new URL(href, location.href).pathname; } catch (e) { continue; }
      if (!BLOCKED_PATH.test(path)) continue;

      const article = a.closest('article');
      if (NAV_REELS_PATH.test(path)) {
        hideWithWrappers(a);              // sidebar/top "Reels" button, profile "Reels" tab
      } else if (article) {
        hide(article);                    // a feed post that is a Reel
      } else {
        hideWithWrappers(a);              // grid tile, suggested Reel, explore tile...
      }
    }
  }

  function scheduleScan() {
    if (scanTimer || !enabled) return;
    scanTimer = setTimeout(scan, 120);
  }

  function restoreHidden() {
    for (const el of document.querySelectorAll('[' + HIDDEN_ATTR + ']')) {
      el.removeAttribute(HIDDEN_ATTR);
      el.style.removeProperty('display');
    }
  }

  function startObserving() {
    if (observer) return;
    observer = new MutationObserver(scheduleScan);
    observer.observe(document, { childList: true, subtree: true });
  }

  function stopObserving() {
    if (observer) { observer.disconnect(); observer = null; }
    clearTimeout(scanTimer);
    scanTimer = null;
  }

  /* ---------- click interception ---------- */

  function onClick(e) {
    if (!enabled) return;
    const t = e.target;
    const a = t && t.closest ? t.closest('a[href]') : null;
    if (!a) return;
    const href = a.getAttribute('href');
    if (href && isBlockedUrl(href)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      showToast();
    }
  }

  /* ---------- state changes ---------- */

  function apply(value) {
    const next = value !== false; // default ON
    const changed = next !== enabled;
    enabled = next;
    if (enabled) {
      startObserving();
      enforce();
    } else {
      stopObserving();
      updateFlags();
      restoreHidden();
    }
    return changed;
  }

  function onNavigate() {
    if (enabled === null || location.href === lastHref) return;
    enforce();
  }

  /* ---------- init ---------- */

  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
  window.addEventListener('reelblock:navigate', onNavigate);
  window.addEventListener('popstate', onNavigate);
  window.addEventListener('hashchange', onNavigate);
  setInterval(onNavigate, 500); // cheap safety net for any navigation we did not see

  showPendingToast(); // must run before apply(), which may set a new toast flag

  try {
    chrome.storage.local.get({ enabled: true }, (res) => apply(res && res.enabled));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.enabled) apply(changes.enabled.newValue);
    });
  } catch (e) {
    // Extension was reloaded/updated; this orphaned script goes quiet.
  }
})();
