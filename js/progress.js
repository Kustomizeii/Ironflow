/*************************************************************************
 * 13. TAB 4: PROGRESS (RECOVERY BODY MAP, STRENGTH SCORE, CHARTS, BODY & PHOTOS)
 *************************************************************************/
function renderProgressTab(container) {
  const rec = computeMuscleRecovery();
  const str = computeStrengthScores();
  const dashOffset = 251.2 - (251.2 * Math.min(100, str.overall)) / 100;
  const latest = state.bodyMetrics[state.bodyMetrics.length - 1];
  const metricDefs = [
    ['weight', 'Weight', unitLabel()], ['bodyFat', 'Body Fat', '%'], ['waist', 'Waist', 'cm'],
    ['chest', 'Chest', 'cm'], ['leftArm', 'L Arm', 'cm'], ['rightArm', 'R Arm', 'cm'], ['thighs', 'Thighs', 'cm']
  ];

  const prCards = state.exercises.map(ex => {
    const pr = getExercisePRs(ex.id);
    if (pr.bestWeight > 0) {
      return `<div class="surface-elevated rounded-xl p-3 flex items-center justify-between">
        <div class="min-w-0"><div class="font-bold text-xs truncate">${escHtml(ex.name)}</div><div class="text-[11px] text-muted">1RM: <b class="text-cyan-400">${displayWeight(pr.best1RM)} ${unitLabel()}</b></div></div>
        <div class="text-sm font-black text-emerald-400 shrink-0">${displayWeight(pr.bestWeight)} ${unitLabel()}</div>
      </div>`;
    }
    if (isBodyweightOrTimed(ex) && pr.bestReps > 0) {
      return `<div class="surface-elevated rounded-xl p-3 flex items-center justify-between">
        <div class="min-w-0"><div class="font-bold text-xs truncate">${escHtml(ex.name)}</div><div class="text-[11px] text-muted">${ex.isTimed ? 'Best Hold / Interval' : 'Bodyweight Best'}</div></div>
        <div class="text-sm font-black text-emerald-400 shrink-0">${pr.bestReps} ${ex.isTimed ? 'sec' : 'reps'}</div>
      </div>`;
    }
    return '';
  }).filter(Boolean).join('');

  container.innerHTML = `
    <div class="animate-fade-in space-y-4">
      <!-- Interactive Muscle Recovery Body Map -->
      <div class="surface-card rounded-2xl p-4">
        <div class="flex items-center justify-between mb-2">
          <div><h3 class="text-base font-extrabold flex items-center">Muscle Recovery Body Map ${infoBtn('recovery')}</h3><p class="text-[11px] text-muted">Tap any muscle to override soreness</p></div>
          <span class="text-sm font-black ${getRecoveryColor(rec.overall).text}">${rec.overall}% Ready</span>
        </div>
        <div class="surface-elevated rounded-2xl p-2 mb-3">${renderMuscleMapSVG([], [], rec.muscles)}</div>
        <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          ${ALL_MUSCLES.map(m => {
            const ms = rec.muscles[m], st = getRecoveryColor(ms.score);
            return `<button onclick="openSorenessModal('${m}')" class="px-2.5 py-1 rounded-xl border ${st.bg} shrink-0 text-[11px] font-bold">${m} <span class="${st.text} font-black">${ms.score}%</span></button>`;
          }).join('')}
        </div>
      </div>

      <!-- Strength Score Gauge -->
      <div class="surface-card rounded-2xl p-4">
        <div class="flex items-center justify-between mb-3">
          <div><h3 class="text-base font-extrabold flex items-center">Overall Strength Score ${infoBtn('strength_score')}</h3><p class="text-[11px] text-muted">Normalized to ${displayWeight(str.bw)} ${unitLabel()} body weight</p></div>
          <span class="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-black">${str.tier}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-4 items-center">
          <div class="flex flex-col items-center">
            <svg viewBox="0 0 100 100" class="w-32 h-32">
              <circle cx="50" cy="50" r="40" fill="none" stroke="var(--bg-elevated)" stroke-width="10"/>
              <circle cx="50" cy="50" r="40" fill="none" stroke="#10B981" stroke-width="10" stroke-linecap="round" stroke-dasharray="251.2" stroke-dashoffset="${dashOffset}" transform="rotate(-90 50 50)"/>
              <text x="50" y="54" text-anchor="middle" fill="currentColor" font-size="22" font-weight="900">${str.overall}</text>
            </svg>
          </div>
          <div class="grid grid-cols-2 gap-2">
            ${ALL_MUSCLES.map(m => `<div class="surface-elevated rounded-xl p-2"><div class="flex justify-between text-[11px] font-bold mb-1"><span>${m}</span><span class="text-cyan-400">${str.muscleScores[m] || 0}</span></div><div class="h-1.5 bg-black/30 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-emerald-500 to-cyan-400" style="width:${Math.min(100, str.muscleScores[m] || 0)}%"></div></div></div>`).join('')}
          </div>
        </div>
      </div>

      <!-- Exercise Progression Chart -->
      <div class="surface-card rounded-2xl p-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h3 class="text-base font-extrabold">Exercise Progression</h3>
          <select onchange="progressChartExerciseId=this.value; renderCurrentTab();" class="p-2 rounded-xl surface-elevated text-xs font-bold">
            ${state.exercises.map(e => `<option value="${e.id}" ${e.id === progressChartExerciseId ? 'selected' : ''}>${e.name}</option>`).join('')}
          </select>
        </div>
        <div class="flex gap-1.5 mb-3 items-center flex-wrap">
          ${[['1rm', 'Est. 1RM'], ['weight', 'Max Weight'], ['volume', 'Volume']].map(([k, l]) => `<button onclick="progressChartMetric='${k}'; renderCurrentTab();" class="px-3 py-1 rounded-lg text-xs font-bold ${progressChartMetric === k ? 'bg-emerald-500 text-slate-950' : 'surface-elevated text-muted'}">${l}</button>`).join('')}
          ${infoBtn('1rm')}
        </div>
        <div class="h-44"><canvas id="chart-progression"></canvas></div>
      </div>

      <!-- Session Volume Chart -->
      <div class="surface-card rounded-2xl p-4">
        <h3 class="text-base font-extrabold mb-3">Session Volume (${unitLabel()})</h3>
        <div class="h-36"><canvas id="chart-volume"></canvas></div>
      </div>

      <!-- PR Trophy Room -->
      <div class="surface-card rounded-2xl p-4">
        <h3 class="text-base font-extrabold mb-3 flex items-center">🏆 PR Trophy Room ${infoBtn('pr')}</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${prCards || `<p class="text-xs text-muted col-span-full text-center py-4">Complete workouts to unlock PRs.</p>`}</div>
      </div>

      <!-- Body Measurements & Progress Photos -->
      <div class="surface-card rounded-2xl p-4">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-base font-extrabold">Body Measurements</h3>
          <button onclick="openLogMetricModal()" class="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">+ Log</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          ${metricDefs.map(([k, lbl, u]) => {
            const raw = latest ? latest[k] : '';
            const val = k === 'weight' && raw ? displayWeight(raw) : raw;
            return `<button onclick="bodyChartMetric='${k}'; renderCurrentTab();" class="p-2.5 rounded-xl text-left border ${bodyChartMetric === k ? 'bg-cyan-500/15 border-cyan-500/40' : 'surface-elevated border-transparent'}">
              <div class="text-[10px] font-bold text-muted uppercase">${lbl}</div>
              <div class="text-base font-black mt-0.5">${val || '—'} <span class="text-[10px] font-semibold text-muted">${val ? u : ''}</span></div>
            </button>`;
          }).join('')}
        </div>
        ${state.bodyMetrics.length ? `<div class="h-36"><canvas id="chart-bodyweight"></canvas></div>` : ''}
      </div>

      <div class="surface-card rounded-2xl p-4">
        <div class="flex items-center justify-between mb-3">
          <div><h3 class="text-base font-extrabold">Progress Photos</h3><p class="text-[11px] text-muted">Saved privately on your device</p></div>
          <div class="flex gap-1.5">
            ${photoCache.length >= 2 ? `<button onclick="openComparePhotosModal()" class="px-3 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-extrabold text-xs">Compare</button>` : ''}
            <button onclick="openAddPhotoModal()" class="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">+ Photo</button>
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          ${photoCache.map(ph => `
            <div class="surface-elevated rounded-xl overflow-hidden relative">
              <img src="${ph.dataUrl}" class="w-full h-36 object-cover"/>
              <div class="p-2 text-[11px]"><div class="flex justify-between font-bold"><span>${ph.pose}</span><span class="text-emerald-400">${ph.weight ? displayWeight(ph.weight) + unitLabel() : ''}</span></div><div class="text-[10px] text-muted">${formatDateShort(ph.dateISO)}</div></div>
              <button onclick="removeProgressPhoto('${ph.id}')" class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-rose-400 text-xs font-bold">✕</button>
            </div>
          `).join('') || `<div class="col-span-full text-center py-4 text-xs text-muted">No progress photos yet.</div>`}
        </div>
      </div>
    </div>
  `;
  initProgressCharts();
  initBodyChart();
}

