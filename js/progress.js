/*************************************************************************
 * 13. TAB 4: PROGRESS (RECOVERY BODY MAP, STRENGTH SCORE, CHARTS, BODY & PHOTOS)
 *************************************************************************/
function renderProgressTab(container) {
  const rec = computeMuscleRecovery();
  const str = computeStrengthScores();
  const dashOffset = 251.2 - (251.2 * Math.min(100, str.overall)) / 100;
  const smart = computeSmartBodyAnalytics();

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

      <!-- Smart Body Analytics (Height, BMI, RMR, TDEE, Protein, FFMI, WHtR, Symmetry) -->
      ${renderSmartBodyAnalyticsCard(smart)}

      <!-- Weight & Muscle Measurements Tracker -->
      ${renderBodyMeasurementsCard(smart)}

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

function renderSmartBodyAnalyticsCard(smart) {
  const missingSetup = !smart.heightCm || !smart.weightKg;
  const actLabels = { sedentary: 'Sedentary', light: 'Light (1–3d)', moderate: 'Moderate (3–5d)', active: 'Active (6–7d)', very_active: 'Very Active' };

  const setupBanner = !missingSetup ? '' : (smart.heightCm && !smart.weightKg ? `
        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 mb-3 flex items-center justify-between gap-2">
          <span>Profile saved! Log your <b>current weight</b> to unlock BMI, RMR, daily calories &amp; protein targets.</span>
          <button onclick="openQuickWeightModal()" class="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-[11px] shrink-0">+ Log Weight</button>
        </div>
      ` : `
        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 mb-3 flex items-center justify-between gap-2">
          <span>Add your <b>height, age &amp; current weight</b> to unlock BMI, RMR, daily calories, protein targets, and FFMI.</span>
          <button onclick="openBodyProfileModal()" class="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-[11px] shrink-0">Set Up</button>
        </div>
      `);

  return `
    <div class="surface-card rounded-2xl p-4">
      <div class="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 class="text-base font-extrabold">Body Profile &amp; Smart Metrics</h3>
          <p class="text-[11px] text-muted">
            ${smart.weightKg ? `Weight: <b class="text-cyan-400">${displayWeight(smart.weightKg)} ${unitLabel()}</b> · ` : ''}Height: <b class="text-emerald-400">${formatHeightDisplay(smart.heightCm)}</b>
            ${smart.age ? ` · Age: <b>${smart.age}</b>` : ''}
            ${smart.heightCm ? ` · ${smart.sex === 'female' ? 'Female' : 'Male'} · ${actLabels[smart.activity] || 'Moderate'}` : ''}
          </p>
        </div>
        <button onclick="openBodyProfileModal()" class="px-3 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/35 font-extrabold text-xs shrink-0">${smart.heightCm ? 'Edit Profile' : '+ Set Up'}</button>
      </div>

      ${setupBanner}

      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        <!-- BMI -->
        <div class="surface-elevated rounded-xl p-3">
          <div class="text-[10px] font-bold uppercase text-muted flex items-center">BMI ${infoBtn('bmi')}</div>
          <div class="text-lg font-black mt-0.5 ${smart.bmiColor}">${smart.bmi ?? '—'}</div>
          <div class="text-[10px] text-muted truncate">${smart.bmiCat || 'Add height & weight'}</div>
        </div>

        <!-- RMR -->
        <div class="surface-elevated rounded-xl p-3">
          <div class="text-[10px] font-bold uppercase text-muted flex items-center">RMR ${infoBtn('rmr')}</div>
          <div class="text-lg font-black mt-0.5 text-cyan-400">${smart.rmr ? smart.rmr.toLocaleString() : '—'} <span class="text-[10px] font-semibold text-muted">${smart.rmr ? 'kcal' : ''}</span></div>
          <div class="text-[10px] text-muted truncate">${smart.rmrFormula || 'Add age & height'}</div>
        </div>

        <!-- TDEE -->
        <div class="surface-elevated rounded-xl p-3">
          <div class="text-[10px] font-bold uppercase text-muted flex items-center">TDEE / Maint. ${infoBtn('tdee')}</div>
          <div class="text-lg font-black mt-0.5 text-emerald-400">${smart.tdee ? smart.tdee.toLocaleString() : '—'} <span class="text-[10px] font-semibold text-muted">${smart.tdee ? 'kcal' : ''}</span></div>
          <div class="text-[10px] text-muted truncate">${smart.tdee ? `Cut ${smart.cutKcal} · Bulk ${smart.bulkKcal}` : 'Daily calories'}</div>
        </div>

        <!-- Daily Protein -->
        <div class="surface-elevated rounded-xl p-3">
          <div class="text-[10px] font-bold uppercase text-muted flex items-center">Protein / Day ${infoBtn('protein')}</div>
          <div class="text-lg font-black mt-0.5">${smart.proteinMin ? `${smart.proteinMin}–${smart.proteinMax}` : '—'} <span class="text-[10px] font-semibold text-muted">${smart.proteinMin ? 'g' : ''}</span></div>
          <div class="text-[10px] text-muted truncate">${smart.lbmKg ? 'Based on lean mass' : 'Strength target'}</div>
        </div>

        <!-- Lean Mass & FFMI -->
        <div class="surface-elevated rounded-xl p-3">
          <div class="text-[10px] font-bold uppercase text-muted flex items-center">Lean Mass / FFMI ${infoBtn('ffmi')}</div>
          <div class="text-lg font-black mt-0.5 text-emerald-400">${smart.lbmKg ? `${displayWeight(smart.lbmKg)} ${unitLabel()}` : '—'}</div>
          <div class="text-[10px] text-muted truncate">${smart.ffmi ? `FFMI ${smart.ffmi} · ${smart.ffmiTier}` : 'Log BF% or Neck+Waist'}</div>
        </div>

        <!-- Waist-to-Height Ratio -->
        <div class="surface-elevated rounded-xl p-3">
          <div class="text-[10px] font-bold uppercase text-muted flex items-center">Waist / Height ${infoBtn('whtr')}</div>
          <div class="text-lg font-black mt-0.5 ${smart.whtrColor}">${smart.whtr ?? '—'}</div>
          <div class="text-[10px] text-muted truncate">${smart.whtrCat ? `${smart.whtrCat} (Goal < 0.50)` : 'Log waist & height'}</div>
        </div>
      </div>

      ${smart.effectiveBf ? `
        <div class="surface-elevated rounded-xl px-3 py-2 mb-2.5 flex items-center justify-between text-xs">
          <span class="text-muted flex items-center">Body Composition (${smart.bfSource}) ${infoBtn('navy_bf')}</span>
          <span class="font-extrabold">BF <b class="text-amber-400">${smart.effectiveBf}%</b> · Fat <b>${displayWeight(smart.fatMassKg)} ${unitLabel()}</b></span>
        </div>
      ` : ''}

      ${smart.goalProgress ? `
        <div class="surface-elevated rounded-xl p-3 mb-2.5">
          <div class="flex items-center justify-between text-xs font-bold mb-1.5">
            <span>Goal Weight: <b class="text-emerald-400">${displayWeight(smart.goalProgress.goalWeightKg)} ${unitLabel()}</b></span>
            <span class="text-muted">${smart.goalProgress.remainingKg === 0 ? 'Goal Reached! 🎉' : `${smart.goalProgress.remainingKg > 0 ? '+' : ''}${displayWeight(smart.goalProgress.remainingKg)} ${unitLabel()} to go`}</span>
          </div>
          <div class="h-2 bg-black/30 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all" style="width:${smart.goalProgress.pct}%"></div>
          </div>
        </div>
      ` : ''}

      ${smart.symmetry.length ? `
        <div class="surface-elevated rounded-xl p-3">
          <div class="text-[10px] font-extrabold uppercase text-muted mb-1.5 flex items-center">Left / Right Muscle Symmetry ${infoBtn('symmetry')}</div>
          <div class="grid grid-cols-2 gap-1.5 text-[11px]">
            ${smart.symmetry.map(s => `
              <div class="flex items-center justify-between px-2 py-1 rounded-lg bg-black/15">
                <span class="font-bold">${s.label}</span>
                <span class="${s.balanced ? 'text-emerald-400' : 'text-amber-400'} font-extrabold">${s.dominant === 'Even' ? 'Even ✓' : `${s.dominant}${displayLen(Math.abs(s.diffCm))}${lenUnitLabel()}`}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderBodyMeasurementsCard(smart) {
  const groups = ['All', 'Core', 'Upper', 'Lower'];
  const visibleDefs = BODY_METRIC_DEFS.filter(d => bodyMeasureGroup === 'All' || d.group === bodyMeasureGroup);
  const activeDef = BODY_METRIC_DEFS.find(d => d.key === bodyChartMetric) || BODY_METRIC_DEFS[0];
  const recentEntries = [...state.bodyMetrics].reverse().slice(0, 8);

  return `
    <div class="surface-card rounded-2xl p-4">
      <div class="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 class="text-base font-extrabold">Weight &amp; Muscle Measurements</h3>
          <p class="text-[11px] text-muted">Tap any tile to graph its trend (${unitLabel()} &amp; ${lenUnitLabel()})</p>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button onclick="openQuickWeightModal()" class="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/35 font-extrabold text-xs">+ Weight</button>
          <button onclick="openLogMetricModal()" class="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">+ Measure</button>
        </div>
      </div>

      <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-3">
        ${groups.map(g => `
          <button onclick="bodyMeasureGroup='${g}'; renderCurrentTab();" class="px-3 py-1 rounded-full text-xs font-extrabold shrink-0 ${bodyMeasureGroup === g ? 'bg-emerald-500 text-slate-950' : 'surface-elevated text-muted'}">${g}</button>
        `).join('')}
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        ${visibleDefs.map(d => {
          const raw = getLatestMetricValue(d.key);
          const deltaRaw = getMetricDelta(d.key);
          const unit = d.type === 'weight' ? unitLabel() : d.type === 'pct' ? '%' : lenUnitLabel();
          const val = raw !== null ? (d.type === 'weight' ? displayWeight(raw) : d.type === 'len' ? displayLen(raw) : +raw.toFixed(1)) : '';
          let deltaHtml = '';
          if (deltaRaw !== null && deltaRaw !== 0) {
            const dDisp = d.type === 'weight' ? displayWeight(Math.abs(deltaRaw)) : d.type === 'len' ? displayLen(Math.abs(deltaRaw)) : +Math.abs(deltaRaw).toFixed(1);
            const sign = deltaRaw > 0 ? '+' : '−';
            const dColor = d.key === 'waist' || d.key === 'bodyFat'
              ? (deltaRaw < 0 ? 'text-emerald-400' : 'text-amber-400')
              : (deltaRaw > 0 ? 'text-emerald-400' : 'text-cyan-400');
            deltaHtml = `<span class="text-[10px] font-extrabold ${dColor}">${sign}${dDisp}</span>`;
          }
          return `
            <button onclick="bodyChartMetric='${d.key}'; renderCurrentTab();" class="p-2.5 rounded-xl text-left border transition ${bodyChartMetric === d.key ? 'bg-cyan-500/15 border-cyan-500/40' : 'surface-elevated border-transparent hover:border-white/15'}">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[10px] font-bold text-muted uppercase truncate">${d.label}</span>
                ${deltaHtml}
              </div>
              <div class="text-base font-black mt-0.5 tabular-nums">${val !== '' ? val : '—'} <span class="text-[10px] font-semibold text-muted">${val !== '' ? unit : ''}</span></div>
            </button>
          `;
        }).join('')}
      </div>

      ${state.bodyMetrics.length ? `
        <div class="mb-3">
          <div class="text-[11px] font-bold text-cyan-400 mb-1.5">${activeDef.label} Trend (${activeDef.type === 'weight' ? unitLabel() : activeDef.type === 'pct' ? '%' : lenUnitLabel()})</div>
          <div class="h-36"><canvas id="chart-bodyweight"></canvas></div>
        </div>
      ` : ''}

      ${recentEntries.length ? `
        <details class="surface-elevated rounded-xl p-3">
          <summary class="list-none cursor-pointer flex items-center justify-between text-xs font-extrabold">
            <span>Recent Check-Ins (${state.bodyMetrics.length})</span>
            <span class="text-muted">▼</span>
          </summary>
          <div class="mt-2.5 pt-2.5 border-t border-white/10 space-y-2 max-h-48 overflow-y-auto">
            ${recentEntries.map(entry => {
              const pills = BODY_METRIC_DEFS.map(d => {
                const v = getMetricRawFromEntry(entry, d.key);
                if (v === '' || !v) return '';
                const disp = d.type === 'weight' ? `${displayWeight(v)}${unitLabel()}` : d.type === 'len' ? `${displayLen(v)}${lenUnitLabel()}` : `${v}%`;
                return `<span class="px-1.5 py-0.5 rounded bg-black/20 text-[10px]">${d.label}: <b>${disp}</b></span>`;
              }).filter(Boolean).join('');
              return `
                <div class="flex items-start justify-between gap-2 text-xs pb-2 border-b border-white/5 last:border-0 last:pb-0">
                  <div class="min-w-0">
                    <div class="text-[10px] font-bold text-emerald-400 mb-1">${formatDateShort(entry.dateISO)}</div>
                    <div class="flex flex-wrap gap-1">${pills || '<span class="text-muted text-[10px]">Empty log</span>'}</div>
                  </div>
                  <button onclick="deleteBodyMetricEntry('${escJs(entry.id)}')" class="text-rose-400 text-xs font-bold px-1.5 shrink-0" title="Delete check-in">✕</button>
                </div>
              `;
            }).join('')}
          </div>
        </details>
      ` : ''}
    </div>
  `;
}

function openBodyProfileModal() {
  const bp = state.bodyProfile || {};
  const isImp = state.settings.unit === 'lbs';
  const totalIn = bp.heightCm ? Math.round(Number(bp.heightCm) / 2.54) : 0;
  const ftVal = totalIn ? Math.floor(totalIn / 12) : '';
  const inVal = totalIn ? (totalIn % 12) : '';
  const latestW = getLatestMetricValue('weight');
  const currentWDisp = latestW ? displayWeight(latestW) : '';
  const goalDisp = bp.goalWeightKg ? displayWeight(bp.goalWeightKg) : '';

  openModal(`
    <div class="p-6 overflow-y-auto">
      <div class="flex items-center justify-between mb-3">
        <div>
          <h3 class="text-lg font-black">Body Profile</h3>
          <p class="text-xs text-muted">Used to calculate BMI, RMR, TDEE, Protein &amp; FFMI</p>
        </div>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>

      <div class="space-y-3 mb-5">
        ${isImp ? `
          <div>
            <label class="text-[10px] font-extrabold uppercase text-muted block mb-1">Height (ft / in)</label>
            <div class="grid grid-cols-2 gap-2">
              <input id="bp-ft" type="number" min="3" max="8" value="${ftVal}" placeholder="Feet (e.g. 5)" class="p-2.5 rounded-xl surface-elevated text-sm font-bold"/>
              <input id="bp-in" type="number" min="0" max="11" value="${inVal}" placeholder="Inches (e.g. 11)" class="p-2.5 rounded-xl surface-elevated text-sm font-bold"/>
            </div>
          </div>
        ` : `
          <div>
            <label for="bp-height-cm" class="text-[10px] font-extrabold uppercase text-muted block mb-1">Height (cm)</label>
            <input id="bp-height-cm" type="number" step="0.5" min="100" max="250" value="${bp.heightCm || ''}" placeholder="e.g. 180" class="w-full p-2.5 rounded-xl surface-elevated text-sm font-bold"/>
          </div>
        `}

        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="bp-age" class="text-[10px] font-extrabold uppercase text-muted block mb-1">Age (years)</label>
            <input id="bp-age" type="number" min="13" max="100" value="${bp.age || ''}" placeholder="e.g. 33" class="w-full p-2.5 rounded-xl surface-elevated text-sm font-bold"/>
          </div>
          <div>
            <label for="bp-sex" class="text-[10px] font-extrabold uppercase text-muted block mb-1">Biological Sex (for RMR/Navy)</label>
            <select id="bp-sex" class="w-full p-2.5 rounded-xl surface-elevated text-sm font-bold">
              <option value="male" ${bp.sex !== 'female' ? 'selected' : ''}>Male</option>
              <option value="female" ${bp.sex === 'female' ? 'selected' : ''}>Female</option>
            </select>
          </div>
        </div>

        <div>
          <label for="bp-activity" class="text-[10px] font-extrabold uppercase text-muted block mb-1">Activity Level (for TDEE)</label>
          <select id="bp-activity" class="w-full p-2.5 rounded-xl surface-elevated text-xs font-bold">
            <option value="sedentary" ${bp.activityLevel === 'sedentary' ? 'selected' : ''}>Sedentary (Desk job, minimal exercise)</option>
            <option value="light" ${bp.activityLevel === 'light' ? 'selected' : ''}>Lightly Active (Gym 1–3 days/wk)</option>
            <option value="moderate" ${(!bp.activityLevel || bp.activityLevel === 'moderate') ? 'selected' : ''}>Moderately Active (Gym 3–5 days/wk)</option>
            <option value="active" ${bp.activityLevel === 'active' ? 'selected' : ''}>Very Active (Hard training 6–7 days/wk)</option>
            <option value="very_active" ${bp.activityLevel === 'very_active' ? 'selected' : ''}>Athlete / Physical Job + Daily Training</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="bp-current-w" class="text-[10px] font-extrabold uppercase text-emerald-400 block mb-1">Current Weight (${unitLabel()})</label>
            <input id="bp-current-w" type="number" step="0.1" value="${currentWDisp}" placeholder="e.g. ${isImp ? '220' : '100'}" class="w-full p-2.5 rounded-xl surface-elevated text-sm font-bold"/>
          </div>
          <div>
            <label for="bp-goal-w" class="text-[10px] font-extrabold uppercase text-muted block mb-1">Goal Weight (${unitLabel()})</label>
            <input id="bp-goal-w" type="number" step="0.1" value="${goalDisp}" placeholder="Optional" class="w-full p-2.5 rounded-xl surface-elevated text-sm font-bold"/>
          </div>
        </div>
      </div>

      <div class="flex gap-3">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl surface-elevated font-bold text-sm">Cancel</button>
        <button onclick="saveBodyProfile()" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Save Profile</button>
      </div>
    </div>
  `);
}

function saveBodyProfile() {
  const isImp = state.settings.unit === 'lbs';
  let heightCm = '';
  if (isImp) {
    const ft = parseFloat(document.getElementById('bp-ft')?.value || '');
    const inch = parseFloat(document.getElementById('bp-in')?.value || '0');
    if (!isNaN(ft) && ft > 0) heightCm = +(((ft * 12) + (isNaN(inch) ? 0 : inch)) * 2.54).toFixed(1);
  } else {
    const cm = parseFloat(document.getElementById('bp-height-cm')?.value || '');
    if (!isNaN(cm) && cm > 0) heightCm = +cm.toFixed(1);
  }
  const ageVal = parseInt(document.getElementById('bp-age')?.value || '', 10);
  const currentW = (document.getElementById('bp-current-w')?.value || '').trim();
  const goalW = (document.getElementById('bp-goal-w')?.value || '').trim();

  state.bodyProfile = {
    heightCm,
    age: (!isNaN(ageVal) && ageVal > 0) ? ageVal : '',
    sex: document.getElementById('bp-sex')?.value === 'female' ? 'female' : 'male',
    activityLevel: document.getElementById('bp-activity')?.value || 'moderate',
    goalWeightKg: goalW ? toKg(goalW) : ''
  };

  if (currentW !== '') {
    const newKg = toKg(currentW);
    const prevKg = getLatestMetricValue('weight');
    if (newKg > 0 && (!prevKg || Math.abs(newKg - prevKg) >= 0.05)) {
      state.bodyMetrics.push({
        id: 'bm_' + Date.now(),
        dateISO: new Date().toISOString(),
        weight: newKg
      });
    }
  }

  saveState({ trackChange: true, immediateCloud: true });
  closeModal();
  renderCurrentTab();
  showToast('Body profile saved!');
}

function openQuickWeightModal() {
  const lastW = getLatestMetricValue('weight');
  openModal(`
    <div class="p-6">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-lg font-extrabold">Quick Weight Check-In</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>
      <div class="grid grid-cols-2 gap-2.5 mb-5">
        <div>
          <label class="text-[10px] font-bold uppercase text-muted block mb-1">Weight (${unitLabel()})</label>
          <input id="qw-weight" type="number" step="0.1" value="${lastW ? displayWeight(lastW) : ''}" placeholder="${unitLabel()}" class="w-full p-3 rounded-xl surface-elevated text-base font-black"/>
        </div>
        <div>
          <label class="text-[10px] font-bold uppercase text-muted block mb-1">Body Fat % (opt)</label>
          <input id="qw-bf" type="number" step="0.1" placeholder="%" class="w-full p-3 rounded-xl surface-elevated text-base font-black"/>
        </div>
      </div>
      <div class="flex gap-3">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl surface-elevated font-bold text-sm">Cancel</button>
        <button onclick="saveQuickWeight()" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Log Weight</button>
      </div>
    </div>
  `);
}

function saveQuickWeight() {
  const w = document.getElementById('qw-weight')?.value;
  const bf = document.getElementById('qw-bf')?.value;
  if (!w && !bf) { showToast('Enter a weight or body fat %', 'red'); return; }
  state.bodyMetrics.push({
    id: 'bm_' + Date.now(),
    dateISO: new Date().toISOString(),
    weight: w ? toKg(w) : '',
    bodyFat: bf || ''
  });
  saveState({ trackChange: true, immediateCloud: true });
  closeModal();
  renderCurrentTab();
  showToast('Weight logged!');
}

function openLogMetricModal() {
  const uLen = lenUnitLabel();
  const ph = (key, type) => {
    const v = getLatestMetricValue(key);
    if (v === null) return type === 'weight' ? unitLabel() : type === 'pct' ? '%' : uLen;
    if (type === 'weight') return `Last: ${displayWeight(v)} ${unitLabel()}`;
    if (type === 'len') return `Last: ${displayLen(v)} ${uLen}`;
    return `Last: ${v}%`;
  };
  const fieldInput = (d) => `
    <div>
      <label class="text-[10px] font-bold uppercase text-muted block mb-0.5">${d.label} (${d.type === 'weight' ? unitLabel() : d.type === 'pct' ? '%' : uLen})</label>
      <input id="bm-${d.key}" type="number" step="0.1" placeholder="${ph(d.key, d.type)}" class="w-full p-2 rounded-xl surface-elevated text-xs font-bold"/>
    </div>
  `;

  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-center justify-between mb-2">
        <div>
          <h3 class="text-lg font-black">Log Weight &amp; Muscle Measurements</h3>
          <p class="text-[11px] text-muted">Fill in any fields you measured today — leave the rest blank</p>
        </div>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>

      <div class="space-y-3.5 mb-5 max-h-[62vh] overflow-y-auto pr-1">
        <div>
          <div class="text-[10px] font-extrabold uppercase text-emerald-400 mb-1.5">Weight &amp; Core</div>
          <div class="grid grid-cols-2 gap-2">
            ${BODY_METRIC_DEFS.filter(d => d.group === 'Core').map(fieldInput).join('')}
          </div>
        </div>
        <div>
          <div class="text-[10px] font-extrabold uppercase text-cyan-400 mb-1.5">Upper Body Muscles</div>
          <div class="grid grid-cols-2 gap-2">
            ${BODY_METRIC_DEFS.filter(d => d.group === 'Upper').map(fieldInput).join('')}
          </div>
        </div>
        <div>
          <div class="text-[10px] font-extrabold uppercase text-violet-400 mb-1.5">Lower Body Muscles</div>
          <div class="grid grid-cols-2 gap-2">
            ${BODY_METRIC_DEFS.filter(d => d.group === 'Lower').map(fieldInput).join('')}
          </div>
        </div>
      </div>

      <div class="flex gap-3">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl surface-elevated font-bold text-sm">Cancel</button>
        <button onclick="saveBodyMetric()" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Save Check-In</button>
      </div>
    </div>
  `);
}

function saveBodyMetric() {
  const entry = { id: 'bm_' + Date.now(), dateISO: new Date().toISOString() };
  let filledCount = 0;
  BODY_METRIC_DEFS.forEach(d => {
    const raw = (document.getElementById('bm-' + d.key)?.value || '').trim();
    if (raw !== '') {
      filledCount++;
      entry[d.key] = d.type === 'weight' ? toKg(raw) : d.type === 'len' ? toCm(raw) : parseFloat(raw);
    } else {
      entry[d.key] = '';
    }
  });
  if (!filledCount) { showToast('Enter at least one measurement', 'red'); return; }
  state.bodyMetrics.push(entry);
  saveState({ trackChange: true, immediateCloud: true });
  closeModal();
  renderCurrentTab();
  showToast(`Logged ${filledCount} measurement${filledCount > 1 ? 's' : ''}!`);
}

function deleteBodyMetricEntry(id) {
  openConfirmModal('Delete Check-In?', 'Remove this body measurement entry from your log?', 'Delete', () => {
    state.bodyMetrics = state.bodyMetrics.filter(m => m.id !== id);
    saveState({ immediateCloud: true });
    renderCurrentTab();
    showToast('Check-in deleted', 'red');
  }, true);
}

function openAddPhotoModal() {
  const lastWeightKg = getLatestMetricValue('weight');
  const latestW = lastWeightKg ? displayWeight(lastWeightKg) : '';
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
  const def = BODY_METRIC_DEFS.find(d => d.key === bodyChartMetric) || BODY_METRIC_DEFS[0];
  const pts = state.bodyMetrics
    .map(m => ({ dateISO: m.dateISO, raw: getMetricRawFromEntry(m, bodyChartMetric) }))
    .filter(p => p.raw !== '' && p.raw > 0);
  const dataVals = pts.map(p => def.type === 'weight' ? displayWeight(p.raw) : def.type === 'len' ? displayLen(p.raw) : Number(p.raw));
  chartInstances.bw = new Chart(c, {
    type: 'line',
    data: {
      labels: pts.length ? pts.map(p => formatDateShort(p.dateISO)) : ['No Data'],
      datasets: [{ data: dataVals.length ? dataVals : [0], borderColor: '#06B6D4', backgroundColor: 'rgba(6,182,212,0.15)', fill: true, tension: 0.3 }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: tc, font: { size: 10 } }, grid: { display: false } }, y: { ticks: { color: tc, font: { size: 10 } }, grid: { color: gc } } } }
  });
}
