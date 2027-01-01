/*************************************************************************
 * 14. TAB 5: TOOLS, EQUIPMENT PROFILES, SETTINGS & RESET CONTROLS
 *************************************************************************/
let plateTarget = 80, plateBar = 20, rmWeight = 60, rmReps = 10;

function calcPlatesPerSide(target, bar, customPlates = null) {
  const avail = customPlates && customPlates.length ? customPlates : (state.settings.unit === 'lbs' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25]);
  let rem = Math.max(0, (target - bar) / 2);
  const plates = [];
  avail.forEach(p => { while (rem >= p - 0.001) { plates.push(p); rem -= p; } });
  return plates;
}

function updatePlateCalcUI() {
  const el = document.getElementById('plate-calc-output');
  if (!el) return;
  const plates = calcPlatesPerSide(plateTarget, plateBar);
  el.textContent = plates.length ? `${plates.join(' + ')} ${unitLabel()}` : 'Empty Bar';
}

function update1RMCalcUI() {
  const el = document.getElementById('rm-calc-output');
  if (!el) return;
  el.textContent = `${calcEpley1RM(rmWeight, rmReps)} ${unitLabel()}`;
}

function setWeightUnit(newUnit) {
  if (state.settings.unit === newUnit) return;
  const barMapToLbs = { 20: 45, 15: 35, 10: 25, 0: 0 };
  const barMapToKg = { 45: 20, 35: 15, 25: 10, 0: 0 };
  if (newUnit === 'lbs') {
    plateTarget = Math.round((plateTarget * 2.20462) / 5) * 5;
    plateBar = barMapToLbs[plateBar] ?? 45;
    rmWeight = Math.round((rmWeight * 2.20462) / 5) * 5;
  } else {
    plateTarget = Math.round((plateTarget / 2.20462) / 2.5) * 2.5;
    plateBar = barMapToKg[plateBar] ?? 20;
    rmWeight = Math.round((rmWeight / 2.20462) / 2.5) * 2.5;
  }
  state.settings.unit = newUnit;
  saveState();
  renderCurrentTab();
}

function toggleKeepAwake() {
  state.settings.keepAwake = !state.settings.keepAwake;
  saveState();
  if (state.settings.keepAwake && state.activeWorkout) requestWakeLock();
  else releaseWakeLock();
  renderCurrentTab();
}

