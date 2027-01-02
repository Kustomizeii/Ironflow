/*************************************************************************
 * 7. INTERACTIVE FRONT & BACK SVG MUSCLE MAP + MINI MUSCLE THUMBNAILS
 *************************************************************************/
const BACK_VIEW_MUSCLES = new Set(['Back', 'Triceps', 'Glutes', 'Hamstrings', 'Calves']);

function renderMuscleMapSVG(primaryMuscles = [], secondaryMuscles = [], recoveryMap = null, options = {}) {
  const primaryHex = options.primaryHex || '#EF4444';     // Vibrant crimson for primary target
  const secondaryHex = options.secondaryHex || '#8B5CF6'; // Purple/violet for secondary target
  const sizeCls = options.compact ? 'w-28 h-44' : 'w-32 h-52';

  function getFill(muscle) {
    if (recoveryMap && recoveryMap[muscle]) return getRecoveryColor(recoveryMap[muscle].score).hex;
    if (primaryMuscles.includes(muscle)) return primaryHex;
    if (secondaryMuscles.includes(muscle)) return secondaryHex;
    return 'var(--muscle-base)';
  }
  const clickAttr = (m) => recoveryMap ? `onclick="openSorenessModal('${m}')" class="muscle-hit"` : '';

  return `
    <div class="grid grid-cols-2 gap-2 items-center justify-items-center py-1">
      <div class="flex flex-col items-center">
        <span class="text-[10px] font-bold uppercase tracking-wider text-muted mb-1">Front</span>
        <svg viewBox="0 0 140 240" class="${sizeCls}">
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
        <svg viewBox="0 0 140 240" class="${sizeCls}">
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

function renderMuscleThumbSVG(muscle, sizeClass = 'w-14 h-16') {
  const isBack = BACK_VIEW_MUSCLES.has(muscle);
  const hi = (m) => m === muscle ? '#EF4444' : 'var(--muscle-base)';
  const vb = (muscle === 'Quads' || muscle === 'Hamstrings' || muscle === 'Glutes' || muscle === 'Calves')
    ? '32 104 76 126'
    : '20 34 100 94';

  if (isBack) {
    return `
      <svg viewBox="${vb}" class="${sizeClass} mx-auto">
        <ellipse cx="42" cy="56" rx="11" ry="12" fill="${hi('Shoulders')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <ellipse cx="98" cy="56" rx="11" ry="12" fill="${hi('Shoulders')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <path d="M52 44 L88 44 L91 72 L83 108 L57 108 L49 72 Z" fill="${hi('Back')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <rect x="29" y="66" width="13" height="34" rx="6" fill="${hi('Triceps')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <rect x="98" y="66" width="13" height="34" rx="6" fill="${hi('Triceps')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <path d="M50 111 L70 111 L70 136 Q55 138 50 128 Z" fill="${hi('Glutes')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <path d="M70 111 L90 111 L90 128 Q85 138 70 136 Z" fill="${hi('Glutes')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <rect x="51" y="138" width="16" height="38" rx="6" fill="${hi('Hamstrings')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <rect x="73" y="138" width="16" height="38" rx="6" fill="${hi('Hamstrings')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <ellipse cx="59" cy="198" rx="7.5" ry="20" fill="${hi('Calves')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
        <ellipse cx="81" cy="198" rx="7.5" ry="20" fill="${hi('Calves')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="${vb}" class="${sizeClass} mx-auto">
      <ellipse cx="42" cy="56" rx="11" ry="12" fill="${hi('Shoulders')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      <ellipse cx="98" cy="56" rx="11" ry="12" fill="${hi('Shoulders')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      <path d="M51 47 Q70 45 89 47 L86 73 Q70 78 54 73 Z" fill="${hi('Chest')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      <rect x="29" y="66" width="13" height="34" rx="6" fill="${hi('Biceps')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      <rect x="98" y="66" width="13" height="34" rx="6" fill="${hi('Biceps')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      <rect x="55" y="76" width="30" height="44" rx="7" fill="${hi('Core')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      <path d="M50 124 L68 124 L66 176 L51 176 Z" fill="${hi('Quads')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      <path d="M72 124 L90 124 L89 176 L74 176 Z" fill="${hi('Quads')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      <rect x="52" y="180" width="13" height="44" rx="6" fill="${hi('Calves')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
      <rect x="75" y="180" width="13" height="44" rx="6" fill="${hi('Calves')}" stroke="var(--muscle-stroke)" stroke-width="1.2"/>
    </svg>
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
 * 11. TAB 2: EXPLORE & EXERCISE LIBRARY (LYFTA-INSPIRED VISUAL HUB)
 *************************************************************************/
function isFavoriteExercise(exerciseId) {
  return Array.isArray(state.favoriteExercises) && state.favoriteExercises.includes(exerciseId);
}

function toggleFavoriteExercise(exerciseId, rerenderModal = false) {
  if (!Array.isArray(state.favoriteExercises)) state.favoriteExercises = [];
  const idx = state.favoriteExercises.indexOf(exerciseId);
  if (idx >= 0) {
    state.favoriteExercises.splice(idx, 1);
    showToast('Removed from Favorites');
  } else {
    state.favoriteExercises.push(exerciseId);
    showToast('Saved to Favorites ★');
  }
  saveState({ trackChange: true });
  if (rerenderModal && activeExerciseDetailId === exerciseId) {
    renderExerciseDetailModal();
  }
  if (currentTab === 'guides') {
    updateGuidesGrid();
  }
}

function selectGuidesMuscle(muscle) {
  guidesFilterMuscle = muscle;
  guidesBrowseMode = 'library';
  guidesSubTab = 'exercises';
  renderCurrentTab();
}

function handleGuidesSearchInput(val) {
  guidesSearch = val;
  if (val.trim() && guidesBrowseMode === 'muscles') {
    guidesBrowseMode = 'library';
    guidesSubTab = 'exercises';
    renderCurrentTab();
    const inp = document.getElementById('guides-search-input');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    return;
  }
  updateGuidesGrid();
}

function getFilteredGuidesHTML() {
  const prof = getActiveProfile();
  const q = guidesSearch.trim().toLowerCase();
  const filtered = state.exercises.filter(ex => {
    const ms = !q || ex.name.toLowerCase().includes(q)
      || ex.primaryMuscles.some(m => m.toLowerCase().includes(q))
      || ex.equipment.toLowerCase().includes(q);
    const mm = guidesFilterMuscle === 'All'
      ? true
      : guidesFilterMuscle === 'Favorites'
      ? isFavoriteExercise(ex.id)
      : (ex.primaryMuscles.includes(guidesFilterMuscle) || ex.secondaryMuscles.includes(guidesFilterMuscle));
    const me = !guidesFilterEquipOnly || prof.types.includes(ex.equipment);
    return ms && mm && me;
  });

  if (!filtered.length) {
    return `<div class="col-span-full surface-card rounded-2xl p-8 text-center">
      <div class="text-sm font-bold mb-1">${guidesFilterMuscle === 'Favorites' ? 'No favorite exercises yet' : `No exercises match "${escHtml(guidesSearch || guidesFilterMuscle)}"`}</div>
      <p class="text-xs text-muted">${guidesFilterMuscle === 'Favorites' ? 'Tap the bookmark icon on any exercise to pin it here.' : 'Try clearing filters or create a custom exercise.'}</p>
    </div>`;
  }

  if (guidesLayoutMode === 'list') {
    return filtered.map(ex => {
      const fav = isFavoriteExercise(ex.id);
      return `
        <div onclick="openExerciseDetailModal('${escJs(ex.id)}')" class="col-span-full surface-card rounded-2xl p-3 cursor-pointer hover:border-emerald-500/50 transition flex items-center gap-3">
          <div class="w-16 h-14 rounded-xl overflow-hidden bg-slate-900/80 border border-white/10 shrink-0 flex items-center justify-center relative">
            ${ex.youtubeId
              ? `<img src="https://i.ytimg.com/vi/${ex.youtubeId}/mqdefault.jpg" alt="${escHtml(ex.name)}" loading="lazy" class="w-full h-full object-cover"/>`
              : renderMuscleThumbSVG(ex.primaryMuscles[0] || 'Chest', 'w-11 h-12')
            }
          </div>
          <div class="min-w-0 flex-1">
            <h3 class="font-extrabold text-sm truncate">${escHtml(ex.name)}</h3>
            <p class="text-xs text-muted truncate">${escHtml(ex.primaryMuscles.join(', '))} · ${escHtml(ex.equipment)}</p>
          </div>
          <button type="button" onclick="event.stopPropagation(); toggleFavoriteExercise('${escJs(ex.id)}')" title="Favorite" class="p-2 rounded-xl surface-elevated ${fav ? 'text-amber-400' : 'text-muted hover:text-white'} shrink-0">
            <svg class="w-4 h-4" fill="${fav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-3.5L5 21V5z"/></svg>
          </button>
        </div>
      `;
    }).join('');
  }

  return filtered.map(ex => {
    const fav = isFavoriteExercise(ex.id);
    const primaryLabel = ex.primaryMuscles[0] || ex.equipment;
    return `
      <div onclick="openExerciseDetailModal('${escJs(ex.id)}')" class="surface-card rounded-2xl overflow-hidden cursor-pointer hover:border-emerald-500/50 transition flex flex-col justify-between group relative">
        <div class="relative aspect-[4/3] bg-slate-950/90 flex items-center justify-center overflow-hidden">
          ${ex.youtubeId
            ? `<img src="https://i.ytimg.com/vi/${ex.youtubeId}/mqdefault.jpg" alt="${escHtml(ex.name)}" loading="lazy" class="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition duration-200"/>`
            : `<div class="p-2">${renderMuscleThumbSVG(primaryLabel, 'w-20 h-20')}</div>`
          }
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35"></div>
          <button type="button" onclick="event.stopPropagation(); toggleFavoriteExercise('${escJs(ex.id)}')" title="Bookmark" class="absolute top-2 left-2 w-7 h-7 rounded-lg bg-black/55 backdrop-blur-md flex items-center justify-center ${fav ? 'text-amber-400' : 'text-white/75 hover:text-white'} transition">
            <svg class="w-3.5 h-3.5" fill="${fav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-3.5L5 21V5z"/></svg>
          </button>
          <button type="button" onclick="event.stopPropagation(); openExerciseDetailModal('${escJs(ex.id)}','learn')" title="Quick Form Cues" class="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/55 backdrop-blur-md flex items-center justify-center text-white/80 hover:text-emerald-400 text-xs font-black transition">?</button>
          ${ex.youtubeId ? `<span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/70 text-[9px] font-extrabold text-rose-400">▶ ${escHtml(ex.duration || 'Short')}</span>` : ''}
        </div>
        <div class="p-3">
          <h3 class="font-extrabold text-xs sm:text-sm leading-snug line-clamp-2">${escHtml(ex.name)}</h3>
          <div class="flex items-center justify-between gap-1 mt-1">
            <span class="text-[11px] font-semibold text-muted truncate">${escHtml(primaryLabel)}</span>
            <span class="text-[9px] font-bold px-1.5 py-0.5 rounded surface-elevated text-muted shrink-0">${escHtml(ex.equipment.split('/')[0])}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function updateGuidesGrid() {
  const grid = document.getElementById('guides-grid');
  if (grid) grid.innerHTML = getFilteredGuidesHTML();
}

function renderGuidesMuscleExplorerHTML() {
  const favCount = (state.favoriteExercises || []).length;
  return `
    <div>
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-base font-black">Muscle Groups</h3>
        <button onclick="guidesBrowseMode='library'; guidesFilterMuscle='All'; renderCurrentTab();" class="text-xs font-extrabold text-emerald-400 hover:underline">All Exercises (${state.exercises.length}) →</button>
      </div>
      <div class="grid grid-cols-3 sm:grid-cols-5 gap-2.5 mb-4">
        ${ALL_MUSCLES.map(m => {
          const cnt = state.exercises.filter(e => e.primaryMuscles.includes(m) || e.secondaryMuscles.includes(m)).length;
          return `
            <button onclick="selectGuidesMuscle('${m}')" class="surface-card rounded-2xl p-3 hover:border-rose-500/50 transition flex flex-col items-center justify-between text-center group">
              <div class="w-full py-1 group-hover:scale-105 transition">${renderMuscleThumbSVG(m, 'w-14 h-16')}</div>
              <div class="mt-1">
                <div class="text-xs font-extrabold leading-tight">${m}</div>
                <div class="text-[10px] text-muted">${cnt} moves</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <button onclick="selectGuidesMuscle('Favorites')" class="surface-card rounded-2xl p-3.5 flex items-center justify-between hover:border-amber-500/40 transition">
          <div class="text-left">
            <div class="text-xs font-extrabold text-amber-400">★ Favorites</div>
            <div class="text-[11px] text-muted">${favCount} bookmarked</div>
          </div>
          <span class="text-muted text-sm">→</span>
        </button>
        <button onclick="openCreateExerciseModal()" class="surface-card rounded-2xl p-3.5 flex items-center justify-between hover:border-emerald-500/40 transition">
          <div class="text-left">
            <div class="text-xs font-extrabold text-emerald-400">+ Custom Exercise</div>
            <div class="text-[11px] text-muted">Add your own move</div>
          </div>
          <span class="text-emerald-400 font-black text-base">+</span>
        </button>
      </div>
    </div>
  `;
}

function renderGuidesLibraryHTML() {
  const prof = getActiveProfile();
  const titleText = guidesFilterMuscle === 'All'
    ? 'All Exercises'
    : guidesFilterMuscle === 'Favorites'
    ? 'Favorite Exercises'
    : `${guidesFilterMuscle} Exercises`;

  return `
    <div>
      <!-- Top Visual Muscle Group Scroller (Bookmarks + Muscle Mini-Cards) -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2.5 mb-3">
        <button onclick="guidesBrowseMode='muscles'; renderCurrentTab();" title="Back to Muscle Groups" class="w-12 h-14 rounded-2xl surface-card flex flex-col items-center justify-center shrink-0 text-muted hover:text-white transition">
          <span class="text-sm font-black">←</span>
          <span class="text-[9px] font-bold">Groups</span>
        </button>
        <button onclick="guidesFilterMuscle=guidesFilterMuscle==='Favorites'?'All':'Favorites'; renderCurrentTab();" title="Favorites" class="w-12 h-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 transition ${guidesFilterMuscle === 'Favorites' ? 'bg-amber-500/20 border-amber-400 text-amber-400' : 'surface-card border-transparent text-muted'}">
          <svg class="w-4 h-4" fill="${guidesFilterMuscle === 'Favorites' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-3.5L5 21V5z"/></svg>
          <span class="text-[9px] font-bold mt-0.5">Saved</span>
        </button>
        <button onclick="guidesFilterMuscle='All'; renderCurrentTab();" class="px-3 h-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 transition ${guidesFilterMuscle === 'All' ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400' : 'surface-card border-transparent text-muted'}">
          <span class="text-xs font-black">ALL</span>
          <span class="text-[9px] font-bold">${state.exercises.length}</span>
        </button>
        ${ALL_MUSCLES.map(m => `
          <button onclick="guidesFilterMuscle='${m}'; renderCurrentTab();" class="w-14 h-14 rounded-2xl border p-1 flex flex-col items-center justify-center shrink-0 transition ${guidesFilterMuscle === m ? 'bg-rose-500/15 border-white/80 shadow-md' : 'surface-card border-transparent opacity-80 hover:opacity-100'}">
            ${renderMuscleThumbSVG(m, 'w-9 h-9')}
            <span class="text-[8px] font-extrabold leading-none truncate w-full text-center mt-0.5">${m}</span>
          </button>
        `).join('')}
      </div>

      <!-- Library Header Bar -->
      <div class="flex items-center justify-between gap-2 mb-3">
        <div class="flex items-center gap-2 min-w-0">
          <h3 class="text-sm font-black truncate">${escHtml(titleText)}</h3>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button onclick="guidesFilterEquipOnly=!guidesFilterEquipOnly; renderCurrentTab();" class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${guidesFilterEquipOnly ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'surface-card text-muted'}">${escHtml(prof.name.split(' ')[0])} Only</button>
          <button onclick="guidesLayoutMode=guidesLayoutMode==='grid'?'list':'grid'; renderCurrentTab();" title="Toggle Grid / List" class="p-1.5 rounded-xl surface-card text-muted hover:text-white">
            ${guidesLayoutMode === 'grid'
              ? `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`
              : `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`
            }
          </button>
          <button onclick="openCreateExerciseModal()" title="New Custom Exercise" class="w-7 h-7 rounded-xl bg-emerald-500 text-slate-950 font-black text-sm flex items-center justify-center">+</button>
        </div>
      </div>

      <div id="guides-grid" class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">${getFilteredGuidesHTML()}</div>
    </div>
  `;
}

function renderGuidesProgramsSubTabHTML() {
  const customList = (state.customTemplates || []).map(t => ({ ...t, isCustom: true }));
  const all = [...customList, ...CURATED_TEMPLATES];
  return `
    <div>
      <div class="flex items-center justify-between mb-3">
        <div>
          <h3 class="text-base font-black">Workout Programs (${all.length})</h3>
          <p class="text-[11px] text-muted">1-tap add any program directly to your Train routines</p>
        </div>
        <button onclick="openCoachModal('I want to workout 3 days a week for 45 mins full body')" class="px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 font-extrabold text-xs">✨ Custom AI Plan</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${all.map(t => `
          <div class="surface-card rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${t.isCustom ? 'bg-emerald-500/20 text-emerald-300' : 'bg-cyan-500/20 text-cyan-300'}">${escHtml(t.category)}</span>
                <span class="text-[10px] font-bold text-muted">~${t.estMinutes || 45}m · ${t.exercises.length} moves</span>
              </div>
              <h4 class="font-extrabold text-sm">${escHtml(t.name)}</h4>
              <p class="text-[11px] text-muted mt-0.5 mb-2.5">${escHtml(t.desc || 'Saved custom template')}</p>
              <div class="text-[11px] text-muted mb-3 line-clamp-2">${t.exercises.map(e => escHtml(getExerciseById(e.exerciseId).name)).join(' · ')}</div>
            </div>
            <button onclick="addTemplateToRoutines('${escJs(t.id)}')" class="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">+ Add to My Routines</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderGuidesCoachesSubTabHTML() {
  const presets = [
    { title: '3-Day Full Body (45m)', desc: 'Balanced A/B/C full-body strength & muscle plan', prompt: 'I want to workout 3 days a week for 45 mins and do a full body workout throughout those 3 days' },
    { title: '4-Day Upper / Lower (50m)', desc: 'Classic hypertrophy split for faster muscle growth', prompt: 'Build a 4 day upper lower routine for 50 mins focused on muscle' },
    { title: 'Push / Pull / Legs (45m)', desc: '3-day PPL split adapting gym templates', prompt: 'Build a 3 day push pull legs routine for 45 mins' },
    { title: 'Home Dumbbells Only (35m)', desc: '3-day full body using only dumbbells', prompt: 'Create a 3 day 35 min full body workout with dumbbells only' },
    { title: 'Zero-Equipment Calisthenics', desc: '3-day bodyweight strength anywhere', prompt: 'Make a 3 day 30 min bodyweight calisthenics full body plan' },
    { title: 'Readiness & Plateau Audit', desc: 'Check recovery %, ready-to-bump PRs & daily macros', prompt: 'What should I train today based on my recovery?' }
  ];
  return `
    <div>
      <div class="surface-card rounded-2xl p-4 mb-4 border-cyan-500/35 bg-gradient-to-br from-emerald-500/10 via-cyan-500/10 to-violet-500/10">
        <div class="flex items-center justify-between gap-3">
          <div>
            <div class="text-xs font-black uppercase text-cyan-300">✨ IronFlow AI Coach</div>
            <h3 class="text-base font-black mt-0.5">Build a Custom Plan in Plain English</h3>
            <p class="text-xs text-muted mt-1">Tell the coach your days/week, time budget, split, and equipment—it builds routines tailored to you.</p>
          </div>
          <button onclick="openCoachModal()" class="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs shrink-0">Open Coach</button>
        </div>
      </div>
      <h4 class="text-xs font-extrabold uppercase text-muted mb-2.5">1-Tap AI Coaching Prompts</h4>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${presets.map(p => `
          <button onclick="openCoachModal('${escJs(p.prompt)}')" class="surface-card rounded-2xl p-3.5 text-left hover:border-cyan-500/40 transition flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="font-extrabold text-sm truncate">${escHtml(p.title)}</div>
              <div class="text-[11px] text-muted mt-0.5">${escHtml(p.desc)}</div>
            </div>
            <span class="text-cyan-400 font-black text-base shrink-0">✨</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function renderGuidesTab(container) {
  const subTabs = [
    { id: 'programs', label: 'Programs', icon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2' },
    { id: 'exercises', label: 'Exercises', icon: 'M6.5 6.5h11m-11 11h11M4 10v4m16-4v4M7 8v8m10-8v8' },
    { id: 'coaches', label: 'Coaches', icon: 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8L12 3z' }
  ];

  let bodyHtml = '';
  if (guidesSubTab === 'programs') bodyHtml = renderGuidesProgramsSubTabHTML();
  else if (guidesSubTab === 'coaches') bodyHtml = renderGuidesCoachesSubTabHTML();
  else bodyHtml = guidesBrowseMode === 'muscles' ? renderGuidesMuscleExplorerHTML() : renderGuidesLibraryHTML();

  container.innerHTML = `
    <div class="animate-fade-in">
      <!-- Top Rounded Search Pill -->
      <div class="relative mb-3">
        <svg class="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        <input id="guides-search-input" type="text" value="${escHtml(guidesSearch)}" oninput="handleGuidesSearchInput(this.value)" placeholder="Search for exercises or muscles..." class="w-full pl-10 pr-9 py-2.5 rounded-2xl surface-card text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"/>
        ${guidesSearch ? `<button onclick="guidesSearch=''; renderCurrentTab();" class="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white text-xs font-bold">✕</button>` : ''}
      </div>

      <!-- 3-Column Sub-Tab Bar (Programs | Exercises | Coaches) -->
      <div class="grid grid-cols-3 border-b border-white/10 mb-4">
        ${subTabs.map(t => {
          const active = guidesSubTab === t.id;
          return `
            <button onclick="guidesSubTab='${t.id}'; renderCurrentTab();" class="py-2.5 flex flex-col items-center gap-1 border-b-2 transition ${active ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-muted hover:text-white'}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="${t.icon}"/></svg>
              <span class="text-[11px] font-extrabold">${t.label}</span>
            </button>
          `;
        }).join('')}
      </div>

      ${bodyHtml}
    </div>
  `;
}

/*************************************************************************
 * 11B. LYFTA-STYLE 5-TAB EXERCISE DETAIL SCREEN
 *      (About | History | Progress | Records | Learn)
 *************************************************************************/
function playInlineYouTube(youtubeId) {
  const slot = document.getElementById('yt-player-slot');
  if (!slot || !youtubeId) return;
  slot.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen class="w-full h-full border-0"></iframe>`;
}

function getExerciseHistoryEntries(exerciseId) {
  const rows = [];
  state.history.forEach(sess => {
    const found = sess.exercises.find(e => e.exerciseId === exerciseId);
    if (!found) return;
    const doneSets = found.sets.filter(s => s.done);
    if (!doneSets.length) return;
    let maxW = 0, max1 = 0, vol = 0, bestReps = 0;
    doneSets.forEach(s => {
      if (s.type === 'W') return;
      const w = Number(s.weight) || 0, r = Number(s.reps) || 0;
      if (w > maxW) maxW = w;
      if (r > bestReps) bestReps = r;
      const e1 = calcEpley1RM(w, r);
      if (e1 > max1) max1 = e1;
      vol += w * r;
    });
    rows.push({ dateISO: sess.dateISO, routineName: sess.routineName, sets: doneSets, maxW, max1, vol, bestReps });
  });
  return rows;
}

function getExerciseRepMaxTable(exerciseId) {
  const buckets = { 1: 0, 3: 0, 5: 0, 8: 0, 10: 0, 12: 0 };
  state.history.forEach(sess => {
    const found = sess.exercises.find(e => e.exerciseId === exerciseId);
    if (!found) return;
    found.sets.forEach(s => {
      if (!s.done || s.type === 'W') return;
      const w = Number(s.weight) || 0, r = Number(s.reps) || 0;
      if (w <= 0 || r <= 0) return;
      Object.keys(buckets).forEach(k => {
        const repMin = Number(k);
        if (r >= repMin && w > buckets[repMin]) buckets[repMin] = w;
      });
    });
  });
  return buckets;
}

async function shareExerciseGuide(exerciseId) {
  const ex = getExerciseById(exerciseId);
  const text = `${ex.name} (${ex.equipment})\nTarget: ${ex.primaryMuscles.join(', ')}\n\nCues:\n${(ex.cues || []).map((c, i) => `${i + 1}. ${c}`).join('\n')}${ex.youtubeId ? `\n\nForm Video: https://www.youtube.com/watch?v=${ex.youtubeId}` : ''}`;
  if (navigator.share) {
    try { await navigator.share({ title: ex.name, text }); return; } catch (e) {}
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast('Exercise guide copied!');
  } catch (e) {
    showToast('Could not share right now', 'red');
  }
}

function addExerciseDirectlyToActiveWorkout(exerciseId) {
  const ex = getExerciseById(exerciseId);
  if (!state.activeWorkout) {
    state.activeWorkout = {
      id: 'w_' + Date.now(), routineId: 'custom', routineName: 'Freestyle Workout',
      startedAt: Date.now(), focusExIdx: 0, focusSetIdx: 0, exercises: []
    };
    startWorkoutClock();
    requestWakeLock();
  }
  state.activeWorkout.exercises.push({
    exerciseId: ex.id,
    minReps: ex.isTimed ? 30 : 8,
    maxReps: ex.isTimed ? 60 : 12,
    rest: ex.defaultRest || 90,
    superset: null,
    sets: [
      { type: 'N', weight: '', reps: ex.isTimed ? 30 : 10, rpe: '', done: false },
      { type: 'N', weight: '', reps: ex.isTimed ? 30 : 10, rpe: '', done: false },
      { type: 'N', weight: '', reps: ex.isTimed ? 30 : 10, rpe: '', done: false }
    ]
  });
  saveState();
  closeModal();
  switchTab('train');
  showToast(`Added ${ex.name} to Active Workout!`);
}

function openExerciseDetailModal(exerciseId, initialTab = 'about') {
  activeExerciseDetailId = exerciseId;
  activeExerciseDetailTab = initialTab || 'about';
  renderExerciseDetailModal();
}

function switchExerciseDetailTab(tab) {
  activeExerciseDetailTab = tab;
  renderExerciseDetailModal();
}

function renderExerciseDetailModal() {
  const exerciseId = activeExerciseDetailId;
  const ex = getExerciseById(exerciseId);
  const fav = isFavoriteExercise(exerciseId);
  const note = state.pinnedNotes[exerciseId] || '';
  const prs = getExercisePRs(exerciseId);
  const entries = getExerciseHistoryEntries(exerciseId);
  const tabs = [
    ['about', 'About'],
    ['history', 'History'],
    ['progress', 'Progress'],
    ['records', 'Records'],
    ['learn', 'Learn']
  ];

  let tabContent = '';

  if (activeExerciseDetailTab === 'about') {
    tabContent = `
      <!-- Hero Media Card -->
      ${ex.youtubeId ? `
        <div class="rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-white/10 mb-3">
          <div id="yt-player-slot" class="relative aspect-video bg-slate-950 cursor-pointer group" onclick="playInlineYouTube('${ex.youtubeId}')">
            <img src="https://i.ytimg.com/vi/${ex.youtubeId}/hqdefault.jpg" alt="${escHtml(ex.videoTitle || ex.name)}" class="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition"/>
            <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25"></div>
            <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider shadow-lg">${escHtml(ex.duration || 'Quick')} Short</span>
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="w-16 h-11 rounded-2xl bg-rose-600/95 group-hover:bg-rose-500 group-hover:scale-105 transition flex items-center justify-center shadow-2xl">
                <svg class="w-7 h-7 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </div>
            </div>
            <div class="absolute bottom-2.5 left-3 right-3 text-left">
              <div class="text-xs font-extrabold text-white drop-shadow truncate">${escHtml(ex.videoTitle || ex.name)}</div>
              <div class="text-[10px] text-slate-300">Tap to play quick form demo</div>
            </div>
          </div>
        </div>
      ` : `
        <div class="rounded-2xl bg-slate-900/60 border border-white/10 p-6 mb-3 flex flex-col items-center justify-center">
          ${renderMuscleThumbSVG(ex.primaryMuscles[0] || 'Chest', 'w-24 h-28')}
          <div class="text-xs text-muted mt-2">${escHtml(ex.equipment)} · Custom Exercise</div>
        </div>
      `}

      <!-- Action Pill Row -->
      <div class="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-4">
        <button type="button" onclick="toggleFavoriteExercise('${escJs(ex.id)}', true)" class="px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 shrink-0 transition ${fav ? 'bg-amber-500/20 border-amber-400/50 text-amber-300' : 'surface-elevated border-transparent text-muted hover:text-white'}">
          <svg class="w-3.5 h-3.5" fill="${fav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-3.5L5 21V5z"/></svg>
          <span>${fav ? 'Favorited' : 'Favorites'}</span>
        </button>
        ${ex.youtubeId ? `
          <a href="https://www.youtube.com/watch?v=${ex.youtubeId}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 rounded-xl surface-elevated hover:border-rose-500/40 border border-transparent text-xs font-extrabold text-rose-400 flex items-center gap-1.5 shrink-0">
            <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            <span>YouTube</span>
          </a>
        ` : ''}
        <button type="button" onclick="shareExerciseGuide('${escJs(ex.id)}')" class="px-3.5 py-2 rounded-xl surface-elevated hover:border-cyan-500/40 border border-transparent text-xs font-extrabold text-cyan-400 flex items-center gap-1.5 shrink-0">
          <span>↗ Share</span>
        </button>
        <button type="button" onclick="switchExerciseDetailTab('learn')" class="px-3.5 py-2 rounded-xl surface-elevated hover:border-emerald-500/40 border border-transparent text-xs font-extrabold text-emerald-400 flex items-center gap-1.5 shrink-0">
          <span>📖 How-to</span>
        </button>
      </div>

      <!-- Target Muscles (Red = Primary, Purple = Secondary) -->
      <div class="surface-elevated rounded-2xl p-3.5 mb-3">
        <div class="flex items-center justify-between mb-2">
          <h4 class="text-sm font-black">Target muscles</h4>
          <div class="flex items-center gap-2.5 text-[10px] font-bold">
            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-red-500"></span>Primary</span>
            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-violet-500"></span>Secondary</span>
          </div>
        </div>
        ${renderMuscleMapSVG(ex.primaryMuscles, ex.secondaryMuscles, null, { primaryHex: '#EF4444', secondaryHex: '#8B5CF6' })}
        <div class="flex flex-wrap gap-1.5 mt-2 pt-2 border-t border-white/10">
          ${ex.primaryMuscles.map(m => `<span class="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] font-extrabold">${escHtml(m)}</span>`).join('')}
          ${(ex.secondaryMuscles || []).map(m => `<span class="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-extrabold">${escHtml(m)}</span>`).join('')}
        </div>
      </div>

      ${note ? `<div class="text-xs bg-amber-500/10 border border-amber-500/25 text-amber-300 rounded-xl px-3 py-2 mb-3">📌 <b>Setup Note:</b> ${escHtml(note)}</div>` : ''}
    `;
  } else if (activeExerciseDetailTab === 'history') {
    const rev = [...entries].reverse();
    tabContent = rev.length ? `
      <div class="space-y-2.5">
        ${rev.map(row => `
          <div class="surface-elevated rounded-2xl p-3.5">
            <div class="flex items-center justify-between mb-2">
              <div>
                <div class="text-xs font-extrabold text-emerald-400">${formatDateShort(row.dateISO)}</div>
                <div class="text-[11px] text-muted">${escHtml(row.routineName)}</div>
              </div>
              <div class="text-right text-[11px]">
                ${row.maxW > 0 ? `<div class="font-black">Max ${displayWeight(row.maxW)} ${unitLabel()}</div><div class="text-muted">Vol ${displayWeight(row.vol)}</div>` : `<div class="font-black">${row.bestReps} ${ex.isTimed ? 'sec' : 'reps'}</div>`}
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${row.sets.map((s, i) => `
                <span class="px-2 py-1 rounded-lg surface-card text-[11px] font-bold tabular-nums">
                  <span class="text-muted">${s.type === 'W' ? 'W' : i + 1}:</span> ${s.weight ? `${displayWeight(s.weight)}×` : ''}${s.reps}${s.rpe ? ` <span class="text-cyan-400">@${s.rpe}</span>` : ''}
                </span>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    ` : `<div class="surface-elevated rounded-2xl p-8 text-center text-xs text-muted">No logged sessions for <b>${escHtml(ex.name)}</b> yet.</div>`;
  } else if (activeExerciseDetailTab === 'progress') {
    tabContent = `
      <div class="surface-elevated rounded-2xl p-4">
        <div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
          <div class="text-xs font-extrabold">Progression Chart</div>
          <div class="flex gap-1">
            ${[['1rm', 'Est. 1RM'], ['weight', 'Max Weight'], ['volume', 'Volume']].map(([k, l]) => `
              <button type="button" onclick="detailChartMetric='${k}'; renderExerciseDetailModal();" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${detailChartMetric === k ? 'bg-emerald-500 text-slate-950' : 'surface-card text-muted'}">${l}</button>
            `).join('')}
          </div>
        </div>
        <div class="h-52"><canvas id="modal-ex-progress-chart"></canvas></div>
        ${!entries.length ? `<p class="text-[11px] text-muted text-center mt-2">Complete workouts with ${escHtml(ex.name)} to plot your progress.</p>` : ''}
      </div>
    `;
  } else if (activeExerciseDetailTab === 'records') {
    const repMaxes = getExerciseRepMaxTable(exerciseId);
    tabContent = `
      <div class="space-y-3">
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="surface-elevated rounded-2xl p-3">
            <div class="text-[10px] font-bold text-muted uppercase">Max Weight</div>
            <div class="text-base font-black text-emerald-400 mt-0.5">${prs.bestWeight > 0 ? `${displayWeight(prs.bestWeight)} ${unitLabel()}` : '—'}</div>
          </div>
          <div class="surface-elevated rounded-2xl p-3">
            <div class="text-[10px] font-bold text-muted uppercase">Est. 1RM</div>
            <div class="text-base font-black text-cyan-400 mt-0.5">${prs.best1RM > 0 ? `${displayWeight(prs.best1RM)} ${unitLabel()}` : '—'}</div>
          </div>
          <div class="surface-elevated rounded-2xl p-3">
            <div class="text-[10px] font-bold text-muted uppercase">${prs.bestWeight > 0 ? 'Best Set Vol' : (ex.isTimed ? 'Best Hold' : 'Best Reps')}</div>
            <div class="text-base font-black mt-0.5">${prs.bestWeight > 0 ? displayWeight(prs.bestSetVol) : (prs.bestReps > 0 ? `${prs.bestReps} ${ex.isTimed ? 's' : 'reps'}` : '—')}</div>
          </div>
        </div>

        <div class="surface-elevated rounded-2xl p-4">
          <h4 class="text-xs font-extrabold uppercase text-muted mb-2.5">Rep Max Milestones</h4>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            ${Object.entries(repMaxes).map(([reps, kg]) => `
              <div class="surface-card rounded-xl p-2.5 flex items-center justify-between">
                <span class="text-xs font-bold text-muted">${reps}+ RM</span>
                <span class="text-xs font-black ${kg > 0 ? 'text-emerald-400' : 'text-muted'}">${kg > 0 ? `${displayWeight(kg)} ${unitLabel()}` : '—'}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  } else {
    tabContent = `
      <div class="space-y-4">
        <div>
          <h4 class="text-xs font-extrabold uppercase text-emerald-400 mb-2">Setup &amp; Execution</h4>
          <ul class="space-y-2 text-xs">${(ex.cues || []).map((c, i) => `<li class="flex gap-2.5"><span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold flex items-center justify-center shrink-0 text-[10px]">${i + 1}</span><span class="leading-relaxed">${escHtml(c)}</span></li>`).join('')}</ul>
        </div>

        ${ex.mistakes?.length ? `<div class="bg-rose-500/10 border border-rose-500/25 rounded-2xl p-3.5"><h4 class="text-xs font-extrabold text-rose-400 mb-1.5">⚠ Common Mistakes</h4><ul class="list-disc pl-4 text-xs space-y-1">${ex.mistakes.map(m => `<li>${escHtml(m)}</li>`).join('')}</ul></div>` : ''}

        ${ex.guideUrl ? `<a href="${ex.guideUrl}" target="_blank" rel="noopener noreferrer" class="block w-full py-2.5 rounded-xl surface-elevated hover:border-emerald-500/40 border border-transparent text-center text-xs font-extrabold text-emerald-400">Open Full Illustrated Guide ↗</a>` : ''}

        <div class="surface-elevated rounded-2xl p-3.5">
          <label class="text-xs font-extrabold text-amber-400 mb-1.5 block">📌 Pinned Machine Setup Note</label>
          <div class="flex gap-2">
            <input id="detail-note-input" value="${escHtml(note)}" placeholder="Seat height 4, pin notch..." class="flex-1 px-3 py-2 rounded-xl surface-card text-xs"/>
            <button onclick="state.pinnedNotes['${escJs(ex.id)}']=document.getElementById('detail-note-input').value.trim(); saveState(); showToast('Note saved');" class="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs">Save</button>
          </div>
        </div>
      </div>
    `;
  }

  openModal(`
    <div class="flex flex-col max-h-[92vh]">
      <!-- Top Bar -->
      <div class="px-4 pt-4 pb-2 flex items-center justify-between gap-2 shrink-0">
        <button type="button" onclick="closeModal()" class="p-2 rounded-xl surface-elevated text-muted hover:text-white font-bold text-xs">←</button>
        <div class="text-center min-w-0 flex-1">
          <h3 class="text-base font-black truncate">${escHtml(ex.name)}</h3>
          <p class="text-[10px] text-muted">${escHtml(ex.equipment)} · ${escHtml(ex.primaryMuscles.join(', '))}</p>
        </div>
        <button type="button" onclick="addExerciseDirectlyToActiveWorkout('${escJs(ex.id)}')" title="Add to Active Workout" class="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-[11px] font-extrabold shrink-0">+ Train</button>
      </div>

      <!-- 5 Horizontal Sub-Tabs (About | History | Progress | Records | Learn) -->
      <div class="px-4 border-b border-white/10 flex gap-1 overflow-x-auto no-scrollbar shrink-0">
        ${tabs.map(([k, lbl]) => `
          <button type="button" onclick="switchExerciseDetailTab('${k}')" class="px-3 py-2 text-xs font-extrabold border-b-2 shrink-0 transition ${activeExerciseDetailTab === k ? 'border-white text-white' : 'border-transparent text-muted hover:text-white'}">${lbl}</button>
        `).join('')}
      </div>

      <!-- Scrollable Tab Body -->
      <div class="p-4 overflow-y-auto flex-1">
        ${tabContent}
      </div>
    </div>
  `);

  if (activeExerciseDetailTab === 'progress') {
    initExerciseDetailChart(entries);
  }
}

function initExerciseDetailChart(entries) {
  if (detailChartInstance) { try { detailChartInstance.destroy(); } catch (e) {} detailChartInstance = null; }
  const c = document.getElementById('modal-ex-progress-chart');
  if (!c) return;
  const tc = state.settings.theme === 'light' ? '#475569' : '#94A3B8';
  const gc = state.settings.theme === 'light' ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.06)';
  const labels = entries.length ? entries.map(r => formatDateShort(r.dateISO)) : ['No Data'];
  const vals = entries.length
    ? entries.map(r => detailChartMetric === '1rm' ? displayWeight(r.max1) : detailChartMetric === 'weight' ? displayWeight(r.maxW) : displayWeight(r.vol))
    : [0];
  detailChartInstance = new Chart(c, {
    type: 'line',
    data: {
      labels,
      datasets: [{ data: vals, borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.18)', fill: true, tension: 0.35, pointRadius: 4 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: tc, font: { size: 10 } }, grid: { display: false } },
        y: { ticks: { color: tc, font: { size: 10 } }, grid: { color: gc } }
      }
    }
  });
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
        <button onclick="const n=document.getElementById('ce-name').value.trim(); if(!n) return; state.exercises.push({id:'c_'+Date.now(),name:n,primaryMuscles:[document.getElementById('ce-muscle').value],secondaryMuscles:[],equipment:document.getElementById('ce-equip').value,youtubeId:'',duration:'',videoTitle:'',guideUrl:'',defaultRest:90,cues:['Controlled tempo and full range of motion.'],mistakes:[]}); saveState({trackChange:true}); closeModal(); renderCurrentTab();" class="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm">Create</button>
      </div>
    </div>
  `);
}
