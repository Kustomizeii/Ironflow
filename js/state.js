/*************************************************************************
 * 2. INDEXEDDB FOR PROGRESS PHOTOS
 *************************************************************************/
const PHOTO_DB_NAME = 'IronFlowPhotosDB';
const PHOTO_STORE = 'photos';
let photoCache = [];

function openPhotoDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(PHOTO_DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE)) {
        db.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadAllPhotos() {
  try {
    const db = await openPhotoDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const req = tx.objectStore(PHOTO_STORE).getAll();
      req.onsuccess = () => {
        photoCache = (req.result || []).sort((a, b) => new Date(b.dateISO) - new Date(a.dateISO));
        resolve(photoCache);
      };
      req.onerror = () => resolve([]);
    });
  } catch (e) { return []; }
}

async function savePhotoRecord(record) {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE, 'readwrite');
    tx.objectStore(PHOTO_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deletePhotoRecord(id) {
  const db = await openPhotoDB();
  return new Promise((resolve) => {
    const tx = db.transaction(PHOTO_STORE, 'readwrite');
    tx.objectStore(PHOTO_STORE).delete(id);
    tx.oncomplete = () => resolve();
  });
}

async function clearAllPhotos() {
  try {
    const db = await openPhotoDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).clear();
      tx.oncomplete = () => { photoCache = []; resolve(); };
    });
  } catch (e) { photoCache = []; }
}

/*************************************************************************
 * 4. STATE MANAGEMENT
 *************************************************************************/
const STORAGE_KEY = 'ironflow_state_v3';

function getDefaultState() {
  return {
    schemaVersion: 7,
    exercises: JSON.parse(JSON.stringify(DEFAULT_EXERCISES)),
    folders: JSON.parse(JSON.stringify(DEFAULT_FOLDERS)),
    routines: JSON.parse(JSON.stringify(DEFAULT_ROUTINES)),
    customTemplates: [],
    equipmentProfiles: JSON.parse(JSON.stringify(DEFAULT_EQUIPMENT_PROFILES)),
    activeProfileId: 'commercial_gym',
    periodization: { enabled: true, currentWeek: 2, rule: 'double' },
    sorenessOverrides: {},
    history: [],
    activeWorkout: null,
    pinnedNotes: {},
    favoriteExercises: [],
    bodyProfile: { heightCm: '', age: '', sex: 'male', activityLevel: 'moderate', goalWeightKg: '' },
    bodyMetrics: [],
    settings: { unit: 'kg', defaultRest: 90, step: 2.5, sound: true, showRpe: false, keepAwake: true, theme: 'dark' },
    meta: {
      profileName: '',
      updatedAt: 0,
      lastBackupISO: '',
      changesSinceBackup: 0,
      lastCloudSyncISO: '',
      dismissedBackupReminderAt: 0
    },
    dismissedDemoBanner: false
  };
}

let localStateFoundOnBoot = false;
let state = loadState();
let currentTab = 'train';
let trainDayFilter = 'All'; // 'All' | 'Mon'..'Sun'
let templateCategoryFilter = 'All';
let guidesSubTab = 'exercises'; // 'programs' | 'exercises' | 'coaches'
let guidesBrowseMode = 'muscles'; // 'muscles' | 'library'
let guidesLayoutMode = 'grid'; // 'grid' | 'list'
let guidesFilterMuscle = 'All'; // 'All' | 'Favorites' | muscle
let guidesFilterEquipOnly = false;
let guidesSearch = '';
let activeExerciseDetailId = null;
let activeExerciseDetailTab = 'about'; // 'about' | 'history' | 'progress' | 'records' | 'learn'
let detailChartMetric = '1rm';
let detailChartInstance = null;
let historyMonthOffset = 0;
let historySelectedDate = null;
let progressChartExerciseId = 'chest_press_machine';
let progressChartMetric = '1rm';
let bodyChartMetric = 'weight';
let bodyMeasureGroup = 'All';
let openPlateHelperIdx = null;
let chartInstances = {};

// Timers (timestamp-driven so lock screen / background tabs never drift) & Wake Lock
let workoutElapsedInterval = null;
let restTimerInterval = null;
let restEndTime = 0;
let restSecondsLeft = 0;
let restSecondsTotal = 90;
let restPaused = false;
let uniInterval = null;
let uniState = { title: 'Unilateral / Hold', side: 'L', secLeft: 30, total: 30, endTime: 0, running: false };
let wakeLockSentinel = null;

