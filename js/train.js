/*************************************************************************
 * 9. TAB 1: TRAIN (ANY-DAY SCHEDULER, 10 TEMPLATES, ACTIVE WORKOUT)
 *************************************************************************/
function renderTrainTab(container) {
  if (state.activeWorkout) { renderActiveWorkout(container); return; }

  const rec = computeMuscleRecovery();
  const recStyle = getRecoveryColor(rec.overall);
  const block = getBlockInfo(state.periodization.currentWeek);
  const prof = getActiveProfile();

  const filteredRoutines = state.routines.filter(r => {
    if (trainDayFilter === 'All') return true;
    return !r.days || r.days.length === 0 || r.days.includes(trainDayFilter);
  });

  const demoBanner = (state.history.length === 0 && !state.dismissedDemoBanner) ? `
    <div class="surface-card rounded-2xl p-4 mb-4 border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div class="text-xs font-extrabold text-emerald-400 uppercase tracking-wider">Welcome to IronFlow</div>
        <p class="text-xs text-muted mt-0.5">Load 4 weeks of sample workouts &amp; metrics to test Recovery %, Strength Score, and Charts immediately.</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button onclick="loadDemoHistory()" class="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">Load 4-Week Demo</button>
        <button onclick="state.dismissedDemoBanner=true; saveState(); renderCurrentTab();" class="px-3 py-2 rounded-xl surface-elevated text-xs font-bold">Dismiss</button>
      </div>
    </div>
  ` : '';

  const showBackupNudge = !cloudUser && (state.meta?.changesSinceBackup || 0) >= 5 && (Date.now() - (state.meta?.dismissedBackupReminderAt || 0) > 3 * 86400000);
  const backupNudgeBanner = showBackupNudge ? `
    <div class="surface-card rounded-2xl p-3.5 mb-4 border-amber-500/35 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div>
        <div class="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">🛡 Backup Recommended ${infoBtn('autosync')}</div>
        <p class="text-[11px] text-muted mt-0.5">${state.meta.changesSinceBackup} changes since your last backup. Save a copy so you never lose your routines or logs.</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button onclick="exportJSON(false)" class="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs">Backup Now</button>
        <button onclick="openProfileSyncModal()" class="px-3 py-1.5 rounded-xl surface-elevated text-xs font-bold text-emerald-400">Sync / Vault</button>
        <button onclick="state.meta.dismissedBackupReminderAt=Date.now(); saveState({preserveTimestamp:true,skipCloud:true}); renderCurrentTab();" class="px-2.5 py-1.5 rounded-xl surface-elevated text-xs font-bold text-muted">Later</button>
      </div>
    </div>
  ` : '';

  container.innerHTML = `
    <div class="animate-fade-in">
      ${demoBanner}
      ${backupNudgeBanner}

      <!-- Top Strip: 4-Week Block & Readiness -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div class="surface-card rounded-2xl p-3.5 flex items-center justify-between gap-2">
          <div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${block.bg} ${block.color}">Week ${state.periodization.currentWeek}: ${block.name}</span>
              ${infoBtn('periodization')}
              <span class="text-[10px] font-bold text-muted">${block.rpe}</span>${infoBtn('rpe')}
            </div>
            <p class="text-[11px] text-muted mt-1">${block.desc}</p>
          </div>
          <button onclick="openPeriodizationModal()" class="px-2.5 py-1.5 rounded-xl surface-elevated text-xs font-bold hover:text-emerald-400 shrink-0">Block ⚙</button>
        </div>

        <div class="surface-card rounded-2xl p-3.5 flex items-center justify-between gap-2">
          <div>
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-muted flex items-center">Overall Readiness ${infoBtn('recovery')}</div>
            <div class="flex items-center gap-2 mt-0.5">
              <span class="text-xl font-black ${recStyle.text}">${rec.overall}%</span>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full border ${recStyle.bg} ${recStyle.text}">${recStyle.label}</span>
              <span class="text-[11px] text-muted">· ${prof.name}</span>
            </div>
          </div>
          <button onclick="switchTab('progress')" class="px-3 py-1.5 rounded-xl surface-elevated text-xs font-bold text-cyan-400 shrink-0">Body Map</button>
        </div>
      </div>

      <!-- IronFlow AI Coach Daily Card -->
      ${typeof renderTrainCoachCard === 'function' ? renderTrainCoachCard() : ''}

      <!-- Any-Day Flexible 7-Day Schedule Filter -->
      <div class="flex items-center justify-between gap-2 mb-2.5">
        <h2 class="text-base font-black">Your Routines</h2>
        <div class="flex items-center gap-1.5">
          <button onclick="openTemplatesModal()" class="px-3 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/35 font-extrabold text-xs">Browse Templates (${CURATED_TEMPLATES.length + (state.customTemplates?.length || 0)})</button>
          <button onclick="openRoutineEditor(null)" class="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">+ New</button>
        </div>
      </div>

      <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-4">
        ${['All', ...WEEK_DAYS].map(d => `
          <button onclick="trainDayFilter='${d}'; renderCurrentTab();" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold shrink-0 transition ${trainDayFilter === d ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20' : 'surface-card text-muted hover:text-white'}">${d}</button>
        `).join('')}
      </div>

      <!-- Routine Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-5">
        ${filteredRoutines.map(r => {
          const rMuscles = new Set();
          r.exercises.forEach(item => getExerciseById(item.exerciseId).primaryMuscles.forEach(m => rMuscles.add(m)));
          const mArr = Array.from(rMuscles);
          const avgRec = mArr.length ? Math.round(mArr.reduce((a, m) => a + (rec.muscles[m]?.score || 100), 0) / mArr.length) : 100;
          const rSt = getRecoveryColor(avgRec);
          const dayText = (r.days && r.days.length) ? r.days.join(' · ') : 'Any Day / Flexible';

          return `
            <div class="surface-card rounded-2xl p-4 flex flex-col justify-between hover:border-emerald-500/40 transition">
              <div>
                <div class="flex items-start justify-between gap-2 mb-2.5">
                  <div>
                    <div class="flex items-center gap-1.5 mb-1 flex-wrap">
                      <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">${dayText}</span>
                      <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${rSt.bg} ${rSt.text}">${avgRec}% Ready</span>
                    </div>
                    <h3 class="text-base font-extrabold leading-tight">${escHtml(r.name)}</h3>
                    <p class="text-[11px] text-muted mt-0.5">${r.exercises.length} exercises · ~${r.estMinutes || 45}m</p>
                  </div>
                  <button onclick="openRoutineEditor('${escJs(r.id)}')" class="p-1.5 rounded-lg surface-elevated text-muted hover:text-emerald-400" title="Edit Routine">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                </div>
                <div class="mb-4 space-y-1">
                  ${r.exercises.map(item => {
                    const ex = getExerciseById(item.exerciseId);
                    return `<div class="flex items-center justify-between text-xs py-0.5 border-b border-white/5 last:border-0">
                      <span class="font-medium truncate pr-2">${escHtml(ex.name)}${item.superset ? ` <span class="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-extrabold">SS-${escHtml(item.superset)}</span>` : ''}</span>
                      <span class="text-muted shrink-0 tabular-nums">${item.sets}×${item.minReps}-${item.maxReps}</span>
                    </div>`;
                  }).join('')}
                </div>
              </div>
              <button onclick="startWorkoutFromRoutine('${r.id}')" class="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20 hover:opacity-95 transition flex items-center justify-center gap-2">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                Start Workout
              </button>
            </div>
          `;
        }).join('') || `
          <div class="col-span-full surface-card rounded-2xl p-8 text-center">
            <p class="text-sm font-bold mb-1">No routines scheduled for ${trainDayFilter}</p>
            <p class="text-xs text-muted mb-4">Tap "Browse Templates (10)" or "+ New" to build your routine.</p>
            <button onclick="openTemplatesModal()" class="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">Browse Templates (10)</button>
          </div>
        `}
      </div>

      <button onclick="startEmptyWorkout()" class="w-full py-3.5 rounded-2xl surface-card border-dashed border-2 border-white/15 hover:border-emerald-500/50 font-bold text-xs text-muted hover:text-emerald-400 transition">+ Empty Freestyle Workout</button>
    </div>
  `;
}

function openTemplatesModal() {
  const customList = (state.customTemplates || []).map(t => ({ ...t, isCustom: true }));
  const allTemplates = [...customList, ...CURATED_TEMPLATES];
  const cats = ['All', ...(customList.length ? ['Custom'] : []), 'Splits', 'Full Body', 'Legs', 'Calisthenics', 'Dumbbells', 'Core', 'Cardio'];
  if (!cats.includes(templateCategoryFilter)) templateCategoryFilter = 'All';
  const list = allTemplates.filter(t => templateCategoryFilter === 'All' || t.category === templateCategoryFilter);

  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-center justify-between mb-3">
        <div>
          <h3 class="text-lg font-black">Routine Templates (${allTemplates.length})</h3>
          <p class="text-xs text-muted">1-tap add to your routines — save your own from the Routine Editor</p>
        </div>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>
      <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-3">
        ${cats.map(c => `<button onclick="templateCategoryFilter='${c}'; openTemplatesModal();" class="px-3 py-1 rounded-full text-xs font-bold shrink-0 ${templateCategoryFilter === c ? 'bg-emerald-500 text-slate-950' : 'surface-elevated text-muted'}">${c}</button>`).join('')}
      </div>
      <div class="space-y-2.5 max-h-[62vh] overflow-y-auto pr-1">
        ${list.map(t => `
          <div class="surface-elevated rounded-2xl p-3.5">
            <div class="flex items-start justify-between gap-2 mb-1.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${t.isCustom ? 'bg-emerald-500/20 text-emerald-300' : 'bg-cyan-500/20 text-cyan-300'}">${escHtml(t.category)}</span>
                  <span class="text-[10px] font-bold text-muted">~${t.estMinutes || 45}m · ${t.exercises.length} exercises</span>
                </div>
                <h4 class="font-extrabold text-sm mt-1 truncate">${escHtml(t.name)}${t.category === 'Cardio' ? infoBtn('hiit') : ''}</h4>
                <p class="text-[11px] text-muted">${escHtml(t.desc || 'Custom saved template')}</p>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                ${t.isCustom ? `<button onclick="deleteCustomTemplate('${escJs(t.id)}')" title="Delete Custom Template" class="px-2 py-1.5 rounded-xl bg-rose-500/15 text-rose-400 font-bold text-xs">✕</button>` : ''}
                <button onclick="addTemplateToRoutines('${escJs(t.id)}')" class="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">+ Add</button>
              </div>
            </div>
            <div class="text-[11px] text-muted truncate">${t.exercises.map(e => escHtml(getExerciseById(e.exerciseId).name)).join(' · ')}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `);
}

function deleteCustomTemplate(tplId) {
  state.customTemplates = (state.customTemplates || []).filter(t => t.id !== tplId);
  saveState();
  openTemplatesModal();
  showToast('Custom template deleted', 'red');
}

function addTemplateToRoutines(tplId) {
  const allTemplates = [...(state.customTemplates || []), ...CURATED_TEMPLATES];
  const tpl = allTemplates.find(t => t.id === tplId);
  if (!tpl) return;
  state.routines.push({
    id: 'r_' + Date.now(),
    folderId: 'templates_added',
    name: tpl.name,
    days: [],
    estMinutes: tpl.estMinutes || 45,
    exercises: JSON.parse(JSON.stringify(tpl.exercises))
  });
  saveState({ trackChange: true });
  closeModal();
  trainDayFilter = 'All';
  renderCurrentTab();
  showToast(`Added "${tpl.name}" to your routines!`);
}

function openPeriodizationModal() {
  const p = state.periodization;
  openModal(`
    <div class="p-6 overflow-y-auto">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-extrabold">4-Week Periodization &amp; Rules</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>
      <div class="flex items-center justify-between mb-4 p-3 rounded-xl surface-elevated">
        <span class="text-xs font-bold">Auto-Scale Weights &amp; Deloads</span>
        <button onclick="state.periodization.enabled=!state.periodization.enabled; saveState(); openPeriodizationModal();" class="px-3 py-1 rounded-lg text-xs font-extrabold ${p.enabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-muted'}">${p.enabled ? 'ON' : 'OFF'}</button>
      </div>
      <div class="grid grid-cols-2 gap-2 mb-4">
        ${[1, 2, 3, 4].map(w => {
          const b = getBlockInfo(w);
          return `<button onclick="state.periodization.currentWeek=${w}; saveState(); openPeriodizationModal(); renderCurrentTab();" class="p-3 rounded-xl text-left border transition ${p.currentWeek === w ? b.bg : 'surface-elevated border-transparent'}">
            <div class="text-xs font-black ${b.color}">Week ${w}: ${b.name}</div>
            <div class="text-[10px] text-muted mt-0.5">${b.desc}</div>
          </button>`;
        }).join('')}
      </div>
      <div class="grid grid-cols-2 gap-2 mb-5">
        <button onclick="state.periodization.rule='double'; saveState(); openPeriodizationModal();" class="p-3 rounded-xl text-left border ${p.rule === 'double' ? 'bg-emerald-500/15 border-emerald-500/40' : 'surface-elevated border-transparent'}">
          <div class="text-xs font-extrabold text-emerald-400">Double Progression</div>
          <div class="text-[10px] text-muted">Hit top reps → add weight</div>
        </button>
        <button onclick="state.periodization.rule='linear'; saveState(); openPeriodizationModal();" class="p-3 rounded-xl text-left border ${p.rule === 'linear' ? 'bg-cyan-500/15 border-cyan-500/40' : 'surface-elevated border-transparent'}">
          <div class="text-xs font-extrabold text-cyan-400">Linear Progression</div>
          <div class="text-[10px] text-muted">Hit min reps → bump weight</div>
        </button>
      </div>
      <button onclick="closeModal(); renderCurrentTab();" class="w-full py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Save &amp; Apply</button>
    </div>
  `);
}

/*************************************************************************
 * 10. ACTIVE WORKOUT MODE
 *************************************************************************/
function startWorkoutFromRoutine(routineId) {
  const routine = state.routines.find(r => r.id === routineId);
  if (!routine) return;
  const block = getBlockInfo(state.periodization.currentWeek);
  const isDeload = state.periodization.enabled && state.periodization.currentWeek === 4;

  const exercises = routine.exercises.map(item => {
    const ex = getExerciseById(item.exerciseId);
    const lastLog = getLastExerciseLog(item.exerciseId);
    const setCount = Math.max(1, item.sets + (isDeload ? -1 : 0));
    const sets = [];
    for (let i = 0; i < setCount; i++) {
      const prevSet = lastLog && lastLog.sets.filter(s => s.done && s.type !== 'W')[i];
      let w = prevSet ? prevSet.weight : '';
      if (w && state.periodization.enabled && block.mult !== 1) w = roundToProfile(w * block.mult, ex.equipment);
      sets.push({ type: 'N', weight: w, reps: prevSet ? prevSet.reps : item.minReps, rpe: '', done: false });
    }
    return {
      exerciseId: item.exerciseId, minReps: item.minReps, maxReps: item.maxReps,
      rest: item.rest || state.settings.defaultRest, superset: item.superset || null, sets
    };
  });

  state.activeWorkout = {
    id: 'w_' + Date.now(), routineId: routine.id, routineName: routine.name,
    startedAt: Date.now(), focusExIdx: 0, focusSetIdx: 0, exercises
  };
  openPlateHelperIdx = null;
  saveState(); startWorkoutClock(); requestWakeLock(); renderCurrentTab();
  showToast(`Started ${routine.name}`);
}

function startEmptyWorkout() {
  state.activeWorkout = {
    id: 'w_' + Date.now(), routineId: 'custom', routineName: 'Freestyle Workout',
    startedAt: Date.now(), focusExIdx: 0, focusSetIdx: 0, exercises: []
  };
  saveState(); startWorkoutClock(); requestWakeLock(); renderCurrentTab();
}

function startWorkoutClock() {
  if (workoutElapsedInterval) clearInterval(workoutElapsedInterval);
  workoutElapsedInterval = setInterval(() => {
    if (!state.activeWorkout) { clearInterval(workoutElapsedInterval); return; }
    const f = formatMMSS(Math.floor((Date.now() - state.activeWorkout.startedAt) / 1000));
    const h = document.getElementById('hud-elapsed'), p = document.getElementById('resume-timer-text');
    if (h) h.textContent = f; if (p) p.textContent = f;
  }, 1000);
}

function calcActiveStats() {
  if (!state.activeWorkout) return { volKg: 0, setsDone: 0, totalSets: 0 };
  let volKg = 0, setsDone = 0, totalSets = 0;
  state.activeWorkout.exercises.forEach(ex => {
    ex.sets.forEach(s => {
      if (s.type !== 'W') totalSets++;
      if (s.done && s.type !== 'W') {
        setsDone++;
        volKg += (Number(s.weight) || 0) * (Number(s.reps) || 0);
      }
    });
  });
  return { volKg: Math.round(volKg), setsDone, totalSets };
}

function generateWarmupSets(exIdx) {
  const exItem = state.activeWorkout.exercises[exIdx];
  const ex = getExerciseById(exItem.exerciseId);
  const firstWorking = exItem.sets.find(s => s.type !== 'W');
  const targetW = Number(firstWorking?.weight) || 40;
  exItem.sets = exItem.sets.filter(s => s.type !== 'W');
  const warmups = [
    { type: 'W', weight: roundToProfile(targetW * 0.50, ex.equipment), reps: 8, rpe: '', done: false },
    { type: 'W', weight: roundToProfile(targetW * 0.70, ex.equipment), reps: 5, rpe: '', done: false },
    { type: 'W', weight: roundToProfile(targetW * 0.85, ex.equipment), reps: 2, rpe: '', done: false }
  ];
  exItem.sets = [...warmups, ...exItem.sets];
  state.activeWorkout.focusExIdx = exIdx;
  state.activeWorkout.focusSetIdx = 0;
  saveState(); renderCurrentTab();
  showToast('Added 3 tailored Warm-Up sets');
}

function renderInlinePlateHelper(exItem) {
  const ex = getExerciseById(exItem.exerciseId);
  const prof = getActiveProfile();
  const targetKg = Number(exItem.sets.find(s => s.type !== 'W')?.weight) || 40;
  const isLbs = state.settings.unit === 'lbs';
  const targetDisp = displayWeight(targetKg);

  if (ex.equipment === 'Barbell/Dumbbell') {
    const barW = isLbs ? (prof.barWeight === 15 ? 35 : prof.barWeight === 10 ? 25 : prof.barWeight === 0 ? 0 : 45) : (prof.barWeight || 20);
    const platesList = isLbs ? [45, 35, 25, 10, 5, 2.5] : prof.plates;
    const plates = calcPlatesPerSide(targetDisp, barW, platesList);
    return `<div class="surface-elevated rounded-xl p-3 mb-3 text-xs text-center">
      <div class="text-[10px] font-extrabold uppercase text-cyan-400 mb-1">Barbell (${targetDisp} ${unitLabel()} · ${barW} ${unitLabel()} bar)</div>
      Per side: <b class="text-emerald-400">${plates.length ? plates.join(' + ') + ' ' + unitLabel() : 'Empty Bar'}</b>
    </div>`;
  }
  if (ex.equipment === 'Dumbbell') {
    const dbStep = isLbs ? 5 : (prof.dumbbellStep || 2);
    return `<div class="surface-elevated rounded-xl p-3 mb-3 text-xs flex items-center justify-between">
      <span class="font-bold text-cyan-400">Dumbbells</span>
      <span><b>${targetDisp} ${unitLabel()}</b> per hand · Step: ${dbStep} ${unitLabel()}</span>
    </div>`;
  }
  const pinStep = isLbs ? 5 : (prof.machinePinStep || 2.5);
  return `<div class="surface-elevated rounded-xl p-3 mb-3 text-xs flex items-center justify-between">
    <span class="font-bold text-cyan-400">Machine / Cable Pin</span>
    <span>Pin at <b>${targetDisp} ${unitLabel()}</b> (Step: ${pinStep} ${unitLabel()})</span>
  </div>`;
}

function renderActiveWorkout(container) {
  const aw = state.activeWorkout;
  const stats = calcActiveStats();
  const elapsedSec = Math.floor((Date.now() - aw.startedAt) / 1000);
  const showRpe = state.settings.showRpe;

  if (aw.exercises[aw.focusExIdx]?.sets[aw.focusSetIdx]?.done) {
    outer: for (let ei = 0; ei < aw.exercises.length; ei++) {
      for (let si = 0; si < aw.exercises[ei].sets.length; si++) {
        if (!aw.exercises[ei].sets[si].done) { aw.focusExIdx = ei; aw.focusSetIdx = si; break outer; }
      }
    }
  }

  const exerciseCards = aw.exercises.map((exItem, exIdx) => {
    const ex = getExerciseById(exItem.exerciseId);
    const lastLog = getLastExerciseLog(exItem.exerciseId);
    const lastWorking = lastLog ? lastLog.sets.filter(s => s.done && s.type !== 'W') : [];
    const prog = getSmartProgression(exItem.exerciseId, exItem.minReps, exItem.maxReps);
    const pinnedNote = state.pinnedNotes[exItem.exerciseId] || '';
    const isSuperset = !!exItem.superset;
    let workingCounter = 0;

    const setRows = exItem.sets.map((s, sIdx) => {
      const isFocus = (exIdx === aw.focusExIdx && sIdx === aw.focusSetIdx && !s.done);
      const displayNum = s.type === 'W' ? 'W' : s.type === 'D' ? 'D' : s.type === 'F' ? 'F' : String(++workingCounter);
      const prev = s.type === 'W' ? null : lastWorking[workingCounter - 1];
      const prevText = prev ? `${displayWeight(prev.weight)}×${prev.reps}` : '—';
      const badgeStyle = s.type === 'W' ? 'bg-amber-500/20 text-amber-400'
        : s.type === 'D' ? 'bg-violet-500/20 text-violet-400'
        : s.type === 'F' ? 'bg-rose-500/20 text-rose-400'
        : 'bg-slate-700/60 text-slate-200';

      if (isFocus) {
        return `
          <div id="focus-set-row" class="rounded-2xl p-3.5 my-2 bg-gradient-to-br from-emerald-500/15 to-cyan-500/10 border-2 border-emerald-500/50 shadow-lg">
            <div class="flex items-center justify-between mb-2.5">
              <div class="flex items-center gap-2">
                <button onclick="cycleSetType(${exIdx},${sIdx})" class="px-2.5 py-1 rounded-lg font-black text-xs ${badgeStyle}">Set ${displayNum}</button>
                <span class="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Current Focus</span>
              </div>
              <span class="text-xs text-muted">Prev: <b>${prevText}</b></span>
            </div>
            <div class="grid grid-cols-2 gap-2.5 mb-2.5">
              <div>
                <div class="text-[10px] font-bold uppercase text-muted mb-1 text-center">Weight (${unitLabel()})</div>
                <div class="flex items-center surface-card rounded-xl overflow-hidden h-12">
                  <button onclick="stepSetField(${exIdx},${sIdx},'weight',-1)" class="w-11 h-full font-black text-lg text-muted hover:text-emerald-400">−</button>
                  <input type="number" step="0.5" inputmode="decimal" value="${displayWeight(s.weight)}" onchange="updateSetField(${exIdx},${sIdx},'weight',this.value)" class="w-full bg-transparent text-center font-black text-lg focus:outline-none tabular-nums"/>
                  <button onclick="stepSetField(${exIdx},${sIdx},'weight',1)" class="w-11 h-full font-black text-lg text-muted hover:text-emerald-400">+</button>
                </div>
              </div>
              <div>
                <div class="text-[10px] font-bold uppercase text-muted mb-1 text-center">${ex.isTimed ? 'Secs / Reps' : 'Reps'}</div>
                <div class="flex items-center surface-card rounded-xl overflow-hidden h-12">
                  <button onclick="stepSetField(${exIdx},${sIdx},'reps',-1)" class="w-11 h-full font-black text-lg text-muted hover:text-emerald-400">−</button>
                  <input type="number" inputmode="numeric" value="${s.reps}" onchange="updateSetField(${exIdx},${sIdx},'reps',this.value)" class="w-full bg-transparent text-center font-black text-lg focus:outline-none tabular-nums"/>
                  <button onclick="stepSetField(${exIdx},${sIdx},'reps',1)" class="w-11 h-full font-black text-lg text-muted hover:text-emerald-400">+</button>
                </div>
              </div>
            </div>
            <div class="flex gap-2">
              <button onclick="toggleSetDone(${exIdx},${sIdx})" class="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.99] transition">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                Complete Set
              </button>
              ${exItem.sets.some((st, idx2) => idx2 > sIdx && !st.done && st.type !== 'W') ? `<button onclick="applySetWeightToRemaining(${exIdx},${sIdx})" title="Apply this weight to all remaining sets" class="px-3 py-3 rounded-xl surface-card border border-emerald-500/35 text-emerald-400 font-extrabold text-xs shrink-0 hover:bg-emerald-500/10">Fill ↓</button>` : ''}
            </div>
          </div>
        `;
      }

      return `
        <div onclick="state.activeWorkout.focusExIdx=${exIdx}; state.activeWorkout.focusSetIdx=${sIdx}; renderCurrentTab();" class="grid ${showRpe ? 'grid-cols-[32px_50px_1fr_1fr_42px_38px_24px]' : 'grid-cols-[32px_52px_1fr_1fr_40px_24px]'} gap-1.5 items-center py-1.5 px-1 rounded-xl cursor-pointer transition ${s.done ? 'bg-emerald-500/10' : 'hover:bg-white/5'}">
          <button onclick="event.stopPropagation(); cycleSetType(${exIdx},${sIdx})" class="h-8 w-8 rounded-lg font-extrabold text-xs flex items-center justify-center ${badgeStyle}">${displayNum}</button>
          <div class="text-[11px] text-muted text-center tabular-nums truncate">${prevText}</div>
          <div class="text-center font-bold text-sm tabular-nums">${displayWeight(s.weight) || '—'}</div>
          <div class="text-center font-bold text-sm tabular-nums">${s.reps || '—'}</div>
          ${showRpe ? `<button onclick="event.stopPropagation(); cycleRpe(${exIdx},${sIdx})" class="h-8 rounded-lg surface-elevated text-xs font-bold">${s.rpe || 'RPE'}</button>` : ''}
          <button onclick="event.stopPropagation(); toggleSetDone(${exIdx},${sIdx})" class="h-8 w-9 rounded-xl flex items-center justify-center ${s.done ? 'bg-emerald-500 text-slate-950' : 'surface-elevated text-muted'}">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
          </button>
          <button onclick="event.stopPropagation(); deleteSet(${exIdx},${sIdx})" class="text-muted hover:text-rose-400 text-xs">✕</button>
        </div>
      `;
    }).join('');

    return `
      <div id="ex-card-${exIdx}" class="surface-card rounded-2xl p-4 mb-4 ${isSuperset ? 'border-l-4 border-l-cyan-400' : ''}">
        <div class="flex items-start justify-between gap-2 mb-2">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <h3 class="text-base font-extrabold text-emerald-400 cursor-pointer hover:underline truncate" onclick="openExerciseDetailModal('${escJs(ex.id)}')">${escHtml(ex.name)}</h3>
              ${isSuperset ? `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">SS-${escHtml(exItem.superset)}</span>` : ''}
            </div>
            <p class="text-[11px] text-muted mt-0.5">Target: ${exItem.minReps}–${exItem.maxReps} ${ex.isTimed ? 'sec' : 'reps'} · Rest: ${exItem.rest}s</p>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button onclick="openExerciseDetailModal('${escJs(ex.id)}')" title="Watch Quick Form Video" class="px-2.5 py-1.5 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/35 text-[11px] font-extrabold flex items-center gap-1"><svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>Video</button>
            <button onclick="openSwapExerciseModal(${exIdx})" title="Swap" class="p-2 rounded-xl surface-elevated text-muted"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"/></svg></button>
            <button onclick="openNoteModal('${escJs(ex.id)}')" title="Machine Note" class="p-2 rounded-xl surface-elevated ${pinnedNote ? 'text-amber-400' : 'text-muted'}"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></button>
          </div>
        </div>

        <div class="flex items-center gap-1.5 flex-wrap mb-2.5">
          <span class="inline-flex items-center"><button onclick="generateWarmupSets(${exIdx})" class="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px] font-extrabold">+ Warm-Up</button>${infoBtn('warmup')}</span>
          <span class="inline-flex items-center"><button onclick="openPlateHelperIdx = openPlateHelperIdx === ${exIdx} ? null : ${exIdx}; renderCurrentTab();" class="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 text-[11px] font-extrabold">Plates / Pin</button>${infoBtn('plates')}</span>
          ${exIdx < aw.exercises.length - 1 ? `<span class="inline-flex items-center"><button onclick="toggleSupersetLink(${exIdx})" class="px-2.5 py-1 rounded-lg surface-elevated text-[11px] font-bold text-muted hover:text-cyan-400">${(exItem.superset && aw.exercises[exIdx + 1].superset === exItem.superset) ? 'Unlink SS' : 'Link Superset ↓'}</button>${infoBtn('superset')}</span>` : ''}
          ${(ex.isTimed || ex.isUnilateral) ? `<span class="inline-flex items-center"><button onclick="openUnilateralTimerModal('${escJs(ex.name)}')" class="px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-300 border border-violet-500/30 text-[11px] font-extrabold">⏱ L/R Timer</button>${infoBtn('lr')}</span>` : ''}
        </div>

        ${openPlateHelperIdx === exIdx ? renderInlinePlateHelper(exItem) : ''}
        ${pinnedNote ? `<div class="text-xs bg-amber-500/10 border border-amber-500/25 text-amber-300 rounded-xl px-3 py-1.5 mb-2.5">📌 ${escHtml(pinnedNote)}</div>` : ''}

        ${prog ? `
          <div class="text-xs border rounded-xl px-3 py-2 mb-2.5 font-bold flex items-center justify-between gap-2 ${prog.color}">
            <span onclick="showToast('${escJs(prog.reason)}', 'cyan')" class="cursor-pointer underline decoration-dotted flex items-center">⚡ ${escHtml(prog.badge)} ${infoBtn('overload')}</span>
            <button onclick="applyOverloadWeight(${exIdx}, ${prog.suggestedKg}, ${prog.suggestedReps})" class="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-extrabold shrink-0">Apply</button>
          </div>
        ` : ''}

        <div class="grid ${showRpe ? 'grid-cols-[32px_50px_1fr_1fr_42px_38px_24px]' : 'grid-cols-[32px_52px_1fr_1fr_40px_24px]'} gap-1.5 text-[10px] font-bold uppercase text-muted px-1 mb-1 text-center">
          <div>Set</div><div>Prev</div><div>${unitLabel()}</div><div>Reps</div>${showRpe ? `<div>RPE${infoBtn('rpe')}</div>` : ''}<div>Done</div><div></div>
        </div>
        <div class="space-y-1">${setRows}</div>

        <div class="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
          <button onclick="addSetToExercise(${exIdx})" class="px-3 py-1.5 rounded-xl surface-elevated text-xs font-bold hover:text-emerald-400">+ Add Set</button>
          <button onclick="removeExerciseFromWorkout(${exIdx})" class="text-xs font-semibold text-muted hover:text-rose-400">Remove</button>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="sticky top-0 z-30 -mx-4 px-4 py-3 mb-4 backdrop-blur-xl surface-chrome border-b">
        <div class="flex items-center justify-between mb-2">
          <div class="truncate pr-2">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">Active Session · Week ${state.periodization.currentWeek}</div>
            <h2 class="text-base font-black truncate">${escHtml(aw.routineName)}</h2>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button onclick="confirmCancelWorkout()" class="px-3 py-2 rounded-xl surface-elevated text-xs font-bold text-rose-400">Cancel</button>
            <button onclick="openFinishWorkoutModal()" class="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">Finish</button>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="surface-elevated rounded-xl py-1.5"><div class="text-[10px] text-muted font-bold uppercase">Time</div><div id="hud-elapsed" class="text-sm font-black tabular-nums text-cyan-400">${formatMMSS(elapsedSec)}</div></div>
          <div class="surface-elevated rounded-xl py-1.5"><div class="text-[10px] text-muted font-bold uppercase flex items-center justify-center">Vol ${infoBtn('vol')}</div><div class="text-sm font-black tabular-nums">${displayWeight(stats.volKg)} <span class="text-[10px] text-muted">${unitLabel()}</span></div></div>
          <div class="surface-elevated rounded-xl py-1.5"><div class="text-[10px] text-muted font-bold uppercase">Working Sets</div><div class="text-sm font-black tabular-nums text-emerald-400">${stats.setsDone}/${stats.totalSets}</div></div>
        </div>
      </div>
      ${exerciseCards || `<div class="surface-card rounded-2xl p-8 text-center text-muted text-sm mb-4">Tap "+ Add Exercise" to start!</div>`}
      <button onclick="openAddExerciseToWorkoutModal()" class="w-full py-3.5 rounded-2xl surface-card border-dashed border-2 border-emerald-500/40 text-emerald-400 font-extrabold text-sm mb-6">+ Add Exercise</button>
    </div>
  `;
}

function toggleSupersetLink(exIdx) {
  const a = state.activeWorkout.exercises[exIdx], b = state.activeWorkout.exercises[exIdx + 1];
  if (!b) return;
  if (a.superset && a.superset === b.superset) {
    b.superset = null;
    if (exIdx === 0 || state.activeWorkout.exercises[exIdx - 1].superset !== a.superset) a.superset = null;
    showToast('Superset unlinked');
  } else {
    const tag = a.superset || String.fromCharCode(65 + (exIdx % 5));
    a.superset = tag; b.superset = tag;
    showToast(`Linked as Superset ${tag}`);
  }
  saveState(); renderCurrentTab();
}

function cycleSetType(exIdx, sIdx) {
  const s = state.activeWorkout.exercises[exIdx].sets[sIdx];
  const order = ['N', 'W', 'D', 'F'];
  s.type = order[(order.indexOf(s.type) + 1) % order.length];
  saveState(); renderCurrentTab();
}
function updateSetField(exIdx, sIdx, field, val) {
  const s = state.activeWorkout.exercises[exIdx].sets[sIdx];
  if (field === 'weight') s.weight = val === '' ? '' : toKg(val);
  else s.reps = val === '' ? '' : parseInt(val, 10);
  saveState(); renderCurrentTab();
}
function stepSetField(exIdx, sIdx, field, dir) {
  const s = state.activeWorkout.exercises[exIdx].sets[sIdx];
  if (field === 'weight') {
    const step = state.settings.step || 2.5;
    s.weight = toKg(Math.max(0, +(Number(displayWeight(s.weight || 0)) + dir * step).toFixed(1)));
  } else {
    s.reps = Math.max(0, (parseInt(s.reps, 10) || 0) + dir);
  }
  saveState(); renderCurrentTab();
}
function cycleRpe(exIdx, sIdx) {
  const s = state.activeWorkout.exercises[exIdx].sets[sIdx];
  const opts = ['', '6', '7', '8', '9', '10'];
  s.rpe = opts[(opts.indexOf(String(s.rpe || '')) + 1) % opts.length];
  saveState(); renderCurrentTab();
}

function toggleSetDone(exIdx, sIdx) {
  const aw = state.activeWorkout, exItem = aw.exercises[exIdx], s = exItem.sets[sIdx];
  s.done = !s.done;
  if (s.done) {
    let advancedToSuperset = false;
    if (exItem.superset) {
      const groupIndices = aw.exercises.map((e, i) => e.superset === exItem.superset ? i : -1).filter(i => i >= 0);
      const posInGroup = groupIndices.indexOf(exIdx);
      if (posInGroup < groupIndices.length - 1) {
        const nextExIdx = groupIndices[posInGroup + 1];
        const nextUnfinished = aw.exercises[nextExIdx].sets.findIndex(st => !st.done);
        if (nextUnfinished >= 0) {
          aw.focusExIdx = nextExIdx; aw.focusSetIdx = nextUnfinished;
          advancedToSuperset = true;
          showToast(`Superset → Next: ${getExerciseById(aw.exercises[nextExIdx].exerciseId).name}`, 'cyan');
        }
      } else {
        const firstExIdx = groupIndices[0];
        const nextUnfinished = aw.exercises[firstExIdx].sets.findIndex(st => !st.done);
        if (nextUnfinished >= 0) { aw.focusExIdx = firstExIdx; aw.focusSetIdx = nextUnfinished; }
      }
    }
    if (!advancedToSuperset) startRestTimer(exItem.rest || state.settings.defaultRest);
  }
  saveState(); renderCurrentTab();
  const focusEl = document.getElementById('focus-set-row');
  if (focusEl) focusEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function addSetToExercise(exIdx) {
  const exItem = state.activeWorkout.exercises[exIdx];
  const last = exItem.sets[exItem.sets.length - 1];
  exItem.sets.push({ type: 'N', weight: last ? last.weight : '', reps: last ? last.reps : exItem.minReps, rpe: '', done: false });
  saveState(); renderCurrentTab();
}
function deleteSet(exIdx, sIdx) { state.activeWorkout.exercises[exIdx].sets.splice(sIdx, 1); saveState(); renderCurrentTab(); }
function removeExerciseFromWorkout(exIdx) { state.activeWorkout.exercises.splice(exIdx, 1); saveState(); renderCurrentTab(); }
function applyOverloadWeight(exIdx, newKg, newReps) {
  const exItem = state.activeWorkout.exercises[exIdx];
  const ex = getExerciseById(exItem.exerciseId);
  exItem.sets.forEach(s => {
    if (!s.done && s.type !== 'W') {
      if (newKg > 0) s.weight = newKg;
      if (newReps) s.reps = newReps;
    }
  });
  saveState(); renderCurrentTab();
  if (newKg > 0) showToast(`Applied ${displayWeight(newKg)} ${unitLabel()}`);
  else showToast(`Applied target: ${newReps} ${ex.isTimed ? 'sec' : 'reps'}`);
}

function applySetWeightToRemaining(exIdx, sIdx) {
  const exItem = state.activeWorkout.exercises[exIdx];
  const srcSet = exItem.sets[sIdx];
  let updated = 0;
  exItem.sets.forEach((s, i) => {
    if (i > sIdx && !s.done && s.type !== 'W') {
      s.weight = srcSet.weight;
      if (!s.reps && srcSet.reps) s.reps = srcSet.reps;
      updated++;
    }
  });
  saveState(); renderCurrentTab();
  if (updated) showToast(`Applied ${displayWeight(srcSet.weight) || 0} ${unitLabel()} to ${updated} remaining set${updated > 1 ? 's' : ''}`);
}

function openNoteModal(exerciseId) {
  const ex = getExerciseById(exerciseId);
  openModal(`
    <div class="p-6">
      <h3 class="text-lg font-extrabold mb-1">Pinned Machine Note</h3>
      <p class="text-xs text-muted mb-4">${escHtml(ex.name)}</p>
      <textarea id="note-input" rows="3" class="w-full p-3 rounded-xl surface-elevated text-sm mb-4" placeholder="Seat height 4, pin notch...">${escHtml(state.pinnedNotes[exerciseId] || '')}</textarea>
      <div class="flex gap-3">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl surface-elevated font-bold text-sm">Cancel</button>
        <button onclick="const v=document.getElementById('note-input').value.trim(); if(v) state.pinnedNotes['${escJs(exerciseId)}']=v; else delete state.pinnedNotes['${escJs(exerciseId)}']; saveState(); closeModal(); renderCurrentTab(); showToast('Saved');" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Save</button>
      </div>
    </div>
  `);
}

function openSwapExerciseModal(exIdx) {
  const currentId = state.activeWorkout.exercises[exIdx].exerciseId;
  const ex = getExerciseById(currentId);
  const prof = getActiveProfile();
  const compatible = state.exercises.filter(e => e.id !== currentId && prof.types.includes(e.equipment));
  const others = state.exercises.filter(e => e.id !== currentId && !prof.types.includes(e.equipment));
  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-center justify-between mb-3">
        <div><h3 class="text-lg font-extrabold">Swap ${escHtml(ex.name)}</h3><p class="text-xs text-emerald-400">Filtered for ${escHtml(prof.name)}</p></div>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>
      <div class="space-y-2 mb-4 max-h-64 overflow-y-auto">
        ${compatible.map(s => `<button onclick="state.activeWorkout.exercises[${exIdx}].exerciseId='${escJs(s.id)}'; saveState(); closeModal(); renderCurrentTab(); showToast('Swapped to ${escJs(s.name)}');" class="w-full text-left p-3 rounded-xl surface-elevated hover:border-emerald-500 border border-transparent flex items-center justify-between">
          <div><div class="font-bold text-sm">${escHtml(s.name)}</div><div class="text-xs text-muted">${escHtml(s.primaryMuscles.join(', '))} · ${escHtml(s.equipment)}</div></div>
          <span class="text-xs font-bold text-emerald-400">Swap →</span>
        </button>`).join('')}
      </div>
      ${others.length ? `<div class="text-xs font-bold uppercase text-muted mb-2">Other Equipment</div><div class="space-y-1.5 max-h-40 overflow-y-auto">${others.map(s => `<button onclick="state.activeWorkout.exercises[${exIdx}].exerciseId='${escJs(s.id)}'; saveState(); closeModal(); renderCurrentTab(); showToast('Swapped to ${escJs(s.name)}');" class="w-full text-left p-2.5 rounded-xl surface-elevated text-xs font-semibold flex justify-between opacity-75"><span>${escHtml(s.name)}</span><span>${escHtml(s.equipment)}</span></button>`).join('')}</div>` : ''}
    </div>
  `);
}

function openAddExerciseToWorkoutModal() {
  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-center justify-between mb-3"><h3 class="text-lg font-extrabold">Add Exercise</h3><button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button></div>
      <div class="space-y-2 max-h-[65vh] overflow-y-auto">
        ${state.exercises.map(e => `<button onclick="state.activeWorkout.exercises.push({exerciseId:'${escJs(e.id)}',minReps:${e.isTimed ? 30 : 8},maxReps:${e.isTimed ? 60 : 12},rest:${e.defaultRest || 90},superset:null,sets:[{type:'N',weight:'',reps:${e.isTimed ? 30 : 10},rpe:'',done:false},{type:'N',weight:'',reps:${e.isTimed ? 30 : 10},rpe:'',done:false},{type:'N',weight:'',reps:${e.isTimed ? 30 : 10},rpe:'',done:false}]}); saveState(); closeModal(); renderCurrentTab();" class="w-full text-left p-3 rounded-xl surface-elevated flex items-center justify-between">
          <div><div class="font-bold text-sm">${escHtml(e.name)}</div><div class="text-xs text-muted">${escHtml(e.primaryMuscles.join(', '))} · ${escHtml(e.equipment)}</div></div>
          <span class="text-emerald-400 font-extrabold text-lg">+</span>
        </button>`).join('')}
      </div>
    </div>
  `);
}

function confirmCancelWorkout() {
  openConfirmModal('Cancel Workout?', 'Your current active workout will be discarded.', 'Discard', () => {
    state.activeWorkout = null; stopRestTimer(); releaseWakeLock(); saveState(); renderCurrentTab();
  }, true);
}

function openFinishWorkoutModal() {
  const aw = state.activeWorkout, stats = calcActiveStats();
  if (stats.setsDone === 0) {
    openConfirmModal('No Working Sets Completed', 'Discard this empty session?', 'Discard', () => {
      state.activeWorkout = null; stopRestTimer(); releaseWakeLock(); saveState(); renderCurrentTab();
    }, true);
    return;
  }
  const durationMin = Math.max(1, Math.round((Date.now() - aw.startedAt) / 60000));
  const unfinished = stats.totalSets - stats.setsDone;
  const baseRoutine = state.routines.find(r => r.id === aw.routineId);
  let routineChanged = false;
  if (baseRoutine) {
    const curSig = aw.exercises.map(e => `${e.exerciseId}:${e.sets.filter(s => s.type !== 'W').length}:${e.superset || ''}`).join('|');
    const baseSig = baseRoutine.exercises.map(e => `${e.exerciseId}:${e.sets}:${e.superset || ''}`).join('|');
    routineChanged = curSig !== baseSig;
  }

  openModal(`
    <div class="p-6 overflow-y-auto">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-lg font-black">Finish Workout?</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>
      <p class="text-xs text-muted mb-4">${escHtml(aw.routineName)} · ${durationMin}m · ${stats.setsDone}/${stats.totalSets} working sets · ${displayWeight(stats.volKg)} ${unitLabel()}</p>
      ${unfinished > 0 ? `<div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-3">Note: ${unfinished} working set${unfinished > 1 ? 's are' : ' is'} still unchecked and won't be logged.</div>` : ''}
      <label class="text-[11px] font-bold uppercase text-muted block mb-1">Session Note (optional)</label>
      <textarea id="finish-session-note" rows="2" placeholder="Felt strong, bumped chest press weight..." class="w-full p-2.5 rounded-xl surface-elevated text-xs mb-3"></textarea>
      ${baseRoutine ? `
        <label class="flex items-start gap-2.5 p-3 rounded-xl surface-elevated mb-4 cursor-pointer">
          <input id="finish-update-routine" type="checkbox" ${routineChanged ? 'checked' : ''} class="mt-0.5 accent-emerald-500 w-4 h-4 shrink-0"/>
          <span class="text-xs leading-snug"><b class="block">Update "${escHtml(baseRoutine.name)}" template</b><span class="text-muted text-[11px]">Save any swapped/added exercises, set counts, or supersets to this routine.</span></span>
        </label>
      ` : ''}
      <div class="flex gap-2.5">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl surface-elevated font-bold text-sm">Keep Training</button>
        <button onclick="commitFinishWorkout()" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Save &amp; Finish</button>
      </div>
    </div>
  `);
}

function commitFinishWorkout() {
  const aw = state.activeWorkout;
  if (!aw) return;
  const stats = calcActiveStats();
  const sessionNote = (document.getElementById('finish-session-note')?.value || '').trim();
  const shouldUpdateRoutine = !!document.getElementById('finish-update-routine')?.checked;

  if (shouldUpdateRoutine) {
    const baseRoutine = state.routines.find(r => r.id === aw.routineId);
    if (baseRoutine) {
      baseRoutine.exercises = aw.exercises.map(e => ({
        exerciseId: e.exerciseId,
        sets: Math.max(1, e.sets.filter(s => s.type !== 'W').length),
        minReps: e.minReps || 8,
        maxReps: e.maxReps || 12,
        rest: e.rest || 90,
        ...(e.superset ? { superset: e.superset } : {})
      }));
    }
  }

  const durationSec = Math.max(60, Math.floor((Date.now() - aw.startedAt) / 1000));
  const prsBroken = [];
  aw.exercises.forEach(exItem => {
    const ex = getExerciseById(exItem.exerciseId), prevPR = getExercisePRs(exItem.exerciseId);
    let bestW = 0, best1 = 0, bestR = 0;
    exItem.sets.forEach(s => {
      if (!s.done || s.type === 'W') return;
      const w = Number(s.weight) || 0, r = Number(s.reps) || 0;
      if (w > bestW) bestW = w;
      if (r > bestR) bestR = r;
      const e1 = calcEpley1RM(w, r); if (e1 > best1) best1 = e1;
    });
    if (bestW > prevPR.bestWeight && prevPR.bestWeight > 0) prsBroken.push({ exercise: ex.name, type: 'Weight PR', val: `${displayWeight(bestW)} ${unitLabel()}` });
    else if (best1 > prevPR.best1RM && prevPR.best1RM > 0) prsBroken.push({ exercise: ex.name, type: '1RM PR', val: `${displayWeight(best1)} ${unitLabel()}` });
    else if (bestW === 0 && isBodyweightOrTimed(ex) && bestR > prevPR.bestReps && prevPR.bestReps > 0) {
      prsBroken.push({ exercise: ex.name, type: ex.isTimed ? 'Hold PR' : 'Reps PR', val: `${bestR} ${ex.isTimed ? 'sec' : 'reps'}` });
    }
  });

  const rec = {
    id: aw.id, dateISO: new Date().toISOString(), routineId: aw.routineId, routineName: aw.routineName,
    durationSec, totalVolume: stats.volKg, setsCompleted: stats.setsDone, prsBroken, note: sessionNote,
    exercises: aw.exercises.map(e => ({ exerciseId: e.exerciseId, name: getExerciseById(e.exerciseId).name, sets: e.sets.filter(s => s.done) })).filter(e => e.sets.length > 0)
  };
  state.history.push(rec);
  state.activeWorkout = null;
  stopRestTimer();
  releaseWakeLock();
  saveState({ trackChange: true, immediateCloud: true });
  createRecoverySnapshot(`Workout: ${rec.routineName}`);
  renderCurrentTab();

  openModal(`
    <div class="p-6 text-center">
      <div class="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-3xl">🏆</div>
      <h3 class="text-2xl font-black">Workout Complete!</h3>
      <p class="text-sm text-muted mb-4">${escHtml(rec.routineName)}</p>
      <div class="grid grid-cols-3 gap-2 mb-4">
        <div class="surface-elevated rounded-xl p-3"><div class="text-[10px] text-muted font-bold">Time</div><div class="text-lg font-black text-cyan-400">${Math.round(durationSec / 60)}m</div></div>
        <div class="surface-elevated rounded-xl p-3"><div class="text-[10px] text-muted font-bold">Volume</div><div class="text-lg font-black">${displayWeight(stats.volKg)}</div></div>
        <div class="surface-elevated rounded-xl p-3"><div class="text-[10px] text-muted font-bold">Sets</div><div class="text-lg font-black text-emerald-400">${stats.setsDone}</div></div>
      </div>
      ${prsBroken.length ? `<div class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 mb-4 text-left text-xs font-bold text-amber-300">🔥 PRs: ${prsBroken.map(p => `${escHtml(p.exercise)} (${escHtml(p.val)})`).join(', ')}</div>` : ''}
      ${shouldUpdateRoutine ? `<div class="text-xs text-emerald-400 font-bold mb-3">✓ Base routine updated</div>` : ''}
      <button onclick="closeModal(); switchTab('history');" class="w-full py-3.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">View in History</button>
    </div>
  `);
}

/* Rest & Unilateral L/R Timers (Timestamp-driven for lock-screen accuracy) */
function startRestTimer(seconds) {
  restSecondsTotal = seconds;
  restSecondsLeft = seconds;
  restEndTime = Date.now() + seconds * 1000;
  restPaused = false;
  document.getElementById('rest-timer-bar').classList.remove('hidden');
  document.getElementById('rest-pause-btn').textContent = 'Pause';
  updateRestTimerUI();
  if (restTimerInterval) clearInterval(restTimerInterval);
  restTimerInterval = setInterval(tickRestTimer, 250);
}
function tickRestTimer() {
  if (restPaused || !restEndTime) return;
  const left = Math.ceil((restEndTime - Date.now()) / 1000);
  if (left <= 0) {
    stopRestTimer();
    playBeep();
    showToast('Rest complete — Next set!', 'cyan');
  } else if (left !== restSecondsLeft) {
    restSecondsLeft = left;
    updateRestTimerUI();
  }
}
function updateRestTimerUI() {
  document.getElementById('rest-timer-display').textContent = formatMMSS(Math.max(0, restSecondsLeft));
  document.getElementById('rest-timer-progress').style.width = Math.max(0, Math.min(100, (restSecondsLeft / restSecondsTotal) * 100)) + '%';
}
function adjustRestTimer(d) {
  if (restPaused) {
    restSecondsLeft = Math.max(5, restSecondsLeft + d);
  } else {
    restEndTime = Math.max(Date.now() + 5000, restEndTime + d * 1000);
    restSecondsLeft = Math.ceil((restEndTime - Date.now()) / 1000);
  }
  if (restSecondsLeft > restSecondsTotal) restSecondsTotal = restSecondsLeft;
  updateRestTimerUI();
}
function toggleRestPause() {
  restPaused = !restPaused;
  if (restPaused) {
    restSecondsLeft = Math.max(1, Math.ceil((restEndTime - Date.now()) / 1000));
  } else {
    restEndTime = Date.now() + restSecondsLeft * 1000;
  }
  document.getElementById('rest-pause-btn').textContent = restPaused ? 'Resume' : 'Pause';
  updateRestTimerUI();
}
function stopRestTimer() {
  if (restTimerInterval) clearInterval(restTimerInterval);
  restTimerInterval = null;
  restEndTime = 0;
  document.getElementById('rest-timer-bar').classList.add('hidden');
}

function openUnilateralTimerModal(title) {
  clearInterval(uniInterval);
  uniInterval = null;
  uniState = { title: title || 'Unilateral / Hold', side: 'L', secLeft: 30, total: 30, endTime: 0, running: false };
  renderUnilateralModal();
}
function setUniDuration(sec) {
  clearInterval(uniInterval);
  uniInterval = null;
  uniState = { ...uniState, side: 'L', secLeft: sec, total: sec, endTime: 0, running: false };
  renderUnilateralModal();
}
function renderUnilateralModal() {
  openModal(`
    <div class="p-6 text-center">
      <h3 class="text-lg font-extrabold mb-1">${escHtml(uniState.title)} — L/R Timer</h3>
      <p class="text-xs text-muted mb-4">Auto-switches from Left to Right with audio cue</p>
      <div class="flex justify-center gap-2 mb-4">
        ${[30, 45, 60].map(sec => `<button onclick="setUniDuration(${sec})" class="px-3 py-1.5 rounded-xl text-xs font-bold ${uniState.total === sec ? 'bg-cyan-500 text-slate-950' : 'surface-elevated'}">${sec}s / side</button>`).join('')}
      </div>
      <div id="uni-side-badge" class="inline-block px-4 py-1 rounded-full text-xs font-black uppercase mb-2 ${uniState.side === 'L' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-500/20 text-cyan-400'}">${uniState.side === 'L' ? 'LEFT SIDE' : 'RIGHT SIDE'}</div>
      <div id="uni-display" class="text-5xl font-black tabular-nums mb-5">${formatMMSS(uniState.secLeft)}</div>
      <div class="flex gap-3 mb-3">
        <button id="uni-btn" onclick="toggleUniTimer()" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">${uniState.running ? 'Pause' : 'Start'}</button>
        <button onclick="setUniDuration(uniState.total)" class="px-5 py-3 rounded-xl surface-elevated font-bold text-sm">Reset</button>
      </div>
      <button onclick="closeModal()" class="text-xs font-bold text-muted">Close</button>
    </div>
  `);
}
function tickUniTimer() {
  if (!uniState.running || !uniState.endTime) return;
  const left = Math.ceil((uniState.endTime - Date.now()) / 1000);
  const btn = document.getElementById('uni-btn');
  if (left <= 0) {
    if (uniState.side === 'L') {
      playBeep(1046);
      uniState.side = 'R';
      uniState.secLeft = uniState.total;
      uniState.endTime = Date.now() + uniState.total * 1000;
      const b = document.getElementById('uni-side-badge');
      if (b) {
        b.textContent = 'RIGHT SIDE';
        b.className = 'inline-block px-4 py-1 rounded-full text-xs font-black uppercase mb-2 bg-cyan-500/20 text-cyan-400';
      }
      showToast('Switch to RIGHT side!', 'cyan');
    } else {
      playBeep(880);
      clearInterval(uniInterval);
      uniInterval = null;
      uniState.running = false;
      uniState.secLeft = 0;
      uniState.endTime = 0;
      showToast('Both sides complete!');
      if (btn) btn.textContent = 'Done';
    }
  } else {
    uniState.secLeft = left;
  }
  const d = document.getElementById('uni-display');
  if (d) d.textContent = formatMMSS(Math.max(0, uniState.secLeft));
}
function toggleUniTimer() {
  if (uniState.secLeft <= 0) { setUniDuration(uniState.total); return; }
  uniState.running = !uniState.running;
  const btn = document.getElementById('uni-btn');
  if (btn) btn.textContent = uniState.running ? 'Pause' : 'Resume';
  if (uniState.running) {
    uniState.endTime = Date.now() + uniState.secLeft * 1000;
    clearInterval(uniInterval);
    uniInterval = setInterval(tickUniTimer, 250);
  } else {
    uniState.secLeft = Math.max(1, Math.ceil((uniState.endTime - Date.now()) / 1000));
    clearInterval(uniInterval);
    uniInterval = null;
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (state.activeWorkout) {
    const f = formatMMSS(Math.floor((Date.now() - state.activeWorkout.startedAt) / 1000));
    const h = document.getElementById('hud-elapsed'), p = document.getElementById('resume-timer-text');
    if (h) h.textContent = f; if (p) p.textContent = f;
    requestWakeLock();
  }
  if (restEndTime && !restPaused) tickRestTimer();
  if (uniState.running) tickUniTimer();
});

/* Upgraded Routine Editor (Reorder, Rep Range, Rest, Supersets, Duplicate, Custom Templates) */
function openRoutineEditor(routineId) {
  const existing = routineId ? state.routines.find(r => r.id === routineId) : null;
  window._editingRoutine = existing ? JSON.parse(JSON.stringify(existing)) : {
    id: 'r_' + Date.now(), folderId: 'my_routines', name: 'New Routine', days: [], estMinutes: 45, exercises: []
  };
  if (!Array.isArray(window._editingRoutine.days)) window._editingRoutine.days = [];
  renderRoutineEditorModal();
}
function syncEditingRoutineInputs() {
  const r = window._editingRoutine;
  if (!r) return;
  const nameEl = document.getElementById('re-name');
  const minsEl = document.getElementById('re-mins');
  if (nameEl) r.name = nameEl.value;
  if (minsEl) r.estMinutes = Math.max(5, parseInt(minsEl.value, 10) || 45);
}
function toggleEditingRoutineDay(day) {
  syncEditingRoutineInputs();
  const r = window._editingRoutine;
  if (r.days.includes(day)) r.days = r.days.filter(d => d !== day);
  else r.days.push(day);
  renderRoutineEditorModal();
}
function moveEditingExercise(idx, dir) {
  syncEditingRoutineInputs();
  const list = window._editingRoutine.exercises;
  const target = idx + dir;
  if (target < 0 || target >= list.length) return;
  const tmp = list[idx];
  list[idx] = list[target];
  list[target] = tmp;
  renderRoutineEditorModal();
}
function addEditingExercise() {
  syncEditingRoutineInputs();
  const exId = document.getElementById('re-add-ex').value;
  const ex = getExerciseById(exId);
  window._editingRoutine.exercises.push({
    exerciseId: exId,
    sets: 3,
    minReps: ex.isTimed ? 30 : 8,
    maxReps: ex.isTimed ? 60 : 12,
    rest: ex.defaultRest || 90,
    superset: null
  });
  renderRoutineEditorModal();
}
function duplicateEditingRoutine() {
  syncEditingRoutineInputs();
  const copy = JSON.parse(JSON.stringify(window._editingRoutine));
  copy.id = 'r_' + Date.now();
  copy.name = (copy.name.trim() || 'Routine') + ' (Copy)';
  state.routines.push(copy);
  saveState({ trackChange: true });
  closeModal();
  renderCurrentTab();
  showToast(`Duplicated as "${copy.name}"`);
}
function saveEditingAsTemplate() {
  syncEditingRoutineInputs();
  const ed = window._editingRoutine;
  if (!ed.exercises.length) { showToast('Add at least 1 exercise first', 'red'); return; }
  if (!Array.isArray(state.customTemplates)) state.customTemplates = [];
  state.customTemplates.unshift({
    id: 'ctpl_' + Date.now(),
    name: (ed.name || '').trim() || 'Custom Template',
    category: 'Custom',
    estMinutes: ed.estMinutes || 45,
    desc: `${ed.exercises.length} exercises · Created from Routine Editor`,
    exercises: JSON.parse(JSON.stringify(ed.exercises))
  });
  saveState({ trackChange: true, immediateCloud: true });
  createRecoverySnapshot(`Saved template: ${(ed.name || '').trim() || 'Custom'}`);
  showToast(`Saved "${(ed.name || '').trim() || 'Custom Template'}" to Templates!`);
}
async function deleteEditingRoutine(id) {
  const target = state.routines.find(x => x.id === id);
  await createRecoverySnapshot(`Before deleting routine: ${target ? target.name : 'Routine'}`);
  state.routines = state.routines.filter(x => x.id !== id);
  saveState({ trackChange: true, immediateCloud: true });
  closeModal();
  renderCurrentTab();
  showToast('Routine deleted (recovery snapshot saved)', 'red');
}
function saveEditingRoutine() {
  syncEditingRoutineInputs();
  const ed = window._editingRoutine;
  ed.name = (ed.name || '').trim() || 'Routine';
  ed.exercises.forEach(item => {
    item.sets = Math.max(1, parseInt(item.sets, 10) || 3);
    item.minReps = Math.max(1, parseInt(item.minReps, 10) || 8);
    item.maxReps = Math.max(item.minReps, parseInt(item.maxReps, 10) || 12);
    item.rest = Math.max(15, parseInt(item.rest, 10) || 90);
    if (!item.superset) delete item.superset;
  });
  const i = state.routines.findIndex(x => x.id === ed.id);
  if (i >= 0) state.routines[i] = ed; else state.routines.push(ed);
  saveState({ trackChange: true, immediateCloud: true }); closeModal(); renderCurrentTab();
  showToast('Routine saved');
}
function renderRoutineEditorModal() {
  const r = window._editingRoutine;
  const isExisting = state.routines.some(x => x.id === r.id);
  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-lg font-extrabold">${isExisting ? 'Edit Routine' : 'New Routine'}</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>
      <div class="grid grid-cols-[1fr_84px] gap-2 mb-3">
        <input id="re-name" value="${escHtml(r.name)}" placeholder="Routine Name" class="p-2.5 rounded-xl surface-elevated text-sm font-bold"/>
        <div class="relative">
          <input id="re-mins" type="number" min="5" max="180" value="${r.estMinutes || 45}" class="w-full p-2.5 pr-6 rounded-xl surface-elevated text-sm font-bold text-center"/>
          <span class="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted">m</span>
        </div>
      </div>
      <div class="mb-3">
        <div class="text-[10px] font-bold uppercase text-muted mb-1.5">Scheduled Days (empty = Any Day / Flexible)</div>
        <div class="flex flex-wrap gap-1.5">
          ${WEEK_DAYS.map(d => `<button type="button" onclick="toggleEditingRoutineDay('${d}')" class="px-2.5 py-1.5 rounded-lg text-xs font-extrabold ${r.days.includes(d) ? 'bg-emerald-500 text-slate-950' : 'surface-elevated text-muted'}">${d}</button>`).join('')}
        </div>
      </div>

      <div class="space-y-2 mb-3 max-h-60 overflow-y-auto pr-0.5">
        ${r.exercises.map((item, idx) => {
          const ex = getExerciseById(item.exerciseId);
          return `
          <div class="p-2.5 rounded-xl surface-elevated text-xs space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1 min-w-0">
                <div class="flex flex-col">
                  <button type="button" onclick="moveEditingExercise(${idx},-1)" ${idx === 0 ? 'disabled' : ''} class="text-[10px] leading-none px-1 ${idx === 0 ? 'opacity-25' : 'text-muted hover:text-emerald-400'}">▲</button>
                  <button type="button" onclick="moveEditingExercise(${idx},1)" ${idx === r.exercises.length - 1 ? 'disabled' : ''} class="text-[10px] leading-none px-1 ${idx === r.exercises.length - 1 ? 'opacity-25' : 'text-muted hover:text-emerald-400'}">▼</button>
                </div>
                <span class="font-extrabold truncate">${escHtml(ex.name)}</span>
              </div>
              <button type="button" onclick="syncEditingRoutineInputs(); window._editingRoutine.exercises.splice(${idx},1); renderRoutineEditorModal();" class="text-rose-400 px-1.5 font-bold shrink-0">✕</button>
            </div>
            <div class="grid grid-cols-5 gap-1.5 text-center">
              <div>
                <div class="text-[9px] uppercase text-muted font-bold mb-0.5">Sets</div>
                <input type="number" min="1" max="15" value="${item.sets}" onchange="window._editingRoutine.exercises[${idx}].sets=parseInt(this.value)||3" class="w-full p-1 rounded-lg bg-black/20 text-center font-bold"/>
              </div>
              <div>
                <div class="text-[9px] uppercase text-muted font-bold mb-0.5">Min ${ex.isTimed ? 's' : ''}</div>
                <input type="number" min="1" value="${item.minReps}" onchange="window._editingRoutine.exercises[${idx}].minReps=parseInt(this.value)||8" class="w-full p-1 rounded-lg bg-black/20 text-center font-bold"/>
              </div>
              <div>
                <div class="text-[9px] uppercase text-muted font-bold mb-0.5">Max ${ex.isTimed ? 's' : ''}</div>
                <input type="number" min="1" value="${item.maxReps}" onchange="window._editingRoutine.exercises[${idx}].maxReps=parseInt(this.value)||12" class="w-full p-1 rounded-lg bg-black/20 text-center font-bold"/>
              </div>
              <div>
                <div class="text-[9px] uppercase text-muted font-bold mb-0.5">Rest s</div>
                <input type="number" step="15" min="15" value="${item.rest || 90}" onchange="window._editingRoutine.exercises[${idx}].rest=parseInt(this.value)||90" class="w-full p-1 rounded-lg bg-black/20 text-center font-bold"/>
              </div>
              <div>
                <div class="text-[9px] uppercase text-muted font-bold mb-0.5">Superset</div>
                <select onchange="window._editingRoutine.exercises[${idx}].superset=this.value||null" class="w-full p-1 rounded-lg bg-black/20 text-center font-bold">
                  <option value="" ${!item.superset ? 'selected' : ''}>—</option>
                  ${['A', 'B', 'C', 'D'].map(t => `<option value="${t}" ${item.superset === t ? 'selected' : ''}>SS-${t}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>`;
        }).join('') || `<div class="text-center py-4 text-xs text-muted surface-elevated rounded-xl">No exercises yet. Pick one below to add.</div>`}
      </div>

      <div class="flex gap-2 mb-3">
        <select id="re-add-ex" class="flex-1 p-2.5 rounded-xl surface-elevated text-xs font-semibold">${state.exercises.map(e => `<option value="${escJs(e.id)}">${escHtml(e.name)}</option>`).join('')}</select>
        <button type="button" onclick="addEditingExercise()" class="px-3.5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-extrabold text-xs">+ Add</button>
      </div>

      <div class="flex flex-wrap gap-2 mb-3">
        <button type="button" onclick="saveEditingAsTemplate()" class="flex-1 py-2 rounded-xl surface-elevated text-xs font-bold text-cyan-400">★ Save as Template</button>
        ${isExisting ? `<button type="button" onclick="duplicateEditingRoutine()" class="flex-1 py-2 rounded-xl surface-elevated text-xs font-bold">Duplicate</button>` : ''}
      </div>

      <div class="flex gap-2">
        ${isExisting ? `<button type="button" onclick="deleteEditingRoutine('${escJs(r.id)}')" class="px-4 py-3 rounded-xl bg-rose-500/20 text-rose-400 font-bold text-xs">Delete</button>` : ''}
        <button type="button" onclick="saveEditingRoutine()" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Save Routine</button>
      </div>
    </div>
  `);
}
