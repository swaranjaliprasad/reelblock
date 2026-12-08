// ReelBlock service worker
// - Seeds the default setting (blocking ON)
// - Keeps a network-level redirect rule in sync with the ON/OFF setting, so
//   direct Reel URLs (typed, bookmarked, shared links, new tabs) never load.

const RULE_ID = 1;

const REDIRECT_RULE = {
  id: RULE_ID,
  priority: 1,
  action: {
    type: 'redirect',
    redirect: { url: 'https://www.instagram.com/' }
  },
  condition: {
    // /reels/, /reel/<id>/, /<user>/reels/, /<user>/reel/<id>/
    regexFilter: '^https?://(www\\.)?instagram\\.com/(reels?|[^/?#]+/reels?)([/?#].*)?$',
    resourceTypes: ['main_frame'],
    isUrlFilterCaseSensitive: false
  }
};

async function isEnabled() {
  const { enabled } = await chrome.storage.local.get('enabled');
  return enabled !== false; // default: ON
}

async function sync() {
  const enabled = await isEnabled();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [RULE_ID],
    addRules: enabled ? [REDIRECT_RULE] : []
  });
  await chrome.action.setBadgeBackgroundColor({ color: '#8e8e93' });
  await chrome.action.setBadgeText({ text: enabled ? '' : 'OFF' });
}

chrome.runtime.onInstalled.addListener(async () => {
  const { enabled } = await chrome.storage.local.get('enabled');
  if (typeof enabled !== 'boolean') {
    await chrome.storage.local.set({ enabled: true });
  }
  await sync();
});

chrome.runtime.onStartup.addListener(sync);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.enabled) sync();
});

// Also run when the worker wakes up for any reason.
sync();
