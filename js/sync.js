/*************************************************************************
 * 15C. AUTO-SYNC, CLOUD PROFILES (SUPABASE) & LOCAL PROTECTION VAULT
 *************************************************************************/
// To enable free cross-device Cloud Profiles & Auto-Sync on GitHub Pages:
// 1. Create a free project at https://supabase.com
// 2. Run the SQL table snippet in Supabase SQL Editor (creates `ironflow_profiles` with RLS)
// 3. Paste your Project URL and anon public key below and push to GitHub:
const SUPABASE_URL = '';
const SUPABASE_ANON_KEY = '';

const VAULT_DB_NAME = 'IronFlowVaultDB';
const VAULT_KV_STORE = 'kv';
const VAULT_SNAP_STORE = 'snapshots';
const MAX_SNAPSHOTS = 10;

let vaultPersistentGranted = false;
let vaultSnapshotCount = 0;
let supabaseClient = null;
let cloudUser = null;
let cloudSyncStatus = 'local'; // 'local' | 'syncing' | 'synced' | 'offline' | 'error'
let cloudSyncError = '';
let cloudSyncTimer = null;
let pendingCloudSync = false;
let authModalMode = 'signin'; // 'signin' | 'signup'

function isCloudConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase && typeof window.supabase.createClient === 'function');
}

function openVaultDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(VAULT_DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(VAULT_KV_STORE)) {
        db.createObjectStore(VAULT_KV_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(VAULT_SNAP_STORE)) {
        db.createObjectStore(VAULT_SNAP_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveVaultMirror(stateObj) {
  try {
    const db = await openVaultDB();
    const tx = db.transaction(VAULT_KV_STORE, 'readwrite');
    tx.objectStore(VAULT_KV_STORE).put({
      key: 'latest_state',
      savedAt: Date.now(),
      data: JSON.parse(JSON.stringify(stateObj))
    });
  } catch (e) {}
}

async function loadVaultMirror() {
  try {
    const db = await openVaultDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(VAULT_KV_STORE, 'readonly');
      const req = tx.objectStore(VAULT_KV_STORE).get('latest_state');
      req.onsuccess = () => resolve(req.result ? req.result.data : null);
      req.onerror = () => resolve(null);
    });
  } catch (e) { return null; }
}

async function getAllSnapshots() {
  try {
    const db = await openVaultDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(VAULT_SNAP_STORE, 'readonly');
      const req = tx.objectStore(VAULT_SNAP_STORE).getAll();
      req.onsuccess = () => {
        const list = (req.result || []).sort((a, b) => new Date(b.dateISO) - new Date(a.dateISO));
        vaultSnapshotCount = list.length;
        resolve(list);
      };
      req.onerror = () => resolve([]);
    });
  } catch (e) { return []; }
}

