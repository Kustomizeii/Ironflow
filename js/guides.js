/*************************************************************************
 * 7. INTERACTIVE FRONT & BACK SVG MUSCLE MAP
 *************************************************************************/
function renderMuscleMapSVG(primaryMuscles = [], secondaryMuscles = [], recoveryMap = null) {
  function getFill(muscle) {
    if (recoveryMap && recoveryMap[muscle]) return getRecoveryColor(recoveryMap[muscle].score).hex;
    if (primaryMuscles.includes(muscle)) return '#10B981';
    if (secondaryMuscles.includes(muscle)) return '#F59E0B';
    return 'var(--muscle-base)';
  }
  const clickAttr = (m) => recoveryMap ? `onclick="openSorenessModal('${m}')" class="muscle-hit"` : '';

  return `
    <div class="grid grid-cols-2 gap-2 items-center justify-items-center py-1">
      <div class="flex flex-col items-center">
        <span class="text-[10px] font-bold uppercase tracking-wider text-muted mb-1">Front</span>
        <svg viewBox="0 0 140 240" class="w-32 h-52">
          <circle cx="70" cy="22" r="13" fill="var(--muscle-base)" stroke="var(--muscle-stroke)" stroke-width="1.5"/>
          <rect x="64" y="35" width="12" height="10" rx="3" fill="var(--muscle-base)"/>
          <ellipse ${clickAttr('Shoulders')} cx="42" cy="56" rx="11" ry="12" fill="${getFill('Shoulders')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <ellipse ${clickAttr('Shoulders')} cx="98" cy="56" rx="11" ry="12" fill="${getFill('Shoulders')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <path ${clickAttr('Chest')} d="M51 47 Q70 45 89 47 L86 73 Q70 78 54 73 Z" fill="${getFill('Chest')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <rect ${clickAttr('Biceps')} x="29" y="66" width="13" height="34" rx="6" fill="${getFill('Biceps')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <rect ${clickAttr('Biceps')} x="98" y="66" width="13" height="34" rx="6" fill="${getFill('Biceps')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <rect x="26" y="102" width="11" height="28" rx="5" fill="var(--muscle-base)" stroke="var(--muscle-stroke)" stroke-width="1"/>
          <rect x="103" y="102" width="11" height="28" rx="5" fill="var(--muscle-base)" stroke="var(--muscle-stroke)" stroke-width="1"/>
          <rect ${clickAttr('Core')} x="55" y="76" width="30" height="44" rx="7" fill="${getFill('Core')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <path ${clickAttr('Quads')} d="M50 124 L68 124 L66 176 L51 176 Z" fill="${getFill('Quads')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <path ${clickAttr('Quads')} d="M72 124 L90 124 L89 176 L74 176 Z" fill="${getFill('Quads')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <rect ${clickAttr('Calves')} x="52" y="180" width="13" height="44" rx="6" fill="${getFill('Calves')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <rect ${clickAttr('Calves')} x="75" y="180" width="13" height="44" rx="6" fill="${getFill('Calves')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        </svg>
      </div>
      <div class="flex flex-col items-center">
        <span class="text-[10px] font-bold uppercase tracking-wider text-muted mb-1">Back</span>
        <svg viewBox="0 0 140 240" class="w-32 h-52">
          <circle cx="70" cy="22" r="13" fill="var(--muscle-base)" stroke="var(--muscle-stroke)" stroke-width="1.5"/>
          <rect x="64" y="35" width="12" height="10" rx="3" fill="var(--muscle-base)"/>
          <ellipse ${clickAttr('Shoulders')} cx="42" cy="56" rx="11" ry="12" fill="${getFill('Shoulders')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <ellipse ${clickAttr('Shoulders')} cx="98" cy="56" rx="11" ry="12" fill="${getFill('Shoulders')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <path ${clickAttr('Back')} d="M52 44 L88 44 L91 72 L83 108 L57 108 L49 72 Z" fill="${getFill('Back')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <rect ${clickAttr('Triceps')} x="29" y="66" width="13" height="34" rx="6" fill="${getFill('Triceps')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <rect ${clickAttr('Triceps')} x="98" y="66" width="13" height="34" rx="6" fill="${getFill('Triceps')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <path ${clickAttr('Glutes')} d="M50 111 L70 111 L70 136 Q55 138 50 128 Z" fill="${getFill('Glutes')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <path ${clickAttr('Glutes')} d="M70 111 L90 111 L90 128 Q85 138 70 136 Z" fill="${getFill('Glutes')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <rect ${clickAttr('Hamstrings')} x="51" y="138" width="16" height="38" rx="6" fill="${getFill('Hamstrings')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <rect ${clickAttr('Hamstrings')} x="73" y="138" width="16" height="38" rx="6" fill="${getFill('Hamstrings')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <ellipse ${clickAttr('Calves')} cx="59" cy="198" rx="7.5" ry="20" fill="${getFill('Calves')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
          <ellipse ${clickAttr('Calves')} cx="81" cy="198" rx="7.5" ry="20" fill="${getFill('Calves')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        </svg>
      </div>
    </div>
  `;
}