function normalizeState(p) {
  const def = getDefaultState();
  if (!p || typeof p !== 'object') return def;
  const customExercises = (Array.isArray(p.exercises) ? p.exercises : []).filter(e => e && e.id && !DEFAULT_EXERCISES.some(d => d.id === e.id));
  return {
    ...def,
    ...p,
    schemaVersion: 7,
    routines: Array.isArray(p.routines) ? p.routines : def.routines,
    customTemplates: Array.isArray(p.customTemplates) ? p.customTemplates : [],
    history: Array.isArray(p.history) ? p.history : [],
    bodyProfile: { ...def.bodyProfile, ...(p.bodyProfile || {}) },
    bodyMetrics: Array.isArray(p.bodyMetrics) ? p.bodyMetrics : [],
    pinnedNotes: (p.pinnedNotes && typeof p.pinnedNotes === 'object') ? p.pinnedNotes : {},
    favoriteExercises: Array.isArray(p.favoriteExercises) ? p.favoriteExercises : [],
    sorenessOverrides: (p.sorenessOverrides && typeof p.sorenessOverrides === 'object') ? p.sorenessOverrides : {},
    exercises: [...JSON.parse(JSON.stringify(DEFAULT_EXERCISES)), ...customExercises],
    periodization: { ...def.periodization, ...(p.periodization || {}) },
    settings: { ...def.settings, ...(p.settings || {}) },
    meta: { ...def.meta, ...(p.meta || {}) }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) { localStateFoundOnBoot = false; return getDefaultState(); }
    const p = JSON.parse(raw);
    localStateFoundOnBoot = true;
    return normalizeState(p);
  } catch (e) { localStateFoundOnBoot = false; return getDefaultState(); }
}

function saveState(opts = {}) {
  if (!state.meta) state.meta = getDefaultState().meta;
  if (!opts.preserveTimestamp) state.meta.updatedAt = Date.now();
  if (opts.trackChange) state.meta.changesSinceBackup = (state.meta.changesSinceBackup || 0) + 1;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  if (typeof saveVaultMirror === 'function') saveVaultMirror(state);
  if (!opts.skipCloud && typeof scheduleCloudSync === 'function') scheduleCloudSync(!!opts.immediateCloud);
  if (typeof updateSyncHeaderUI === 'function') updateSyncHeaderUI();
}

function getExerciseById(id) {
  return state.exercises.find(e => e.id === id) || {
    id, name: 'Exercise', primaryMuscles: [], secondaryMuscles: [], equipment: 'Machine',
    youtubeId: '', duration: '', videoTitle: '', guideUrl: '', cues: [], mistakes: [], defaultRest: 90
  };
}

function getActiveProfile() {
  return state.equipmentProfiles.find(p => p.id === state.activeProfileId) || state.equipmentProfiles[0];
}

/*************************************************************************
 * 5. EQUIPMENT ROUNDING, PERIODIZATION & RECOVERY ALGORITHMS
 *************************************************************************/
function roundToProfile(kgVal, equipmentType) {
  if (!kgVal || kgVal <= 0) return 0;
  const prof = getActiveProfile();
  if (equipmentType === 'Dumbbell') {
    const step = prof.dumbbellStep || 2;
    return Math.max(step, Math.round(kgVal / step) * step);
  }
  if (equipmentType === 'Barbell/Dumbbell' && prof.plates && prof.plates.length) {
    const minPlate = Math.min(...prof.plates);
    const step = minPlate * 2;
    const bar = prof.barWeight || 20;
    if (kgVal <= bar) return bar;
    return +(bar + Math.round((kgVal - bar) / step) * step).toFixed(2);
  }
  const pinStep = prof.machinePinStep || 2.5;
  return Math.max(pinStep, +(Math.round(kgVal / pinStep) * pinStep).toFixed(2));
}