async function createRecoverySnapshot(reason = 'Manual Snapshot') {
  try {
    const db = await openVaultDB();
    const snap = {
      id: 'snap_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      dateISO: new Date().toISOString(),
      reason,
      summary: `${state.routines.length} routines · ${(state.customTemplates || []).length} templates · ${state.history.length} workouts`,
      state: JSON.parse(JSON.stringify(state))
    };
    await new Promise((resolve, reject) => {
      const tx = db.transaction(VAULT_SNAP_STORE, 'readwrite');
      tx.objectStore(VAULT_SNAP_STORE).put(snap);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    const all = await getAllSnapshots();
    if (all.length > MAX_SNAPSHOTS) {
      const toRemove = all.slice(MAX_SNAPSHOTS);
      const tx = db.transaction(VAULT_SNAP_STORE, 'readwrite');
      const store = tx.objectStore(VAULT_SNAP_STORE);
      toRemove.forEach(old => store.delete(old.id));
      vaultSnapshotCount = MAX_SNAPSHOTS;
    }
  } catch (e) {}
}

async function restoreSnapshotById(snapId) {
  const snaps = await getAllSnapshots();
  const target = snaps.find(s => s.id === snapId);
  if (!target || !target.state) { showToast('Snapshot not found', 'red'); return; }
  await createRecoverySnapshot('Safety backup before restoring snapshot');
  state = normalizeState(target.state);
  saveState({ immediateCloud: true });
  applyTheme();
  closeModal();
  renderCurrentTab();
  showToast(`Restored snapshot: ${target.reason}`);
}

async function deleteSnapshotById(snapId) {
  try {
    const db = await openVaultDB();
    await new Promise((resolve) => {
      const tx = db.transaction(VAULT_SNAP_STORE, 'readwrite');
      tx.objectStore(VAULT_SNAP_STORE).delete(snapId);
      tx.oncomplete = () => resolve();
    });
    await getAllSnapshots();
    openProfileSyncModal();
    showToast('Snapshot removed');
  } catch (e) {}
}

async function requestPersistentStorage() {
  try {
    if (navigator.storage && navigator.storage.persisted) {
      const already = await navigator.storage.persisted();
      if (already) { vaultPersistentGranted = true; return true; }
      if (navigator.storage.persist) {
        vaultPersistentGranted = await navigator.storage.persist();
        return vaultPersistentGranted;
      }
    }
  } catch (e) {}
  return false;
}

async function autoRecoverFromVaultOnBoot() {
  let recovered = false;
  try {
    await getAllSnapshots();
    if (!localStateFoundOnBoot) {
      const mirrored = await loadVaultMirror();
      if (mirrored && (mirrored.history?.length || mirrored.customTemplates?.length || mirrored.routines?.length)) {
        state = normalizeState(mirrored);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        recovered = true;
        showToast('Auto-recovered your routines & logs from local Vault!', 'cyan');
      }
    } else {
      saveVaultMirror(state);
    }
  } catch (e) {}
  return recovered;
}

/* Smart Merge: combines routines, custom templates, exercises, history, metrics & notes from 2 devices */
function smartMergeStates(localRaw, cloudRaw) {
  const localSt = normalizeState(localRaw);
  const cloudSt = normalizeState(cloudRaw);
  const localTs = Number(localSt.meta?.updatedAt) || 0;
  const cloudTs = Number(cloudSt.meta?.updatedAt) || 0;
  const newer = localTs >= cloudTs ? localSt : cloudSt;
  const older = localTs >= cloudTs ? cloudSt : localSt;

  const mergeById = (olderArr, newerArr) => {
    const map = new Map();
    (olderArr || []).forEach(item => { if (item && item.id) map.set(item.id, item); });
    (newerArr || []).forEach(item => { if (item && item.id) map.set(item.id, item); });
    return Array.from(map.values());
  };

  const mergedHistory = mergeById(older.history, newer.history)
    .sort((a, b) => new Date(a.dateISO) - new Date(b.dateISO));
  const mergedMetrics = mergeById(older.bodyMetrics, newer.bodyMetrics)
    .sort((a, b) => new Date(a.dateISO) - new Date(b.dateISO));
  const mergedRoutines = mergeById(older.routines, newer.routines);
  const mergedTemplates = mergeById(older.customTemplates, newer.customTemplates);
  const mergedCustomEx = mergeById(
    older.exercises.filter(e => !DEFAULT_EXERCISES.some(d => d.id === e.id)),
    newer.exercises.filter(e => !DEFAULT_EXERCISES.some(d => d.id === e.id))
  );

  return normalizeState({
    ...newer,
    exercises: [...JSON.parse(JSON.stringify(DEFAULT_EXERCISES)), ...mergedCustomEx],
    routines: mergedRoutines,
    customTemplates: mergedTemplates,
    history: mergedHistory,
    bodyProfile: {
      ...(older.bodyProfile || {}),
      ...Object.fromEntries(Object.entries(newer.bodyProfile || {}).filter(([, v]) => v !== '' && v !== null && v !== undefined))
    },
    bodyMetrics: mergedMetrics,
    pinnedNotes: { ...(older.pinnedNotes || {}), ...(newer.pinnedNotes || {}) },
    favoriteExercises: Array.from(new Set([...(older.favoriteExercises || []), ...(newer.favoriteExercises || [])])),
    sorenessOverrides: { ...(older.sorenessOverrides || {}), ...(newer.sorenessOverrides || {}) },
    meta: {
      ...older.meta,
      ...newer.meta,
      profileName: newer.meta?.profileName || older.meta?.profileName || '',
      updatedAt: Date.now()
    }
  });
}

function hasMeaningfulLocalData(st) {
  if (!st) return false;
  if ((st.history || []).length > 0) return true;
  if ((st.customTemplates || []).length > 0) return true;
  if ((st.bodyMetrics || []).length > 0) return true;
  if (Object.keys(st.pinnedNotes || {}).length > 0) return true;
  const defaultIds = DEFAULT_ROUTINES.map(r => r.id).join(',');
  const curIds = (st.routines || []).map(r => r.id).join(',');
  if (curIds !== defaultIds) return true;
  return false;
}

function formatRelativeTime(iso) {
  if (!iso) return 'Never';
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function updateSyncHeaderUI() {
  const dot = document.getElementById('header-sync-dot');
  const lbl = document.getElementById('header-sync-label');
  if (!dot || !lbl) return;

  const shortName = (state.meta?.profileName || '').trim()
    || (cloudUser?.email ? cloudUser.email.split('@')[0] : '');

  if (cloudUser) {
    if (cloudSyncStatus === 'syncing') {
      dot.className = 'w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0';
      lbl.textContent = 'Syncing…';
    } else if (cloudSyncStatus === 'offline' || pendingCloudSync) {
      dot.className = 'w-2 h-2 rounded-full bg-amber-400 shrink-0';
      lbl.textContent = 'Queued';
    } else if (cloudSyncStatus === 'error') {
      dot.className = 'w-2 h-2 rounded-full bg-rose-400 shrink-0';
      lbl.textContent = 'Retry Sync';
    } else {
      dot.className = 'w-2 h-2 rounded-full bg-emerald-400 shrink-0';
      lbl.textContent = shortName || 'Synced';
    }
  } else {
    if ((state.meta?.changesSinceBackup || 0) >= 5) {
      dot.className = 'w-2 h-2 rounded-full bg-amber-400 shrink-0';
      lbl.textContent = shortName || 'Backup';
    } else {
      dot.className = 'w-2 h-2 rounded-full bg-emerald-400 shrink-0';
      lbl.textContent = shortName || 'Vault';
    }
  }
}

/* Cloud Sync (Supabase) Lifecycle */
async function initCloudSync() {
  if (!isCloudConfigured()) {
    cloudSyncStatus = 'local';
    updateSyncHeaderUI();
    return;
  }
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    const { data } = await supabaseClient.auth.getSession();
    if (data?.session?.user) {
      cloudUser = data.session.user;
      await pullAndReconcileCloudState(false);
    }
    supabaseClient.auth.onAuthStateChange(async (event, session) => {
      const prevId = cloudUser?.id;
      cloudUser = session?.user || null;
      if (event === 'SIGNED_IN' && cloudUser && cloudUser.id !== prevId) {
        await pullAndReconcileCloudState(true);
        renderCurrentTab();
      } else if (event === 'SIGNED_OUT') {
        cloudSyncStatus = 'local';
        pendingCloudSync = false;
        updateSyncHeaderUI();
        renderCurrentTab();
      }
    });
  } catch (e) {
    cloudSyncStatus = 'error';
    cloudSyncError = e.message || 'Cloud init failed';
    updateSyncHeaderUI();
  }
}

function scheduleCloudSync(immediate = false) {
  if (!supabaseClient || !cloudUser) return;
  if (!navigator.onLine) {
    pendingCloudSync = true;
    cloudSyncStatus = 'offline';
    updateSyncHeaderUI();
    return;
  }
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => pushCloudState(false), immediate ? 150 : 1800);
}

async function pushCloudState(showSuccessToast = false) {
  if (!supabaseClient || !cloudUser) return false;
  if (!navigator.onLine) {
    pendingCloudSync = true;
    cloudSyncStatus = 'offline';
    updateSyncHeaderUI();
    return false;
  }
  cloudSyncStatus = 'syncing';
  cloudSyncError = '';
  updateSyncHeaderUI();
  try {
    const nowISO = new Date().toISOString();
    const payload = {
      user_id: cloudUser.id,
      profile_name: (state.meta?.profileName || '').trim() || cloudUser.email.split('@')[0],
      schema_version: state.schemaVersion || 5,
      state_json: { ...state, meta: { ...state.meta, lastCloudSyncISO: nowISO } },
      updated_at: nowISO
    };
    const { error } = await supabaseClient
      .from('ironflow_profiles')
      .upsert(payload, { onConflict: 'user_id' });
    if (error) throw error;
    state.meta.lastCloudSyncISO = nowISO;
    state.meta.changesSinceBackup = 0;
    pendingCloudSync = false;
    cloudSyncStatus = 'synced';
    saveState({ preserveTimestamp: true, skipCloud: true });
    if (showSuccessToast) showToast('Synced to Cloud Profile!');
    return true;
  } catch (err) {
    pendingCloudSync = true;
    cloudSyncStatus = 'error';
    cloudSyncError = err.message || 'Sync error';
    updateSyncHeaderUI();
    if (showSuccessToast) showToast('Cloud sync failed — saved safely locally', 'red');
    return false;
  }
}

async function pullAndReconcileCloudState(isInteractiveSignIn = false) {
  if (!supabaseClient || !cloudUser) return;
  if (!navigator.onLine) {
    cloudSyncStatus = 'offline';
    updateSyncHeaderUI();
    return;
  }
  cloudSyncStatus = 'syncing';
  updateSyncHeaderUI();
  try {
    const { data, error } = await supabaseClient
      .from('ironflow_profiles')
      .select('state_json, updated_at, profile_name')
      .eq('user_id', cloudUser.id)
      .maybeSingle();
    if (error) throw error;

    if (!data || !data.state_json) {
      await pushCloudState(isInteractiveSignIn);
      return;
    }

    const cloudState = normalizeState(data.state_json);
    const cloudTs = Number(cloudState.meta?.updatedAt) || new Date(data.updated_at).getTime() || 0;
    const localTs = Number(state.meta?.updatedAt) || 0;
    const localHasData = hasMeaningfulLocalData(state);
    const cloudHasData = hasMeaningfulLocalData(cloudState);

    if (!localHasData && cloudHasData) {
      state = cloudState;
      state.meta.lastCloudSyncISO = new Date().toISOString();
      state.meta.changesSinceBackup = 0;
      saveState({ preserveTimestamp: true, skipCloud: true });
      applyTheme();
      cloudSyncStatus = 'synced';
      updateSyncHeaderUI();
      renderCurrentTab();
      showToast('Restored your Cloud Profile!');
      return;
    }

    if (isInteractiveSignIn && localHasData && cloudHasData && Math.abs(cloudTs - localTs) > 3000) {
      cloudSyncStatus = 'synced';
      updateSyncHeaderUI();
      openSyncConflictModal(cloudState);
      return;
    }

    if (cloudTs > localTs + 1500) {
      await createRecoverySnapshot('Before automatic cloud merge');
      state = smartMergeStates(state, cloudState);
      saveState({ preserveTimestamp: true, skipCloud: true });
      applyTheme();
      await pushCloudState(false);
      renderCurrentTab();
    } else if (localTs > cloudTs + 1500 || pendingCloudSync) {
      await pushCloudState(false);
    } else {
      cloudSyncStatus = 'synced';
      updateSyncHeaderUI();
    }
  } catch (err) {
    cloudSyncStatus = 'error';
    cloudSyncError = err.message || 'Could not reach cloud';
    updateSyncHeaderUI();
  }
}

function openSyncConflictModal(cloudState) {
  window._pendingCloudState = cloudState;
  openModal(`
    <div class="p-6 overflow-y-auto">
      <h3 class="text-lg font-black mb-1">Sync This Device With Cloud?</h3>
      <p class="text-xs text-muted mb-4">Both this device and your Cloud Profile have data. Choose how to combine them—nothing will be lost with Smart Merge.</p>
      <div class="grid grid-cols-2 gap-2.5 mb-4 text-xs">
        <div class="surface-elevated rounded-xl p-3">
          <div class="text-[10px] font-extrabold uppercase text-cyan-400 mb-1">This Device</div>
          <div><b>${state.routines.length}</b> routines · <b>${(state.customTemplates || []).length}</b> templates</div>
          <div class="text-muted mt-0.5"><b>${state.history.length}</b> workouts</div>
        </div>
        <div class="surface-elevated rounded-xl p-3">
          <div class="text-[10px] font-extrabold uppercase text-emerald-400 mb-1">Cloud Profile</div>
          <div><b>${cloudState.routines.length}</b> routines · <b>${(cloudState.customTemplates || []).length}</b> templates</div>
          <div class="text-muted mt-0.5"><b>${cloudState.history.length}</b> workouts</div>
        </div>
      </div>
      <div class="space-y-2">
        <button onclick="resolveSyncConflict('merge')" class="w-full py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">✨ Smart Merge Both (Recommended)</button>
        <button onclick="resolveSyncConflict('cloud')" class="w-full py-2.5 rounded-xl surface-elevated font-bold text-xs text-cyan-400">Use Cloud Profile (Saves local snapshot first)</button>
        <button onclick="resolveSyncConflict('local')" class="w-full py-2.5 rounded-xl surface-elevated font-bold text-xs text-muted">Keep This Device &amp; Update Cloud</button>
      </div>
    </div>
  `);
}

async function resolveSyncConflict(mode) {
  const cloudSt = window._pendingCloudState;
  window._pendingCloudState = null;
  if (!cloudSt) { closeModal(); return; }
  await createRecoverySnapshot(`Before Sync (${mode})`);
  if (mode === 'merge') {
    state = smartMergeStates(state, cloudSt);
  } else if (mode === 'cloud') {
    state = normalizeState(cloudSt);
  }
  saveState({ skipCloud: true });
  applyTheme();
  closeModal();
  await pushCloudState(false);
  renderCurrentTab();
  showToast(mode === 'merge' ? 'Merged & synced both devices!' : mode === 'cloud' ? 'Loaded Cloud Profile!' : 'Uploaded this device to Cloud!');
}

async function handleCloudAuthSubmit(event) {
  event.preventDefault();
  if (!supabaseClient) return;
  const email = (document.getElementById('auth-email')?.value || '').trim();
  const password = document.getElementById('auth-password')?.value || '';
  const displayName = (document.getElementById('auth-name')?.value || '').trim();
  const btn = document.getElementById('auth-submit-btn');
  if (!email || !password) { showToast('Enter email and password', 'red'); return; }
  if (password.length < 6) { showToast('Password must be at least 6 characters', 'red'); return; }
  if (btn) { btn.disabled = true; btn.textContent = 'Please wait…'; }

  try {
    if (authModalMode === 'signup') {
      if (displayName) {
        state.meta.profileName = displayName;
        saveState({ preserveTimestamp: true, skipCloud: true });
      }
      const { data, error } = await supabaseClient.auth.signUp({ email, password });
      if (error) throw error;
      if (data?.session?.user) {
        cloudUser = data.session.user;
        closeModal();
        await pullAndReconcileCloudState(true);
        showToast('Account created & auto-sync enabled!');
      } else {
        showToast('Check your email to confirm your account!', 'cyan');
        openProfileSyncModal();
      }
    } else {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      cloudUser = data.user;
      closeModal();
      await pullAndReconcileCloudState(true);
    }
  } catch (err) {
    showToast(err.message || 'Sign in failed', 'red');
    if (btn) { btn.disabled = false; btn.textContent = authModalMode === 'signup' ? 'Create Cloud Profile' : 'Sign In & Sync'; }
  }
}

async function sendCloudMagicLink() {
  if (!supabaseClient) return;
  const email = (document.getElementById('auth-email')?.value || '').trim();
  if (!email) { showToast('Enter your email above first', 'red'); return; }
  try {
    const { error } = await supabaseClient.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.href.split('#')[0] }
    });
    if (error) throw error;
    showToast('Magic sign-in link sent! Check your inbox.', 'cyan');
  } catch (err) {
    showToast(err.message || 'Could not send magic link', 'red');
  }
}

