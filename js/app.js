/*************************************************************************
 * 1. PWA MANIFEST & ICON
 *************************************************************************/
(function initPWA() {
  const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10B981"/><stop offset="100%" stop-color="#06B6D4"/></linearGradient></defs>
    <rect width="512" height="512" rx="112" fill="#0B0F17"/>
    <rect x="36" y="36" width="440" height="440" rx="88" fill="url(#g)" opacity="0.16"/>
    <path d="M136 256h240M104 208v96M408 208v96M152 168v176M360 168v176" stroke="url(#g)" stroke-width="34" stroke-linecap="round"/>
  </svg>`;
  const iconUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgIcon);
  document.getElementById('pwa-icon').href = iconUrl;
  const manifest = {
    name: 'IronFlow — Gym Workout Tracker & Guide',
    short_name: 'IronFlow',
    start_url: '.',
    display: 'standalone',
    background_color: '#0B0F17',
    theme_color: '#0B0F17',
    icons: [{ src: iconUrl, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }]
  };
  const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
  document.getElementById('pwa-manifest').href = URL.createObjectURL(blob);
})();

/*************************************************************************
 * 8. NAVIGATION & DISPATCHER (5 FIXED TABS)
 *************************************************************************/
function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const isActive = btn.dataset.tab === tab;
    btn.classList.toggle('text-emerald-400', isActive);
    btn.classList.toggle('text-slate-400', !isActive);
  });
  renderCurrentTab();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderCurrentTab() {
  Object.values(chartInstances).forEach(ch => { try { ch.destroy(); } catch (e) {} });
  chartInstances = {};

  const header = document.getElementById('main-header');
  const resumePill = document.getElementById('resume-workout-pill');
  if (state.activeWorkout && currentTab === 'train') header.classList.add('hidden');
  else header.classList.remove('hidden');
  if (state.activeWorkout && currentTab !== 'train') resumePill.classList.remove('hidden');
  else resumePill.classList.add('hidden');

  const main = document.getElementById('main-content');
  if (currentTab === 'train') renderTrainTab(main);
  else if (currentTab === 'guides') renderGuidesTab(main);
  else if (currentTab === 'history') renderHistoryTab(main);
  else if (currentTab === 'progress') renderProgressTab(main);
  else if (currentTab === 'tools') renderToolsTab(main);
}

/*************************************************************************
 * 16. INITIALIZATION
 *************************************************************************/
let appBooted = false;

async function bootIronFlow() {
  if (appBooted) return;
  appBooted = true;

  // Render immediately so UI is instant even if IndexedDB or CDNs are slow/offline
  try {
    applyTheme();
    if (state.activeWorkout) { startWorkoutClock(); requestWakeLock(); }
    updateSyncHeaderUI();
    renderCurrentTab();
  } catch (err) {
    console.error('IronFlow boot render error:', err);
  }

  // Async hydration (Vault recovery, persistent storage, progress photos, cloud sync)
  try {
    const recovered = await autoRecoverFromVaultOnBoot();
    await requestPersistentStorage();
    await loadAllPhotos();
    applyTheme();
    updateSyncHeaderUI();
    if (recovered || currentTab === 'progress' || currentTab === 'tools') {
      renderCurrentTab();
    }
  } catch (err) {
    console.error('IronFlow vault/photo init error:', err);
  }

  try {
    await initCloudSync();
  } catch (err) {
    console.error('IronFlow cloud init error:', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootIronFlow);
} else {
  bootIronFlow();
}
window.addEventListener('load', bootIronFlow);