function getBlockInfo(weekNum) {
  const blocks = {
    1: { name: 'Ramp-Up', mult: 0.95, rpe: 'RPE 7', color: 'text-cyan-400', bg: 'bg-cyan-500/15 border-cyan-500/30', desc: '95% load · Groove technique' },
    2: { name: 'Build', mult: 1.0, rpe: 'RPE 8', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30', desc: '100% working load · Standard progression' },
    3: { name: 'Intense / Peak', mult: 1.025, rpe: 'RPE 9', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30', desc: '102.5% load or +1 rep push' },
    4: { name: 'Deload', mult: 0.70, rpe: 'RPE 6', color: 'text-violet-400', bg: 'bg-violet-500/15 border-violet-500/30', desc: '70% weight · -1 set · Recovery week' }
  };
  return blocks[weekNum] || blocks[2];
}

function computeMuscleRecovery() {
  const now = Date.now();
  const autoScores = {};
  ALL_MUSCLES.forEach(m => { autoScores[m] = 100; });

  state.history.forEach(sess => {
    const hoursAgo = (now - new Date(sess.dateISO).getTime()) / 3600000;
    if (hoursAgo < 0 || hoursAgo > 168) return;
    const decay = Math.max(0, 1 - hoursAgo / 144);
    sess.exercises.forEach(exLog => {
      const ex = getExerciseById(exLog.exerciseId);
      const workingSets = exLog.sets.filter(s => s.done && s.type !== 'W').length;
      if (!workingSets) return;
      const fatigue = workingSets * 9 * decay;
      ex.primaryMuscles.forEach(m => { if (autoScores[m] !== undefined) autoScores[m] -= fatigue; });
      ex.secondaryMuscles.forEach(m => { if (autoScores[m] !== undefined) autoScores[m] -= fatigue * 0.45; });
    });
  });

  const finalScores = {};
  let sum = 0;
  ALL_MUSCLES.forEach(m => {
    const auto = Math.max(10, Math.min(100, Math.round(autoScores[m])));
    const ov = state.sorenessOverrides[m];
    let val = auto;
    if (ov) {
      if (ov.mode === 'delta') val = Math.max(0, Math.min(100, auto + ov.val));
      else if (ov.mode === 'exact') val = Math.max(0, Math.min(100, ov.val));
    }
    finalScores[m] = { score: val, auto, overridden: !!ov };
    sum += val;
  });

  return { overall: Math.round(sum / ALL_MUSCLES.length), muscles: finalScores };
}

function getRecoveryColor(score) {
  if (score >= 85) return { hex: '#10B981', text: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30', label: 'Fresh' };
  if (score >= 50) return { hex: '#F59E0B', text: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30', label: 'Recovering' };
  return { hex: '#F43F5E', text: 'text-rose-400', bg: 'bg-rose-500/15 border-rose-500/30', label: 'Fatigued' };
}

function isBodyweightOrTimed(ex) {
  return !!(ex && (ex.isTimed || ex.equipment === 'Bodyweight' || ex.equipment === 'Cardio/Bodyweight'));
}

function getSmartProgression(exerciseId, minReps, maxReps) {
  const ex = getExerciseById(exerciseId);
  const logs = [];
  for (let i = state.history.length - 1; i >= 0; i--) {
    const found = state.history[i].exercises.find(e => e.exerciseId === exerciseId);
    if (found && found.sets.some(s => s.done && s.type !== 'W')) {
      logs.push(found);
      if (logs.length >= 2) break;
    }
  }
  if (!logs.length) return null;

  const lastWorking = logs[0].sets.filter(s => s.done && s.type !== 'W');
  const lastW = Number(lastWorking[0]?.weight) || 0;
  const rule = state.periodization.rule || 'double';

  // Bodyweight & Timed progression when logged without added external weight
  if (!lastW) {
    if (!isBodyweightOrTimed(ex)) return null;
    const repVals = lastWorking.map(s => Number(s.reps) || 0).filter(r => r > 0);
    if (!repVals.length) return null;
    const minLogged = Math.min(...repVals);
    const avgLogged = Math.round(repVals.reduce((a, b) => a + b, 0) / repVals.length);

    if (state.periodization.enabled && state.periodization.currentWeek === 4) {
      const deloadReps = Math.max(5, Math.round(avgLogged * 0.8));
      const unitTxt = ex.isTimed ? 'sec' : 'reps';
      return {
        badge: `Deload Week (${deloadReps} ${unitTxt})`,
        suggestedKg: 0, suggestedReps: deloadReps,
        color: 'bg-violet-500/15 border-violet-500/35 text-violet-300',
        reason: `Week 4 Deload active: scale ${unitTxt} to ~80% for recovery.`
      };
    }

    const threshold = rule === 'linear' ? minReps : maxReps;
    if (minLogged >= threshold) {
      if (ex.isTimed) {
        const nextSec = minLogged + 5;
        return {
          badge: `+5s Hold / Interval (${nextSec}s)`,
          suggestedKg: 0, suggestedReps: nextSec,
          color: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
          reason: `Completed all sets at ≥${threshold}s last session! Push to ${nextSec}s.`
        };
      }
      const bump = ex.id === 'pull_up' ? 1 : 2;
      const nextReps = minLogged + bump;
      return {
        badge: `+${bump} Reps Progression (${nextReps} reps)`,
        suggestedKg: 0, suggestedReps: nextReps,
        color: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
        reason: `Completed all sets at ≥${threshold} reps last session! Aim for ${nextReps} reps.`
      };
    }
    return null;
  }

  if (state.periodization.enabled && state.periodization.currentWeek === 4) {
    const deloadW = roundToProfile(lastW * 0.70, ex.equipment);
    return {
      badge: `Deload Week 70% (${displayWeight(deloadW)} ${unitLabel()})`,
      suggestedKg: deloadW, suggestedReps: minReps,
      color: 'bg-violet-500/15 border-violet-500/35 text-violet-300',
      reason: 'Week 4 Deload active: working weight scaled to 70% to clear fatigue.'
    };
  }

  const prof = getActiveProfile();
  const inc = ex.equipment === 'Dumbbell' ? (prof.dumbbellStep || 2) : (prof.machinePinStep || 2.5);

  if (rule === 'linear') {
    if (lastWorking.every(s => Number(s.reps) >= minReps)) {
      const nextW = roundToProfile(lastW + inc, ex.equipment);
      return {
        badge: `+${displayWeight(nextW - lastW)} ${unitLabel()} Linear Prog`,
        suggestedKg: nextW, suggestedReps: minReps,
        color: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
        reason: `Hit all working sets at ≥${minReps} reps last session.`
      };
    }
  } else {
    if (lastWorking.every(s => Number(s.reps) >= maxReps)) {
      const nextW = roundToProfile(lastW + inc, ex.equipment);
      return {
        badge: `+${displayWeight(nextW - lastW)} ${unitLabel()} Double Prog`,
        suggestedKg: nextW, suggestedReps: minReps,
        color: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
        reason: `Hit all working sets at ${maxReps} reps! Ready to increase weight.`
      };
    }
  }
  return null;
}

function computeStrengthScores() {
  const latestBW = getLatestMetricValue('weight') || 80;
  const bw = Math.max(45, Number(latestBW) || 80);
  const baselines = {
    Chest: 0.95, Back: 0.95, Shoulders: 0.65, Biceps: 0.35, Triceps: 0.45,
    Quads: 1.5, Hamstrings: 0.85, Glutes: 1.3, Calves: 1.0, Core: 0.5
  };

  const muscleScores = {};
  let activeCount = 0, totalScore = 0;

  ALL_MUSCLES.forEach(m => {
    let bestRatio = 0;
    state.exercises.filter(e => e.primaryMuscles.includes(m)).forEach(ex => {
      const pr = getExercisePRs(ex.id);
      if (pr.best1RM > 0) {
        const ratio = pr.best1RM / (bw * (baselines[m] || 0.8));
        if (ratio > bestRatio) bestRatio = ratio;
      }
    });
    const score = bestRatio > 0 ? Math.min(115, Math.round(bestRatio * 55)) : 0;
    muscleScores[m] = score;
    if (score > 0) { totalScore += score; activeCount++; }
  });

  const overall = activeCount > 0 ? Math.round(totalScore / activeCount) : 0;
  const tier = overall >= 85 ? 'Elite' : overall >= 68 ? 'Advanced' : overall >= 48 ? 'Intermediate' : overall >= 28 ? 'Beginner' : overall > 0 ? 'Novice' : 'Unranked';
  return { overall, tier, muscleScores, bw };
}

/*************************************************************************
 * 6. UTILITIES & (i) INFO POPOVER SYSTEM
 *************************************************************************/
function infoBtn(key) {
  return `<button type="button" onclick="event.stopPropagation(); openInfoModal('${key}');" aria-label="More info" title="What is this?" class="w-4 h-4 rounded-full bg-white/10 hover:bg-emerald-500/25 text-muted hover:text-emerald-400 text-[10px] font-black inline-flex items-center justify-center align-middle ml-1 transition shrink-0">i</button>`;
}

function openInfoModal(key) {
  const item = HELP_TOPICS[key];
  if (!item) return;
  openModal(`
    <div class="p-6">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-sm shrink-0">i</div>
          <h3 class="text-base font-extrabold leading-snug">${item.title}</h3>
        </div>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>
      <p class="text-sm text-muted leading-relaxed mb-4">${item.desc}</p>
      <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 leading-relaxed mb-5">
        <span class="font-extrabold uppercase tracking-wider text-[10px] block mb-0.5 text-emerald-400">How to use it</span>
        ${item.tip}
      </div>
      <button onclick="closeModal()" class="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Got it</button>
    </div>
  `);
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escJs(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '&quot;')
    .replace(/[\r\n]+/g, ' ');
}

function toLocalDateStr(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getStartOfCurrentWeek() {
  const now = new Date();
  const dayOffset = (now.getDay() + 6) % 7; // Mon = 0, Sun = 6
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOffset, 0, 0, 0, 0);
}

async function requestWakeLock() {
  if (!state.settings.keepAwake || !('wakeLock' in navigator)) return;
  try {
    if (wakeLockSentinel && !wakeLockSentinel.released) return;
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
  } catch (e) {}
}

async function releaseWakeLock() {
  if (wakeLockSentinel) {
    try { await wakeLockSentinel.release(); } catch (e) {}
    wakeLockSentinel = null;
  }
}

function displayWeight(kgVal) {
  if (kgVal === '' || kgVal === null || kgVal === undefined || isNaN(kgVal)) return '';
  const num = parseFloat(kgVal);
  return state.settings.unit === 'lbs' ? +(num * 2.20462).toFixed(1) : +num.toFixed(1);
}
function toKg(inputVal) {
  const num = parseFloat(inputVal);
  if (isNaN(num)) return 0;
  return state.settings.unit === 'lbs' ? +(num / 2.20462).toFixed(2) : num;
}
function unitLabel() { return state.settings.unit === 'lbs' ? 'lbs' : 'kg'; }
function lenUnitLabel() { return state.settings.unit === 'lbs' ? 'in' : 'cm'; }
function displayLen(cmVal) {
  if (cmVal === '' || cmVal === null || cmVal === undefined || isNaN(cmVal)) return '';
  const num = parseFloat(cmVal);
  return state.settings.unit === 'lbs' ? +(num / 2.54).toFixed(1) : +num.toFixed(1);
}
function toCm(inputVal) {
  const num = parseFloat(inputVal);
  if (isNaN(num)) return '';
  return state.settings.unit === 'lbs' ? +(num * 2.54).toFixed(1) : +num.toFixed(1);
}
function formatHeightDisplay(cmVal) {
  const cm = parseFloat(cmVal);
  if (!cm || isNaN(cm)) return 'Not set';
  if (state.settings.unit === 'lbs') {
    const totalIn = Math.round(cm / 2.54);
    return `${Math.floor(totalIn / 12)}'${totalIn % 12}" (${Math.round(cm)} cm)`;
  }
  return `${Math.round(cm)} cm`;
}

const BODY_METRIC_DEFS = [
  { key: 'weight', label: 'Weight', group: 'Core', type: 'weight' },
  { key: 'bodyFat', label: 'Body Fat', group: 'Core', type: 'pct' },
  { key: 'waist', label: 'Waist', group: 'Core', type: 'len' },
  { key: 'hips', label: 'Hips', group: 'Core', type: 'len' },
  { key: 'neck', label: 'Neck', group: 'Upper', type: 'len' },
  { key: 'shoulders', label: 'Shoulders', group: 'Upper', type: 'len' },
  { key: 'chest', label: 'Chest', group: 'Upper', type: 'len' },
  { key: 'leftArm', label: 'L Arm', group: 'Upper', type: 'len' },
  { key: 'rightArm', label: 'R Arm', group: 'Upper', type: 'len' },
  { key: 'leftForearm', label: 'L Forearm', group: 'Upper', type: 'len' },
  { key: 'rightForearm', label: 'R Forearm', group: 'Upper', type: 'len' },
  { key: 'leftThigh', label: 'L Thigh', group: 'Lower', type: 'len', legacyKey: 'thighs' },
  { key: 'rightThigh', label: 'R Thigh', group: 'Lower', type: 'len', legacyKey: 'thighs' },
  { key: 'leftCalf', label: 'L Calf', group: 'Lower', type: 'len' },
  { key: 'rightCalf', label: 'R Calf', group: 'Lower', type: 'len' }
];

function getMetricRawFromEntry(entry, key) {
  if (!entry) return '';
  if (entry[key] !== '' && entry[key] !== null && entry[key] !== undefined && !isNaN(Number(entry[key]))) {
    return Number(entry[key]);
  }
  const def = BODY_METRIC_DEFS.find(d => d.key === key);
  if (def && def.legacyKey && entry[def.legacyKey] !== '' && entry[def.legacyKey] !== null && entry[def.legacyKey] !== undefined && !isNaN(Number(entry[def.legacyKey]))) {
    return Number(entry[def.legacyKey]);
  }
  return '';
}

function getLatestMetricValue(key) {
  for (let i = state.bodyMetrics.length - 1; i >= 0; i--) {
    const v = getMetricRawFromEntry(state.bodyMetrics[i], key);
    if (v !== '' && v > 0) return v;
  }
  return null;
}

function getMetricDelta(key) {
  const vals = [];
  for (let i = state.bodyMetrics.length - 1; i >= 0; i--) {
    const v = getMetricRawFromEntry(state.bodyMetrics[i], key);
    if (v !== '' && v > 0) {
      vals.push(v);
      if (vals.length === 2) break;
    }
  }
  if (vals.length < 2) return null;
  return +(vals[0] - vals[1]).toFixed(2);
}

function getFirstMetricValue(key) {
  for (let i = 0; i < state.bodyMetrics.length; i++) {
    const v = getMetricRawFromEntry(state.bodyMetrics[i], key);
    if (v !== '' && v > 0) return v;
  }
  return null;
}

function computeSmartBodyAnalytics() {
  const bp = state.bodyProfile || {};
  const weightKg = getLatestMetricValue('weight');
  const firstWeightKg = getFirstMetricValue('weight');
  const heightCm = Number(bp.heightCm) > 0 ? Number(bp.heightCm) : null;
  const age = Number(bp.age) > 0 ? Number(bp.age) : null;
  const sex = bp.sex === 'female' ? 'female' : 'male';
  const activity = bp.activityLevel || 'moderate';
  const goalWeightKg = Number(bp.goalWeightKg) > 0 ? Number(bp.goalWeightKg) : null;

  const loggedBf = getLatestMetricValue('bodyFat');
  const neckCm = getLatestMetricValue('neck');
  const waistCm = getLatestMetricValue('waist');
  const hipsCm = getLatestMetricValue('hips');

  // BMI & healthy weight range
  let bmi = null, bmiCat = null, bmiColor = 'text-muted', healthyRange = null;
  if (weightKg && heightCm) {
    const hm = heightCm / 100;
    bmi = +(weightKg / (hm * hm)).toFixed(1);
    if (bmi < 18.5) { bmiCat = 'Underweight'; bmiColor = 'text-cyan-400'; }
    else if (bmi < 25) { bmiCat = 'Normal'; bmiColor = 'text-emerald-400'; }
    else if (bmi < 30) { bmiCat = 'Overweight'; bmiColor = 'text-amber-400'; }
    else { bmiCat = 'Obese'; bmiColor = 'text-rose-400'; }
    healthyRange = { minKg: +(18.5 * hm * hm).toFixed(1), maxKg: +(24.9 * hm * hm).toFixed(1) };
  }

  // US Navy Body Fat % estimate when BF% not directly logged
  let estNavyBf = null;
  if (heightCm && neckCm && waistCm) {
    if (sex === 'male' && waistCm > neckCm) {
      const val = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
      if (isFinite(val) && val >= 3 && val <= 65) estNavyBf = +val.toFixed(1);
    } else if (sex === 'female' && hipsCm && (waistCm + hipsCm) > neckCm) {
      const val = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipsCm - neckCm) + 0.22100 * Math.log10(heightCm)) - 450;
      if (isFinite(val) && val >= 6 && val <= 68) estNavyBf = +val.toFixed(1);
    }
  }

  const effectiveBf = loggedBf || estNavyBf;
  const bfSource = loggedBf ? 'Logged' : (estNavyBf ? 'US Navy Est.' : null);

  // Lean Body Mass, Fat Mass & Normalized FFMI
  let lbmKg = null, fatMassKg = null, ffmi = null, ffmiTier = null;
  if (weightKg && effectiveBf) {
    lbmKg = +(weightKg * (1 - effectiveBf / 100)).toFixed(1);
    fatMassKg = +(weightKg - lbmKg).toFixed(1);
    if (heightCm) {
      const hm = heightCm / 100;
      ffmi = +((lbmKg / (hm * hm)) + 6.1 * (1.8 - hm)).toFixed(1);
      if (sex === 'male') {
        ffmiTier = ffmi >= 24 ? 'Elite' : ffmi >= 22 ? 'Very Muscular' : ffmi >= 20 ? 'Muscular' : ffmi >= 18 ? 'Average' : 'Building';
      } else {
        ffmiTier = ffmi >= 20 ? 'Elite' : ffmi >= 18 ? 'Very Muscular' : ffmi >= 16.5 ? 'Muscular' : ffmi >= 15 ? 'Average' : 'Building';
      }
    }
  }

  // RMR (Katch-McArdle if LBM known, else Mifflin-St Jeor)
  let rmr = null, rmrFormula = null;
  if (lbmKg) {
    rmr = Math.round(370 + 21.6 * lbmKg);
    rmrFormula = 'Katch-McArdle';
  } else if (weightKg && heightCm && age) {
    rmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161));
    rmrFormula = 'Mifflin-St Jeor';
  }

  // TDEE & Calorie targets
  const actMults = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
  const tdee = rmr ? Math.round(rmr * (actMults[activity] || 1.55)) : null;
  const cutKcal = tdee ? Math.max(rmr ? Math.round(rmr * 0.9) : 1200, tdee - 500) : null;
  const bulkKcal = tdee ? tdee + 250 : null;

  // Daily Protein Target (g/day)
  let proteinMin = null, proteinMax = null;
  if (lbmKg) {
    proteinMin = Math.round(lbmKg * 1.8);
    proteinMax = Math.round(lbmKg * 2.2);
  } else if (weightKg) {
    // Use goal weight or height-based reference weight if BMI > 30 so target stays practical
    const refKg = goalWeightKg || (bmi && bmi > 30 && heightCm ? (25 * Math.pow(heightCm / 100, 2)) : weightKg);
    proteinMin = Math.round(refKg * 1.6);
    proteinMax = Math.round(refKg * 2.0);
  }

  // Waist-to-Height Ratio (WHtR)
  let whtr = null, whtrCat = null, whtrColor = 'text-muted';
  if (waistCm && heightCm) {
    whtr = +(waistCm / heightCm).toFixed(2);
    if (whtr < 0.43) { whtrCat = 'Lean'; whtrColor = 'text-cyan-400'; }
    else if (whtr < 0.50) { whtrCat = 'Healthy'; whtrColor = 'text-emerald-400'; }
    else if (whtr < 0.60) { whtrCat = 'Elevated'; whtrColor = 'text-amber-400'; }
    else { whtrCat = 'High Risk'; whtrColor = 'text-rose-400'; }
  }

  // Left / Right Muscle Symmetry
  const pairs = [
    ['Arms', 'leftArm', 'rightArm'],
    ['Forearms', 'leftForearm', 'rightForearm'],
    ['Thighs', 'leftThigh', 'rightThigh'],
    ['Calves', 'leftCalf', 'rightCalf']
  ];
  const symmetry = [];
  pairs.forEach(([label, lk, rk]) => {
    const l = getLatestMetricValue(lk), r = getLatestMetricValue(rk);
    if (l && r) {
      const diffCm = +(r - l).toFixed(1);
      const absCm = Math.abs(diffCm);
      symmetry.push({
        label,
        leftCm: l,
        rightCm: r,
        diffCm,
        balanced: absCm <= 0.8,
        dominant: absCm <= 0.2 ? 'Even' : (diffCm > 0 ? 'Right +' : 'Left +')
      });
    }
  });

  // Goal Weight progress
  let goalProgress = null;
  if (weightKg && goalWeightKg) {
    const remainingKg = +(goalWeightKg - weightKg).toFixed(1);
    let pct = 0;
    if (firstWeightKg && firstWeightKg !== goalWeightKg) {
      pct = Math.max(0, Math.min(100, Math.round(((firstWeightKg - weightKg) / (firstWeightKg - goalWeightKg)) * 100)));
    }
    goalProgress = { goalWeightKg, remainingKg, pct, totalChangeKg: firstWeightKg ? +(weightKg - firstWeightKg).toFixed(1) : 0 };
  }

  return {
    weightKg, heightCm, age, sex, activity, goalWeightKg,
    bmi, bmiCat, bmiColor, healthyRange,
    effectiveBf, bfSource, lbmKg, fatMassKg, ffmi, ffmiTier,
    rmr, rmrFormula, tdee, cutKcal, bulkKcal,
    proteinMin, proteinMax,
    whtr, whtrCat, whtrColor,
    symmetry, goalProgress
  };
}
function calcEpley1RM(w, r) { return (!w || !r) ? 0 : (r === 1 ? w : +(w * (1 + r / 30)).toFixed(1)); }
function formatMMSS(sec) { return `${Math.floor(sec / 60).toString().padStart(2, '0')}:${Math.floor(sec % 60).toString().padStart(2, '0')}`; }
function formatDateShort(iso) { return new Date(iso).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }); }