function renderToolsTab(container) {
  const barPresets = state.settings.unit === 'lbs' ? [45, 35, 25, 0] : [20, 15, 10, 0];
  if (!barPresets.includes(plateBar)) plateBar = barPresets[0];
  const plates = calcPlatesPerSide(plateTarget, plateBar);
  const est1RM = calcEpley1RM(rmWeight, rmReps);

  container.innerHTML = `
    <div class="animate-fade-in space-y-4">
      <!-- Profile, Auto-Sync & Data Vault -->
      ${renderToolsProfileSyncCard()}

      <!-- Equipment Profiles -->
      <div class="surface-card rounded-2xl p-4">
        <h3 class="text-base font-extrabold mb-3">Equipment Profiles</h3>
        <div class="space-y-2">
          ${state.equipmentProfiles.map(p => `
            <div onclick="state.activeProfileId='${escJs(p.id)}'; saveState(); renderCurrentTab(); showToast('Active: ${escJs(p.name)}');" class="p-3 rounded-xl border cursor-pointer flex items-center justify-between ${p.id === state.activeProfileId ? 'bg-emerald-500/15 border-emerald-500/40' : 'surface-elevated border-transparent'}">
              <div>
                <div class="text-xs font-extrabold">${escHtml(p.name)}</div>
                <div class="text-[10px] text-muted">Pin ${p.machinePinStep}${unitLabel()} · DB ${p.dumbbellStep}${unitLabel()}</div>
              </div>
              ${p.id === state.activeProfileId ? `<span class="text-xs font-black text-emerald-400">Active ✓</span>` : ''}
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Plate Calculator -->
      <div class="surface-card rounded-2xl p-4">
        <h3 class="text-base font-extrabold mb-3 flex items-center">Barbell Plate Calculator ${infoBtn('plates')}</h3>
        <div class="grid grid-cols-2 gap-2.5 mb-3">
          <input type="number" step="2.5" value="${plateTarget}" oninput="plateTarget=parseFloat(this.value)||0; updatePlateCalcUI();" class="p-2.5 rounded-xl surface-elevated text-sm font-black"/>
          <select onchange="plateBar=parseFloat(this.value); updatePlateCalcUI();" class="p-2.5 rounded-xl surface-elevated text-sm font-bold">
            ${barPresets.map(b => `<option value="${b}" ${plateBar === b ? 'selected' : ''}>Bar: ${b} ${unitLabel()}</option>`).join('')}
          </select>
        </div>
        <p class="text-xs text-center text-muted">Per side: <b id="plate-calc-output" class="text-emerald-400">${plates.length ? plates.join(' + ') + ' ' + unitLabel() : 'Empty Bar'}</b></p>
      </div>

      <!-- 1RM Calculator -->
      <div class="surface-card rounded-2xl p-4">
        <h3 class="text-base font-extrabold mb-3 flex items-center">1RM &amp; Warm-Up Calculator ${infoBtn('1rm')}</h3>
        <div class="grid grid-cols-2 gap-2.5 mb-3">
          <input type="number" value="${rmWeight}" oninput="rmWeight=parseFloat(this.value)||0; update1RMCalcUI();" class="p-2.5 rounded-xl surface-elevated text-sm font-black"/>
          <input type="number" value="${rmReps}" oninput="rmReps=parseInt(this.value)||1; update1RMCalcUI();" class="p-2.5 rounded-xl surface-elevated text-sm font-black"/>
        </div>
        <div class="text-center text-sm font-bold">Est. 1RM: <span id="rm-calc-output" class="text-xl font-black text-emerald-400">${est1RM} ${unitLabel()}</span></div>
      </div>

      <!-- Settings -->
      <div class="surface-card rounded-2xl p-4 space-y-3 text-xs">
        <h3 class="text-base font-extrabold flex items-center">Settings ${infoBtn('pwa')}</h3>
        <div class="flex justify-between items-center"><span class="font-bold flex items-center">Unit ${infoBtn('units')}</span><div class="flex gap-1"><button onclick="setWeightUnit('kg')" class="px-3 py-1 rounded-lg font-bold ${state.settings.unit === 'kg' ? 'bg-emerald-500 text-slate-950' : 'surface-elevated'}">kg</button><button onclick="setWeightUnit('lbs')" class="px-3 py-1 rounded-lg font-bold ${state.settings.unit === 'lbs' ? 'bg-emerald-500 text-slate-950' : 'surface-elevated'}">lbs</button></div></div>
        <div class="flex justify-between items-center"><span class="font-bold flex items-center">Show RPE Column ${infoBtn('rpe')}</span><button onclick="state.settings.showRpe=!state.settings.showRpe; saveState(); renderCurrentTab();" class="px-3 py-1 rounded-lg font-bold ${state.settings.showRpe ? 'bg-emerald-500 text-slate-950' : 'surface-elevated'}">${state.settings.showRpe ? 'ON' : 'OFF'}</button></div>
        <div class="flex justify-between items-center"><span class="font-bold">Timer Audio &amp; Vibrate</span><button onclick="state.settings.sound=!state.settings.sound; saveState(); renderCurrentTab();" class="px-3 py-1 rounded-lg font-bold ${state.settings.sound ? 'bg-emerald-500 text-slate-950' : 'surface-elevated'}">${state.settings.sound ? 'ON' : 'OFF'}</button></div>
        <div class="flex justify-between items-center"><span class="font-bold">Keep Screen Awake (Workouts)</span><button onclick="toggleKeepAwake()" class="px-3 py-1 rounded-lg font-bold ${state.settings.keepAwake ? 'bg-emerald-500 text-slate-950' : 'surface-elevated'}">${state.settings.keepAwake ? 'ON' : 'OFF'}</button></div>
        <div class="flex justify-between items-center pt-1 border-t border-white/10"><span class="font-bold">Body Profile (Height, Age, Goal)</span><button onclick="openBodyProfileModal()" class="px-3 py-1 rounded-lg font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">${state.bodyProfile?.heightCm ? formatHeightDisplay(state.bodyProfile.heightCm) : 'Set Up'}</button></div>
      </div>

      <!-- Feedback & Bug Reports -->
      <div class="surface-card rounded-2xl p-4">
        <div class="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 class="text-base font-extrabold flex items-center">Feedback &amp; Bug Reports ${infoBtn('feedback')}</h3>
            <p class="text-xs text-muted mt-0.5">Spotted a bug, want an exercise added, or have an idea? Send an email with an optional photo or screenshot.</p>
          </div>
          <div class="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
        </div>
        <button onclick="openFeedbackModal()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-extrabold text-xs shadow-md shadow-emerald-500/15 hover:opacity-95 transition">💬 Send Feedback / Attach Photo</button>
      </div>

      <!-- Data Management: Export, Demo, Reset Week & Full App Reset -->
      <div class="surface-card rounded-2xl p-4 space-y-2.5">
        <h3 class="text-base font-extrabold flex items-center">Data Management ${infoBtn('reset_week')}</h3>
        <div class="flex items-center gap-1.5">
          <button onclick="exportCSV()" class="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">📊 Export CSV for Google Sheets</button>
          ${infoBtn('csv')}
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button onclick="exportJSON(false)" class="py-2.5 rounded-xl surface-elevated font-bold text-xs flex items-center justify-center">Backup JSON ${infoBtn('json')}</button>
          <label class="py-2.5 rounded-xl surface-elevated font-bold text-xs text-center cursor-pointer flex items-center justify-center">Restore JSON<input type="file" accept=".json" onchange="importJSON(event)" class="hidden"/></label>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button onclick="exportJSON(true)" class="py-2.5 rounded-xl surface-elevated font-bold text-xs text-cyan-400">📦 Backup + Photos (${photoCache.length})</button>
          <button onclick="openRoutineTransferModal()" class="py-2.5 rounded-xl surface-elevated font-bold text-xs text-emerald-400">🔗 Share / Transfer Code</button>
        </div>
        <button onclick="openProfileSyncModal()" class="w-full py-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-extrabold text-xs">🕒 Recovery Snapshots &amp; Auto-Sync (${vaultSnapshotCount})</button>
        <button onclick="loadDemoHistory()" class="w-full py-2.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold text-xs">Load 4-Week Demo Data</button>

        <div class="pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button onclick="confirmResetWeek()" class="py-3 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/35 font-extrabold text-xs">🔄 Reset Week (Keep Routines)</button>
          <button onclick="confirmFullAppReset()" class="py-3 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/35 font-extrabold text-xs">⚠️ Full App Reset (Start Fresh)</button>
        </div>
      </div>
    </div>
  `;
}

/*************************************************************************
 * 15. EXPORT / IMPORT / DEMO DATA / RESET WEEK & FULL APP RESET
 *************************************************************************/
function exportCSV() {
  const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  let csv = 'Date,Routine,Exercise,Set,Type,Weight_kg,Reps,RPE\n';
  state.history.forEach(h => {
    const localDate = toLocalDateStr(h.dateISO);
    h.exercises.forEach(ex => ex.sets.forEach((s, i) => {
      csv += `${localDate},${escCsv(h.routineName)},${escCsv(ex.name)},${i + 1},${s.type},${s.weight || 0},${s.reps || 0},${s.rpe || ''}\n`;
    }));
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `ironflow_${toLocalDateStr(new Date())}.csv`;
  a.click();
  showToast('CSV exported!');
}

function exportJSON(includePhotos = false) {
  if (!state.meta) state.meta = getDefaultState().meta;
  state.meta.lastBackupISO = new Date().toISOString();
  state.meta.changesSinceBackup = 0;
  saveState({ preserveTimestamp: true, skipCloud: true });

  const payload = includePhotos
    ? { ...state, _ironflowPhotos: photoCache }
    : state;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  a.download = `ironflow_${includePhotos ? 'full_backup' : 'backup'}_${toLocalDateStr(new Date())}.json`;
  a.click();
  showToast(includePhotos ? `Full backup (+${photoCache.length} photos) saved!` : 'JSON backup saved!');
  renderCurrentTab();
}

function importJSON(e) {
  const file = e.target.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = async (ev) => {
    try {
      const p = JSON.parse(ev.target.result);
      if (!p || !Array.isArray(p.routines)) throw new Error('Missing routines');
      await createRecoverySnapshot('Before JSON Restore');
      const importedPhotos = Array.isArray(p._ironflowPhotos) ? p._ironflowPhotos : null;
      delete p._ironflowPhotos;
      state = normalizeState(p);
      state.meta.lastBackupISO = new Date().toISOString();
      state.meta.changesSinceBackup = 0;
      if (importedPhotos && importedPhotos.length) {
        for (const ph of importedPhotos) {
          if (ph && ph.id && ph.dataUrl) await savePhotoRecord(ph);
        }
        await loadAllPhotos();
      }
      saveState({ immediateCloud: true });
      applyTheme();
      renderCurrentTab();
      showToast(importedPhotos ? `Restored backup + ${importedPhotos.length} photos!` : 'Backup restored!');
    } catch (err) {
      showToast('Invalid IronFlow JSON backup file', 'red');
    } finally {
      e.target.value = '';
    }
  };
  r.readAsText(file);
}

function loadDemoHistory() {
  const now = Date.now(), dayMs = 86400000, demo = [];
  const baseW = {
    chest_press_machine: 45, seated_cable_row: 40, shoulder_press_machine: 30, lat_pulldown: 45,
    cable_tricep_pushdown: 20, db_bicep_curl: 12, leg_press: 90, seated_leg_curl: 35, leg_extension: 40,
    standing_calf_raise: 50, cable_crunch: 25, hack_squat: 60, incline_chest_press_machine: 40, db_rdl: 20
  };
  for (let w = 3; w >= 0; w--) {
    [{ rIdx: 0, d: w * 7 + 5 }, { rIdx: 1, d: w * 7 + 4 }, { rIdx: 2, d: w * 7 + 1 }].forEach(o => {
      const r = DEFAULT_ROUTINES[o.rIdx];
      let vol = 0, setsDone = 0;
      const exercises = r.exercises.map(item => {
        const bw = (baseW[item.exerciseId] || 30) + (3 - w) * 2.5;
        const reps = w === 0 ? item.maxReps : Math.min(item.maxReps, item.minReps + (3 - w));
        const sets = Array.from({ length: item.sets }, () => { vol += bw * reps; setsDone++; return { type: 'N', weight: bw, reps, rpe: '8', done: true }; });
        return { exerciseId: item.exerciseId, name: getExerciseById(item.exerciseId).name, sets };
      });
      demo.push({
        id: `demo_${w}_${o.rIdx}`, dateISO: new Date(now - o.d * dayMs).toISOString(),
        routineId: r.id, routineName: r.name, durationSec: 2640, totalVolume: Math.round(vol), setsCompleted: setsDone,
        prsBroken: w === 0 ? [{ exercise: exercises[0].name, type: 'Weight PR', val: `${exercises[0].sets[0].weight} kg` }] : [], exercises
      });
    });
  }
  state.history = demo;
  state.bodyMetrics = [
    { id: 'bm1', dateISO: new Date(now - 28 * dayMs).toISOString(), weight: 82.4, bodyFat: 19.5, waist: 88, chest: 101, leftArm: 35.5, rightArm: 35.8, thighs: 58 },
    { id: 'bm2', dateISO: new Date(now - 14 * dayMs).toISOString(), weight: 81.8, bodyFat: 18.9, waist: 86.8, chest: 101.5, leftArm: 35.8, rightArm: 36.0, thighs: 58.5 },
    { id: 'bm3', dateISO: new Date(now - 2 * dayMs).toISOString(), weight: 81.2, bodyFat: 18.2, waist: 85.5, chest: 102.2, leftArm: 36.2, rightArm: 36.4, thighs: 59.0 }
  ];
  state.dismissedDemoBanner = true;
  saveState(); renderCurrentTab();
  showToast('Loaded 4-Week Demo Data & Body Metrics!');
}

function confirmResetWeek() {
  const weekStart = getStartOfCurrentWeek();
  const thisWeekCount = state.history.filter(h => new Date(h.dateISO) >= weekStart).length;
  openConfirmModal(
    'Reset Current Week?',
    `This removes ${thisWeekCount} workout(s) logged since Monday (${toLocalDateStr(weekStart)}) and resets muscle recovery to 100%. All earlier history, PRs, routines, and settings are kept.`,
    'Reset This Week',
    async () => {
      await createRecoverySnapshot('Before Reset Current Week');
      state.history = state.history.filter(h => new Date(h.dateISO) < weekStart);
      state.sorenessOverrides = {};
      state.activeWorkout = null;
      stopRestTimer();
      releaseWakeLock();
      saveState({ immediateCloud: true });
      renderCurrentTab();
      showToast('Current week reset (snapshot saved in Vault)');
    },
    false
  );
}

function confirmFullAppReset() {
  openConfirmModal(
    'Full App Reset (Step 1 of 2)',
    'This will permanently delete ALL workout logs, PRs, body metrics, progress photos, and clear your routines so you can start completely fresh.',
    'Continue',
    () => {
      openConfirmModal(
        'Are you absolutely sure?',
        'All data and routines will be wiped. You can always add routines back from Browse Templates (10).',
        'Wipe Everything',
        async () => {
          await createRecoverySnapshot('Before Full App Reset');
          localStorage.removeItem(STORAGE_KEY);
          await clearAllPhotos();
          state = getDefaultState();
          state.routines = [];
          state.dismissedDemoBanner = true;
          saveState({ immediateCloud: true });
          applyTheme();
          switchTab('train');
          showToast('Full app reset complete (pre-reset snapshot kept in Vault)', 'red');
        },
        true
      );
    },
    true
  );
}