function openSorenessModal(muscle) {
  const rec = computeMuscleRecovery().muscles[muscle];
  openModal(`
    <div class="p-6">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-lg font-extrabold">${muscle} Recovery Override</h3>
        <button onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>
      <p class="text-xs text-muted mb-4">Auto-calculated: <b>${rec.auto}%</b> · Current: <b class="${getRecoveryColor(rec.score).text}">${rec.score}%</b></p>
      <div class="grid grid-cols-3 gap-2 mb-4">
        <button onclick="setSoreness('${muscle}','exact',100)" class="py-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-extrabold">Fresh 100%</button>
        <button onclick="setSoreness('${muscle}','delta',-20)" class="py-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-extrabold">Mild -20%</button>
        <button onclick="setSoreness('${muscle}','delta',-50)" class="py-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-extrabold">Sore -50%</button>
      </div>
      <div class="mb-5">
        <div class="flex justify-between text-xs font-bold mb-1"><span>Custom Readiness</span><span id="sore-slider-val">${rec.score}%</span></div>
        <input type="range" min="0" max="100" value="${rec.score}" oninput="document.getElementById('sore-slider-val').textContent=this.value+'%'" onchange="setSoreness('${muscle}','exact',parseInt(this.value))" class="w-full accent-emerald-500"/>
      </div>
      <div class="flex gap-3">
        <button onclick="delete state.sorenessOverrides['${muscle}']; saveState(); closeModal(); renderCurrentTab(); showToast('Reset ${muscle} to Auto');" class="flex-1 py-2.5 rounded-xl surface-elevated text-xs font-bold">Reset to Auto</button>
        <button onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold">Done</button>
      </div>
    </div>
  `);
}

function setSoreness(muscle, mode, val) {
  state.sorenessOverrides[muscle] = { mode, val };
  saveState(); closeModal(); renderCurrentTab();
  showToast(`${muscle} recovery updated`);
}

/*************************************************************************
 * 11. TAB 2: GUIDES (36 VERIFIED YOUTUBE SHORT VIDEOS — ZERO CANVAS GIFS)
 *************************************************************************/
