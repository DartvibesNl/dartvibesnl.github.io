/* X01 compact setup — keep the optional custom start score in Advanced. */
(() => {
  'use strict';
  const start = document.getElementById('uStart');
  const toggle = document.getElementById('uUseCustomStart53');
  const customOption = start?.querySelector('option[value="custom"]');
  if (!start || !toggle || !customOption) return;

  // Keep the old value available to existing presets and stored sessions,
  // but do not show it as one of the three everyday start-score choices.
  customOption.hidden = true;
  toggle.checked = start.value === 'custom';

  start.addEventListener('change', () => {
    toggle.checked = start.value === 'custom';
  });

  toggle.addEventListener('change', () => {
    if (toggle.checked) {
      start.value = 'custom';
    } else if (start.value === 'custom') {
      start.value = '501';
    }
    start.dispatchEvent(new Event('change', { bubbles: true }));
  });
})();