function openLogMetricModal() {
  openModal(`
    <div class="p-6 overflow-y-auto">
      <h3 class="text-lg font-extrabold mb-3">Log Body Measurements</h3>
      <div class="grid grid-cols-2 gap-2.5 mb-5">
        <input id="bm-weight" type="number" step="0.1" placeholder="Weight (${unitLabel()})" class="p-2.5 rounded-xl surface-elevated text-sm font-bold"/>
        <input id="bm-bf" type="number" step="0.1" placeholder="Body Fat %" class="p-2.5 rounded-xl surface-elevated text-sm font-bold"/>
        <input id="bm-waist" type="number" step="0.5" placeholder="Waist (cm)" class="p-2.5 rounded-xl surface-elevated text-xs"/>
        <input id="bm-chest" type="number" step="0.5" placeholder="Chest (cm)" class="p-2.5 rounded-xl surface-elevated text-xs"/>
        <input id="bm-larm" type="number" step="0.5" placeholder="Left Arm (cm)" class="p-2.5 rounded-xl surface-elevated text-xs"/>
        <input id="bm-rarm" type="number" step="0.5" placeholder="Right Arm (cm)" class="p-2.5 rounded-xl surface-elevated text-xs"/>
        <input id="bm-thighs" type="number" step="0.5" placeholder="Thighs (cm)" class="col-span-2 p-2.5 rounded-xl surface-elevated text-xs"/>
      </div>
      <div class="flex gap-3">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl surface-elevated font-bold text-sm">Cancel</button>
        <button onclick="saveBodyMetric()" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Save</button>
      </div>
    </div>
  `);
}

