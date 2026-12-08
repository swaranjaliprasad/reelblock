const toggle = document.getElementById('toggle');
const card = document.getElementById('card');
const statusText = document.getElementById('statusText');

function render(enabled) {
  toggle.checked = enabled;
  card.classList.toggle('is-on', enabled);
  statusText.textContent = enabled ? 'Reels Blocked' : 'Reels Allowed';
}

chrome.storage.local.get({ enabled: true }, ({ enabled }) => render(enabled !== false));

toggle.addEventListener('change', () => {
  const enabled = toggle.checked;
  render(enabled);
  chrome.storage.local.set({ enabled });
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.enabled) render(changes.enabled.newValue !== false);
});