function playBeep(freq = 880) {
  if (!state.settings.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.setValueAtTime(freq * 1.33, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (e) {}
  if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
}

function showToast(msg, type = 'emerald') {
  const c = document.getElementById('toast-container');
  const el = document.createElement('div');
  const cls = type === 'red' ? 'bg-rose-600 text-white border-rose-400/40'
    : type === 'cyan' ? 'bg-cyan-600 text-white border-cyan-400/40'
    : 'bg-emerald-500 text-slate-950 border-emerald-300/40';
  el.className = `px-4 py-2.5 rounded-2xl border font-bold text-xs shadow-xl text-center animate-fade-in ${cls}`;
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.25s'; setTimeout(() => el.remove(), 250); }, 2500);
}

function openModal(html) {
  document.getElementById('modal-box').innerHTML = html;
  document.getElementById('modal-root').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  // Immediately clear any active YouTube iframe so audio stops
  const ytSlot = document.getElementById('yt-player-slot');
  if (ytSlot) ytSlot.innerHTML = '';
  document.getElementById('modal-box').innerHTML = '';
  document.getElementById('modal-root').classList.add('hidden');
  document.body.style.overflow = '';
  clearInterval(uniInterval);
  uniState.running = false;
  if (typeof clearFeedbackPhoto === 'function') clearFeedbackPhoto(true);
  if (detailChartInstance) { try { detailChartInstance.destroy(); } catch (e) {} detailChartInstance = null; }
}
document.getElementById('modal-root').addEventListener('click', (e) => { if (e.target.id === 'modal-root') closeModal(); });

function openConfirmModal(title, message, confirmLabel, onConfirm, isDanger = false) {
  window._pendingConfirm = onConfirm;
  openModal(`
    <div class="p-6">
      <h3 class="text-lg font-extrabold mb-2">${title}</h3>
      <p class="text-sm text-muted mb-6">${message}</p>
      <div class="flex gap-3">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl surface-elevated font-bold text-sm">Cancel</button>
        <button onclick="const fn=window._pendingConfirm; closeModal(); if(fn) fn();" class="flex-1 py-3 rounded-xl font-extrabold text-sm ${isDanger ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-slate-950'}">${confirmLabel}</button>
      </div>
    </div>
  `);
}

function applyTheme() {
  const html = document.documentElement;
  const sun = document.getElementById('theme-icon-sun');
  const moon = document.getElementById('theme-icon-moon');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (state.settings.theme === 'light') {
    html.classList.remove('dark'); html.classList.add('light');
    if (sun) sun.classList.remove('hidden'); if (moon) moon.classList.add('hidden');
    if (metaTheme) metaTheme.setAttribute('content', '#F1F5F9');
  } else {
    html.classList.add('dark'); html.classList.remove('light');
    if (sun) sun.classList.add('hidden'); if (moon) moon.classList.remove('hidden');
    if (metaTheme) metaTheme.setAttribute('content', '#0B0F17');
  }
}
function toggleThemeQuick() {
  state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
  saveState(); applyTheme(); renderCurrentTab();
}

function getLastExerciseLog(exerciseId) {
  for (let i = state.history.length - 1; i >= 0; i--) {
    const found = state.history[i].exercises.find(e => e.exerciseId === exerciseId);
    if (found && found.sets.some(s => s.done)) return found;
  }
  return null;
}

function getExercisePRs(exerciseId) {
  let bestWeight = 0, best1RM = 0, bestSetVol = 0, bestReps = 0;
  state.history.forEach(sess => {
    const ex = sess.exercises.find(e => e.exerciseId === exerciseId);
    if (!ex) return;
    ex.sets.forEach(s => {
      if (!s.done || s.type === 'W') return;
      const w = Number(s.weight) || 0, r = Number(s.reps) || 0;
      if (w > bestWeight) bestWeight = w;
      if (r > bestReps) bestReps = r;
      const e1 = calcEpley1RM(w, r);
      if (e1 > best1RM) best1RM = e1;
      if (w * r > bestSetVol) bestSetVol = w * r;
    });
  });
  return { bestWeight, best1RM, bestSetVol, bestReps };
}