function saveBodyMetric() {
  const w = document.getElementById('bm-weight').value;
  state.bodyMetrics.push({
    id: 'bm_' + Date.now(), dateISO: new Date().toISOString(),
    weight: w ? toKg(w) : '', bodyFat: document.getElementById('bm-bf').value || '',
    waist: document.getElementById('bm-waist').value || '', chest: document.getElementById('bm-chest').value || '',
    leftArm: document.getElementById('bm-larm').value || '', rightArm: document.getElementById('bm-rarm').value || '',
    thighs: document.getElementById('bm-thighs').value || ''
  });
  saveState({ trackChange: true }); closeModal(); renderCurrentTab(); showToast('Measurements logged');
}

function openAddPhotoModal() {
  const latestW = state.bodyMetrics.length ? displayWeight(state.bodyMetrics[state.bodyMetrics.length - 1].weight) : '';
  openModal(`
    <div class="p-6">
      <h3 class="text-lg font-extrabold mb-3">Add Progress Photo</h3>
      <div class="space-y-3 mb-4">
        <input id="ph-file" type="file" accept="image/*" class="w-full text-xs surface-elevated p-2.5 rounded-xl"/>
        <div class="grid grid-cols-2 gap-2">
          <select id="ph-pose" class="p-2.5 rounded-xl surface-elevated text-xs font-bold"><option>Front</option><option>Side</option><option>Back</option></select>
          <input id="ph-weight" type="number" step="0.1" value="${latestW}" placeholder="Weight (${unitLabel()})" class="p-2.5 rounded-xl surface-elevated text-xs font-bold"/>
        </div>
      </div>
      <div class="flex gap-3">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl surface-elevated font-bold text-sm">Cancel</button>
        <button onclick="processAndSavePhoto()" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Save Photo</button>
      </div>
    </div>
  `);
}