function getFilteredGuidesHTML() {
  const prof = getActiveProfile();
  const q = guidesSearch.trim().toLowerCase();
  const filtered = state.exercises.filter(ex => {
    const ms = !q || ex.name.toLowerCase().includes(q) || ex.primaryMuscles.some(m => m.toLowerCase().includes(q));
    const mm = guidesFilterMuscle === 'All' || ex.primaryMuscles.includes(guidesFilterMuscle) || ex.secondaryMuscles.includes(guidesFilterMuscle);
    const me = !guidesFilterEquipOnly || prof.types.includes(ex.equipment);
    return ms && mm && me;
  });
  if (!filtered.length) {
    return `<div class="col-span-full surface-card rounded-2xl p-6 text-center text-xs text-muted">No exercises match "${escHtml(guidesSearch)}".</div>`;
  }
  return filtered.map(ex => `
    <div onclick="openExerciseDetailModal('${escJs(ex.id)}')" class="surface-card rounded-2xl p-4 cursor-pointer hover:border-emerald-500/50 transition flex items-center justify-between gap-3">
      <div class="min-w-0">
        <div class="flex items-center gap-1.5 mb-1 flex-wrap">
          <span class="text-[10px] font-bold px-1.5 py-0.5 rounded surface-elevated text-muted">${escHtml(ex.equipment)}</span>
          ${ex.youtubeId ? `<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400">▶ ${escHtml(ex.duration || 'Short')}</span>` : ''}
        </div>
        <h3 class="font-extrabold text-sm truncate">${escHtml(ex.name)}</h3>
        <p class="text-xs text-emerald-400 font-semibold mt-0.5">${escHtml(ex.primaryMuscles.join(', '))}</p>
      </div>
      <div class="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0">
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
      </div>
    </div>
  `).join('');
}

function updateGuidesGrid() {
  const grid = document.getElementById('guides-grid');
  if (grid) grid.innerHTML = getFilteredGuidesHTML();
}

function renderGuidesTab(container) {
  const prof = getActiveProfile();
  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="flex items-center justify-between mb-3">
        <div>
          <h2 class="text-xl font-black">Exercise Guides (${state.exercises.length})</h2>
          <p class="text-xs text-muted">Verified YouTube Quick Videos, muscle maps &amp; form cues</p>
        </div>
        <button onclick="openCreateExerciseModal()" class="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">+ Custom</button>
      </div>
      <div class="flex gap-2 mb-2.5">
        <input type="text" value="${escHtml(guidesSearch)}" oninput="guidesSearch=this.value; updateGuidesGrid();" placeholder="Search ${state.exercises.length} exercises or muscles..." class="flex-1 px-3.5 py-2.5 rounded-xl surface-card text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"/>
        <button onclick="guidesFilterEquipOnly=!guidesFilterEquipOnly; renderCurrentTab();" class="px-3 rounded-xl text-xs font-bold border ${guidesFilterEquipOnly ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'surface-card text-muted'}">${escHtml(prof.name.split(' ')[0])} Only</button>
      </div>
      <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-4">
        ${['All', ...ALL_MUSCLES].map(m => `<button onclick="guidesFilterMuscle='${m}'; renderCurrentTab();" class="px-3 py-1.5 rounded-full text-xs font-bold shrink-0 ${guidesFilterMuscle === m ? 'bg-emerald-500 text-slate-950' : 'surface-card text-muted'}">${m}</button>`).join('')}
      </div>
      <div id="guides-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3">${getFilteredGuidesHTML()}</div>
    </div>
  `;
}

function playInlineYouTube(youtubeId) {
  const slot = document.getElementById('yt-player-slot');
  if (!slot || !youtubeId) return;
  slot.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen class="w-full h-full border-0"></iframe>`;
}

function openExerciseDetailModal(exerciseId) {
  const ex = getExerciseById(exerciseId);
  const note = state.pinnedNotes[exerciseId] || '';
  const prs = getExercisePRs(exerciseId);

  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 class="text-xl font-black">${escHtml(ex.name)}</h3>
          <p class="text-xs text-muted">${escHtml(ex.equipment)} · Primary: <span class="text-emerald-400 font-bold">${escHtml(ex.primaryMuscles.join(', '))}</span>${ex.secondaryMuscles?.length ? ` · Secondary: ${escHtml(ex.secondaryMuscles.join(', '))}` : ''}</p>
        </div>
        <button onclick="closeModal()" class="p-2 rounded-xl surface-elevated text-muted">✕</button>
      </div>

      <!-- 16:9 Verified YouTube Quick Video Player (Click-to-Play) -->
      ${ex.youtubeId ? `
        <div class="rounded-2xl overflow-hidden bg-black border border-white/10 mb-2">
          <div id="yt-player-slot" class="relative aspect-video bg-slate-950 cursor-pointer group" onclick="playInlineYouTube('${ex.youtubeId}')">
            <img src="https://i.ytimg.com/vi/${ex.youtubeId}/hqdefault.jpg" alt="${ex.videoTitle || ex.name}" class="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition"/>
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30"></div>
            <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider shadow-lg">${ex.duration || 'Quick'} Short</span>
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="w-16 h-11 rounded-2xl bg-rose-600/95 group-hover:bg-rose-500 group-hover:scale-105 transition flex items-center justify-center shadow-2xl">
                <svg class="w-7 h-7 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </div>
            </div>
            <div class="absolute bottom-2.5 left-3 right-3 text-left">
              <div class="text-xs font-extrabold text-white drop-shadow truncate">${ex.videoTitle || ex.name}</div>
              <div class="text-[10px] text-slate-300">Tap to play inline YouTube Short</div>
            </div>
          </div>
        </div>
        <p class="text-[10px] text-muted mb-3 px-1">Plays inline on hosted HTTPS sites (like GitHub Pages). If viewing in a local file or sandboxed preview, tap <b>Watch on YouTube ↗</b>.</p>
      ` : ''}

      <!-- Action Buttons: Watch on YouTube & Form Guide / Muscle Map -->
      <div class="grid grid-cols-2 gap-2 mb-4">
        ${ex.youtubeId ? `<a href="https://www.youtube.com/watch?v=${ex.youtubeId}" target="_blank" rel="noopener noreferrer" class="py-2.5 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-center text-xs font-extrabold text-rose-400">Watch on YouTube ↗</a>` : ''}
        ${ex.guideUrl
          ? `<a href="${ex.guideUrl}" target="_blank" rel="noopener noreferrer" class="py-2.5 px-3 rounded-xl surface-elevated hover:border-emerald-500/40 border border-transparent text-center text-xs font-extrabold text-emerald-400">Form Guide &amp; Diagram ↗</a>`
          : `<button onclick="document.getElementById('modal-muscle-map')?.scrollIntoView({behavior:'smooth'})" class="py-2.5 px-3 rounded-xl surface-elevated text-center text-xs font-extrabold text-emerald-400">Muscle Map ↓</button>`
        }
      </div>

      <div id="modal-muscle-map" class="surface-elevated rounded-2xl p-3 mb-4">
        <div class="flex justify-between text-[11px] font-bold mb-1 px-1"><span>Target Muscles</span><span class="text-emerald-400">Primary / Secondary</span></div>
        ${renderMuscleMapSVG(ex.primaryMuscles, ex.secondaryMuscles)}
      </div>

      ${prs.bestWeight > 0 ? `<div class="grid grid-cols-3 gap-2 mb-4 text-center">
        <div class="surface-elevated rounded-xl p-2"><div class="text-[10px] text-muted font-bold flex items-center justify-center">Best PR ${infoBtn('pr')}</div><div class="text-sm font-black text-emerald-400">${displayWeight(prs.bestWeight)} ${unitLabel()}</div></div>
        <div class="surface-elevated rounded-xl p-2"><div class="text-[10px] text-muted font-bold flex items-center justify-center">Est. 1RM ${infoBtn('1rm')}</div><div class="text-sm font-black text-cyan-400">${displayWeight(prs.best1RM)} ${unitLabel()}</div></div>
        <div class="surface-elevated rounded-xl p-2"><div class="text-[10px] text-muted font-bold flex items-center justify-center">Best Vol ${infoBtn('vol')}</div><div class="text-sm font-black">${displayWeight(prs.bestSetVol)}</div></div>
      </div>` : (isBodyweightOrTimed(ex) && prs.bestReps > 0 ? `<div class="surface-elevated rounded-xl p-2.5 mb-4 text-center"><div class="text-[10px] text-muted font-bold flex items-center justify-center">Best ${ex.isTimed ? 'Hold / Interval' : 'Reps'} PR ${infoBtn('pr')}</div><div class="text-base font-black text-emerald-400">${prs.bestReps} ${ex.isTimed ? 'sec' : 'reps'}</div></div>` : '')}

      <div class="mb-4">
        <h4 class="text-xs font-extrabold uppercase text-emerald-400 mb-2">Setup &amp; Execution</h4>
        <ul class="space-y-1.5 text-xs">${(ex.cues || []).map((c, i) => `<li class="flex gap-2"><span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold flex items-center justify-center shrink-0 text-[10px]">${i + 1}</span><span>${c}</span></li>`).join('')}</ul>
      </div>

      ${ex.mistakes?.length ? `<div class="bg-rose-500/10 border border-rose-500/25 rounded-2xl p-3 mb-4"><h4 class="text-xs font-extrabold text-rose-400 mb-1">⚠ Common Mistakes</h4><ul class="list-disc pl-4 text-xs space-y-1">${ex.mistakes.map(m => `<li>${m}</li>`).join('')}</ul></div>` : ''}

      <div class="surface-elevated rounded-2xl p-3">
        <label class="text-xs font-extrabold text-amber-400 mb-1.5 block">📌 Pinned Machine Setup Note</label>
        <div class="flex gap-2">
          <input id="detail-note-input" value="${escHtml(note)}" placeholder="Seat height 4, pin notch..." class="flex-1 px-3 py-2 rounded-xl bg-black/20 text-xs"/>
          <button onclick="state.pinnedNotes['${escJs(ex.id)}']=document.getElementById('detail-note-input').value.trim(); saveState(); showToast('Note saved');" class="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs">Save</button>
        </div>
      </div>
    </div>
  `);
}

function openCreateExerciseModal() {
  openModal(`
    <div class="p-6">
      <h3 class="text-lg font-extrabold mb-3">Create Custom Exercise</h3>
      <div class="space-y-3 mb-4">
        <input id="ce-name" placeholder="Exercise Name" class="w-full p-3 rounded-xl surface-elevated text-sm font-bold"/>
        <div class="grid grid-cols-2 gap-2">
          <select id="ce-muscle" class="p-3 rounded-xl surface-elevated text-xs font-bold">${ALL_MUSCLES.map(m => `<option value="${m}">${m}</option>`).join('')}</select>
          <select id="ce-equip" class="p-3 rounded-xl surface-elevated text-xs font-bold">${['Machine', 'Cable', 'Barbell/Dumbbell', 'Dumbbell', 'Bodyweight', 'Cardio/Bodyweight'].map(e => `<option value="${e}">${e}</option>`).join('')}</select>
        </div>
      </div>
      <div class="flex gap-3">
        <button onclick="closeModal()" class="flex-1 py-3 rounded-xl surface-elevated font-bold text-sm">Cancel</button>
        <button onclick="const n=document.getElementById('ce-name').value.trim(); if(!n) return; state.exercises.push({id:'c_'+Date.now(),name:n,primaryMuscles:[document.getElementById('ce-muscle').value],secondaryMuscles:[],equipment:document.getElementById('ce-equip').value,youtubeId:'',duration:'',videoTitle:'',guideUrl:'',defaultRest:90,cues:['Controlled tempo and full range of motion.'],mistakes:[]}); saveState(); closeModal(); renderCurrentTab();" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Create</button>
      </div>
    </div>
  `);
}