async function signOutCloudProfile() {
  if (!supabaseClient) return;
  await supabaseClient.auth.signOut();
  cloudUser = null;
  cloudSyncStatus = 'local';
  pendingCloudSync = false;
  updateSyncHeaderUI();
  closeModal();
  renderCurrentTab();
  showToast('Signed out — local data kept safely on this device');
}

function saveProfileDisplayName() {
  const val = (document.getElementById('prof-name-input')?.value || '').trim();
  state.meta.profileName = val;
  saveState({ immediateCloud: true });
  showToast(val ? `Profile name set to "${val}"` : 'Profile name cleared');
  renderCurrentTab();
}

function renderToolsProfileSyncCard() {
  const cloudReady = isCloudConfigured();
  const statusBadge = cloudUser
    ? (cloudSyncStatus === 'synced'
        ? `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">Cloud Synced ✓</span>`
        : cloudSyncStatus === 'syncing'
        ? `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">Syncing…</span>`
        : `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">Queued Offline</span>`)
    : `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">Local Vault Active</span>`;

  const subtitle = cloudUser
    ? `${escHtml(cloudUser.email)} · Last sync: ${formatRelativeTime(state.meta?.lastCloudSyncISO)}`
    : (cloudReady
        ? 'Sign in to auto-sync routines, templates &amp; logs across all devices'
        : `Dual-storage mirror + ${vaultSnapshotCount} recovery snapshot${vaultSnapshotCount === 1 ? '' : 's'} · Last backup: ${formatRelativeTime(state.meta?.lastBackupISO)}`);

  return `
    <div class="surface-card rounded-2xl p-4 border-emerald-500/25">
      <div class="flex items-start justify-between gap-2 mb-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <h3 class="text-base font-extrabold flex items-center">${escHtml(state.meta?.profileName || 'Your Profile &amp; Sync')} ${infoBtn('autosync')}</h3>
            ${statusBadge}
          </div>
          <p class="text-[11px] text-muted mt-0.5 truncate">${subtitle}</p>
        </div>
        <button onclick="openProfileSyncModal()" class="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs shrink-0">${cloudUser ? 'Manage' : (cloudReady ? 'Sign In' : 'Open Vault')}</button>
      </div>
      <div class="grid grid-cols-3 gap-2 text-center text-[11px]">
        <div class="surface-elevated rounded-xl p-2"><div class="text-muted text-[10px] font-bold">Routines</div><div class="font-black text-sm">${state.routines.length}</div></div>
        <div class="surface-elevated rounded-xl p-2"><div class="text-muted text-[10px] font-bold">Templates</div><div class="font-black text-sm text-cyan-400">${(state.customTemplates || []).length}</div></div>
        <div class="surface-elevated rounded-xl p-2"><div class="text-muted text-[10px] font-bold">Snapshots</div><div class="font-black text-sm text-emerald-400">${vaultSnapshotCount}</div></div>
      </div>
    </div>
  `;
}