function processAndSavePhoto() {
  const file = document.getElementById('ph-file').files[0];
  if (!file) return showToast('Select a photo first', 'red');
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      const maxDim = 900;
      let w = img.width, h = img.height;
      if (w > h && w > maxDim) { h *= maxDim / w; w = maxDim; }
      else if (h > maxDim) { w *= maxDim / h; h = maxDim; }
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const wVal = document.getElementById('ph-weight').value;
      await savePhotoRecord({
        id: 'ph_' + Date.now(), dateISO: new Date().toISOString(),
        pose: document.getElementById('ph-pose').value,
        weight: wVal ? toKg(wVal) : '', dataUrl: canvas.toDataURL('image/jpeg', 0.72)
      });
      await loadAllPhotos();
      closeModal(); renderCurrentTab(); showToast('Progress photo saved!');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

async function removeProgressPhoto(id) {
  await deletePhotoRecord(id); await loadAllPhotos(); renderCurrentTab(); showToast('Photo removed', 'red');
}

function openComparePhotosModal() {
  if (photoCache.length < 2) return;
  const p1 = photoCache[photoCache.length - 1], p2 = photoCache[0];
  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-center justify-between mb-3"><h3 class="text-lg font-extrabold">Before vs. After</h3><button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button></div>
      <div class="grid grid-cols-2 gap-3 mb-3">
        <select id="cmp-a" onchange="updateCompareImgs()" class="p-2 rounded-xl surface-elevated text-xs font-bold">${photoCache.map(p => `<option value="${p.id}" ${p.id === p1.id ? 'selected' : ''}>${formatDateShort(p.dateISO)} (${p.pose})</option>`).join('')}</select>
        <select id="cmp-b" onchange="updateCompareImgs()" class="p-2 rounded-xl surface-elevated text-xs font-bold">${photoCache.map(p => `<option value="${p.id}" ${p.id === p2.id ? 'selected' : ''}>${formatDateShort(p.dateISO)} (${p.pose})</option>`).join('')}</select>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><img id="cmp-img-a" src="${p1.dataUrl}" class="w-full h-64 object-cover rounded-xl"/><div id="cmp-lbl-a" class="text-center text-xs font-bold mt-1.5 text-muted">${formatDateShort(p1.dateISO)}</div></div>
        <div><img id="cmp-img-b" src="${p2.dataUrl}" class="w-full h-64 object-cover rounded-xl"/><div id="cmp-lbl-b" class="text-center text-xs font-bold mt-1.5 text-emerald-400">${formatDateShort(p2.dateISO)}</div></div>
      </div>
    </div>
  `);
}
function updateCompareImgs() {
  const a = photoCache.find(p => p.id === document.getElementById('cmp-a').value);
  const b = photoCache.find(p => p.id === document.getElementById('cmp-b').value);
  if (a) { document.getElementById('cmp-img-a').src = a.dataUrl; document.getElementById('cmp-lbl-a').textContent = formatDateShort(a.dateISO); }
  if (b) { document.getElementById('cmp-img-b').src = b.dataUrl; document.getElementById('cmp-lbl-b').textContent = formatDateShort(b.dateISO); }
}

function initProgressCharts() {
  const tc = state.settings.theme === 'light' ? '#475569' : '#94A3B8';
  const gc = state.settings.theme === 'light' ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.06)';
  const pts = [];
  state.history.forEach(h => {
    const ex = h.exercises.find(e => e.exerciseId === progressChartExerciseId);
    if (!ex) return;
    let maxW = 0, max1 = 0, vol = 0;
    ex.sets.forEach(s => {
      if (!s.done || s.type === 'W') return;
      const w = Number(s.weight) || 0, r = Number(s.reps) || 0;
      if (w > maxW) maxW = w;
      const e1 = calcEpley1RM(w, r); if (e1 > max1) max1 = e1;
      vol += w * r;
    });
    pts.push({ l: formatDateShort(h.dateISO), v: progressChartMetric === '1rm' ? displayWeight(max1) : progressChartMetric === 'weight' ? displayWeight(maxW) : displayWeight(vol) });
  });
  const c1 = document.getElementById('chart-progression');
  if (c1) chartInstances.p = new Chart(c1, {
    type: 'line', data: { labels: pts.length ? pts.map(x => x.l) : ['No Data'], datasets: [{ data: pts.length ? pts.map(x => x.v) : [0], borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.15)', fill: true, tension: 0.35 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: tc, font: { size: 10 } }, grid: { display: false } }, y: { ticks: { color: tc, font: { size: 10 } }, grid: { color: gc } } } }
  });
  const rec = state.history.slice(-10);
  const c2 = document.getElementById('chart-volume');
  if (c2) chartInstances.v = new Chart(c2, {
    type: 'bar', data: { labels: rec.length ? rec.map(h => formatDateShort(h.dateISO)) : ['No Data'], datasets: [{ data: rec.length ? rec.map(h => displayWeight(h.totalVolume)) : [0], backgroundColor: '#06B6D4', borderRadius: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: tc, font: { size: 10 } }, grid: { display: false } }, y: { ticks: { color: tc, font: { size: 10 } }, grid: { color: gc } } } }
  });
}

function initBodyChart() {
  const c = document.getElementById('chart-bodyweight');
  if (!c || !state.bodyMetrics.length) return;
  const tc = state.settings.theme === 'light' ? '#475569' : '#94A3B8';
  const gc = state.settings.theme === 'light' ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.06)';
  const pts = state.bodyMetrics.filter(m => m[bodyChartMetric] !== '' && m[bodyChartMetric] !== undefined);
  chartInstances.bw = new Chart(c, {
    type: 'line',
    data: { labels: pts.map(m => formatDateShort(m.dateISO)), datasets: [{ data: pts.map(m => bodyChartMetric === 'weight' ? displayWeight(m.weight) : Number(m[bodyChartMetric])), borderColor: '#06B6D4', backgroundColor: 'rgba(6,182,212,0.15)', fill: true, tension: 0.3 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: tc, font: { size: 10 } }, grid: { display: false } }, y: { ticks: { color: tc, font: { size: 10 } }, grid: { color: gc } } } }
  });
}