async function openProfileSyncModal() {
  const snaps = await getAllSnapshots();
  const cloudReady = isCloudConfigured();

  const cloudSection = cloudUser ? `
    <div class="surface-elevated rounded-2xl p-4 mb-4 border border-emerald-500/30">
      <div class="flex items-center justify-between gap-2 mb-2">
        <div class="min-w-0">
          <div class="text-[10px] font-extrabold uppercase text-emerald-400">Cloud Profile Connected</div>
          <div class="text-sm font-black truncate">${escHtml(cloudUser.email)}</div>
          <div class="text-[11px] text-muted mt-0.5">Last synced: ${formatRelativeTime(state.meta?.lastCloudSyncISO)}${cloudSyncError ? ` · <span class="text-rose-400">${escHtml(cloudSyncError)}</span>` : ''}</div>
        </div>
        <span class="w-2.5 h-2.5 rounded-full ${cloudSyncStatus === 'synced' ? 'bg-emerald-400' : cloudSyncStatus === 'error' ? 'bg-rose-400' : 'bg-amber-400'} shrink-0"></span>
      </div>
      <div class="grid grid-cols-2 gap-2 mt-3">
        <button type="button" onclick="pullAndReconcileCloudState(false).then(()=>pushCloudState(true)).then(()=>openProfileSyncModal())" class="py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">↻ Sync Now</button>
        <button type="button" onclick="signOutCloudProfile()" class="py-2.5 rounded-xl bg-rose-500/15 text-rose-400 font-bold text-xs">Sign Out</button>
      </div>
    </div>
  ` : (cloudReady ? `
    <div class="surface-elevated rounded-2xl p-4 mb-4">
      <div class="flex items-center justify-between mb-2.5">
        <div>
          <div class="text-xs font-black text-emerald-400">☁ Cloud Auto-Sync Profile</div>
          <p class="text-[11px] text-muted">Keep routines, templates, history &amp; PRs synced across phones.</p>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-1.5 mb-3">
        <button type="button" onclick="authModalMode='signin'; openProfileSyncModal();" class="py-1.5 rounded-lg text-xs font-extrabold ${authModalMode === 'signin' ? 'bg-emerald-500 text-slate-950' : 'bg-black/20 text-muted'}">Sign In</button>
        <button type="button" onclick="authModalMode='signup'; openProfileSyncModal();" class="py-1.5 rounded-lg text-xs font-extrabold ${authModalMode === 'signup' ? 'bg-emerald-500 text-slate-950' : 'bg-black/20 text-muted'}">Create Account</button>
      </div>
      <form onsubmit="handleCloudAuthSubmit(event)" class="space-y-2.5">
        ${authModalMode === 'signup' ? `<input id="auth-name" type="text" value="${escHtml(state.meta?.profileName || '')}" placeholder="Display Name (e.g. Ryan)" class="w-full p-2.5 rounded-xl surface-card text-xs font-bold"/>` : ''}
        <input id="auth-email" type="email" required placeholder="Email address" class="w-full p-2.5 rounded-xl surface-card text-xs font-semibold"/>
        <input id="auth-password" type="password" required minlength="6" placeholder="Password (min 6 characters)" class="w-full p-2.5 rounded-xl surface-card text-xs font-semibold"/>
        <div class="flex gap-2">
          <button id="auth-submit-btn" type="submit" class="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">${authModalMode === 'signup' ? 'Create Cloud Profile' : 'Sign In &amp; Sync'}</button>
          <button type="button" onclick="sendCloudMagicLink()" class="px-3 py-2.5 rounded-xl surface-card text-cyan-400 font-bold text-xs shrink-0">Magic Link</button>
        </div>
      </form>
    </div>
  ` : `
    <div class="surface-elevated rounded-2xl p-4 mb-4">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <div class="text-xs font-black text-emerald-400">🛡 Local Auto-Protection Vault Active</div>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${vaultPersistentGranted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-500/15 text-cyan-300'}">${vaultPersistentGranted ? 'Persistent ✓' : 'Dual-Mirror ✓'}</span>
      </div>
      <p class="text-[11px] text-muted leading-relaxed">Your routines, custom templates, and workouts are automatically mirrored to both <b>LocalStorage</b> and <b>IndexedDB</b> with rolling Recovery Snapshots. Export a backup file or use a Transfer Code anytime to move between devices.</p>
    </div>
  `);

  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 class="text-lg font-black">Profile, Auto-Sync &amp; Vault</h3>
          <p class="text-xs text-muted">Protect your routines, custom templates &amp; workout history</p>
        </div>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>

      <!-- Profile Name -->
      <div class="surface-elevated rounded-2xl p-3.5 mb-4">
        <label for="prof-name-input" class="text-[10px] font-extrabold uppercase text-muted block mb-1.5">Profile Display Name</label>
        <div class="flex gap-2">
          <input id="prof-name-input" type="text" value="${escHtml(state.meta?.profileName || '')}" placeholder="Your name (e.g. Ryan)" class="flex-1 px-3 py-2 rounded-xl surface-card text-xs font-bold"/>
          <button type="button" onclick="saveProfileDisplayName()" class="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">Save</button>
        </div>
      </div>

      ${cloudSection}

      <!-- Quick Backup & Transfer Actions -->
      <div class="grid grid-cols-2 gap-2 mb-4">
        <button type="button" onclick="exportJSON(false)" class="py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 font-extrabold text-xs">💾 Quick JSON Backup</button>
        <button type="button" onclick="exportJSON(true)" class="py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-400 font-extrabold text-xs">📦 Backup + Photos</button>
        <button type="button" onclick="openRoutineTransferModal()" class="py-2.5 rounded-xl surface-elevated font-bold text-xs">🔗 Routine Transfer Code</button>
        <button type="button" onclick="createRecoverySnapshot('Manual Snapshot').then(()=>{showToast('Recovery snapshot saved!'); openProfileSyncModal();})" class="py-2.5 rounded-xl surface-elevated font-bold text-xs text-amber-300">📸 Save Snapshot Now</button>
      </div>

      <!-- Recovery Snapshots (Time Machine) -->
      <div>
        <div class="flex items-center justify-between mb-2">
          <h4 class="text-xs font-extrabold uppercase text-muted">Recovery Snapshots (${snaps.length}/${MAX_SNAPSHOTS})</h4>
          <span class="text-[10px] text-muted">1-tap undo / restore</span>
        </div>
        <div class="space-y-2 max-h-48 overflow-y-auto pr-0.5">
          ${snaps.map(sp => `
            <div class="surface-elevated rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs">
              <div class="min-w-0">
                <div class="font-extrabold truncate">${escHtml(sp.reason)}</div>
                <div class="text-[10px] text-muted">${formatDateShort(sp.dateISO)} (${formatRelativeTime(sp.dateISO)}) · ${escHtml(sp.summary)}</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" onclick="restoreSnapshotById('${escJs(sp.id)}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-[11px]">Restore</button>
                <button type="button" onclick="deleteSnapshotById('${escJs(sp.id)}')" class="px-2 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 font-bold text-[11px]">✕</button>
              </div>
            </div>
          `).join('') || `<div class="surface-elevated rounded-xl p-4 text-center text-xs text-muted">Automatic recovery snapshots appear here as you complete workouts or edit routines.</div>`}
        </div>
      </div>
    </div>
  `);
}

/* Routine & Custom Template Share / Transfer Code (No account required) */
function buildRoutineTransferCode() {
  const customEx = state.exercises.filter(e => !DEFAULT_EXERCISES.some(d => d.id === e.id));
  const pack = {
    v: 1,
    routines: state.routines,
    customTemplates: state.customTemplates || [],
    customExercises: customEx
  };
  const json = JSON.stringify(pack);
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return 'IRONFLOW1:' + b64;
}

function openRoutineTransferModal() {
  const code = buildRoutineTransferCode();
  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 class="text-lg font-black">Routine &amp; Template Transfer Code</h3>
          <p class="text-xs text-muted">Move your routines &amp; custom templates to another device—or share with a friend—without touching workout history.</p>
        </div>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>

      <div class="surface-elevated rounded-2xl p-3.5 mb-4">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-extrabold uppercase text-emerald-400">Your Export Code</span>
          <span class="text-[10px] text-muted">${state.routines.length} routines · ${(state.customTemplates || []).length} templates</span>
        </div>
        <textarea id="rt-export-code" readonly rows="3" class="w-full p-2.5 rounded-xl surface-card text-[11px] font-mono text-muted mb-2 select-all">${escHtml(code)}</textarea>
        <button type="button" onclick="copyRoutineTransferCode()" class="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">📋 Copy Transfer Code</button>
      </div>

      <div class="surface-elevated rounded-2xl p-3.5">
        <label for="rt-import-code" class="text-[11px] font-extrabold uppercase text-cyan-400 block mb-1.5">Import Code (Merges Safely)</label>
        <textarea id="rt-import-code" rows="3" placeholder="Paste an IRONFLOW1:... code here" class="w-full p-2.5 rounded-xl surface-card text-[11px] font-mono mb-2"></textarea>
        <button type="button" onclick="importRoutineTransferCode()" class="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-extrabold text-xs">Import &amp; Merge Routines</button>
      </div>
    </div>
  `);
}

async function copyRoutineTransferCode() {
  const el = document.getElementById('rt-export-code');
  if (!el) return;
  try {
    await navigator.clipboard.writeText(el.value);
    showToast('Transfer code copied!');
  } catch (e) {
    el.select();
    document.execCommand('copy');
    showToast('Transfer code copied!');
  }
}

async function importRoutineTransferCode() {
  const raw = (document.getElementById('rt-import-code')?.value || '').trim();
  if (!raw.startsWith('IRONFLOW1:')) {
    showToast('Paste a valid IRONFLOW1:... code first', 'red');
    return;
  }
  try {
    const json = decodeURIComponent(escape(atob(raw.slice('IRONFLOW1:'.length))));
    const pack = JSON.parse(json);
    if (!Array.isArray(pack.routines)) throw new Error('Invalid code');
    await createRecoverySnapshot('Before Routine Transfer Import');

    let addedEx = 0, addedR = 0, addedT = 0;
    (pack.customExercises || []).forEach(ex => {
      if (ex && ex.id && !state.exercises.some(e => e.id === ex.id)) {
        state.exercises.push(ex); addedEx++;
      }
    });
    (pack.routines || []).forEach(r => {
      if (r && r.id && !state.routines.some(x => x.id === r.id)) {
        state.routines.push(r); addedR++;
      }
    });
    if (!Array.isArray(state.customTemplates)) state.customTemplates = [];
    (pack.customTemplates || []).forEach(t => {
      if (t && t.id && !state.customTemplates.some(x => x.id === t.id)) {
        state.customTemplates.push(t); addedT++;
      }
    });

    saveState({ trackChange: true, immediateCloud: true });
    closeModal();
    renderCurrentTab();
    showToast(`Imported ${addedR} routines, ${addedT} templates${addedEx ? `, ${addedEx} custom exercises` : ''}!`);
  } catch (e) {
    showToast('Could not read transfer code — make sure you copied all of it', 'red');
  }
}

window.addEventListener('online', () => {
  if (cloudUser && pendingCloudSync) {
    pushCloudState(false);
  }
});
window.addEventListener('offline', () => {
  if (cloudUser) {
    cloudSyncStatus = 'offline';
    updateSyncHeaderUI();
  }
});
