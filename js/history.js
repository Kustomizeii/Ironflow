/*************************************************************************
 * 12. TAB 3: HISTORY (DEDICATED TAB WITH CALENDAR, REPEAT & DELETE)
 *************************************************************************/
function renderHistoryTab(container) {
  const now = new Date();
  const viewDate = new Date(now.getFullYear(), now.getMonth() + historyMonthOffset, 1);
  const year = viewDate.getFullYear(), month = viewDate.getMonth();
  const monthName = viewDate.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' });
  const firstDayIdx = (viewDate.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const workoutDates = new Set(state.history.map(h => toLocalDateStr(h.dateISO)));
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const thisMonthCount = state.history.filter(h => toLocalDateStr(h.dateISO).startsWith(monthPrefix)).length;

  let calCells = '';
  for (let i = 0; i < firstDayIdx; i++) calCells += `<div></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const has = workoutDates.has(iso);
    const sel = historySelectedDate === iso;
    calCells += `<button onclick="historySelectedDate=historySelectedDate==='${iso}'?null:'${iso}'; renderCurrentTab();" class="h-9 rounded-xl flex flex-col items-center justify-center text-xs font-bold ${sel ? 'bg-emerald-500 text-slate-950' : has ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'text-muted'}"><span>${d}</span>${has ? `<span class="w-1.5 h-1.5 rounded-full ${sel ? 'bg-slate-950' : 'bg-emerald-400'}"></span>` : ''}</button>`;
  }

  const list = [...state.history].reverse().filter(h => !historySelectedDate || toLocalDateStr(h.dateISO) === historySelectedDate);
  const totalVol = state.history.reduce((a, h) => a + (h.totalVolume || 0), 0);
  const selectedDateLabel = historySelectedDate ? new Date(historySelectedDate + 'T12:00:00').toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }) : '';

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="grid grid-cols-3 gap-2 mb-4 text-center">
        <div class="surface-card rounded-2xl p-3"><div class="text-[10px] font-bold text-muted uppercase">Sessions</div><div class="text-xl font-black text-emerald-400">${state.history.length}</div></div>
        <div class="surface-card rounded-2xl p-3"><div class="text-[10px] font-bold text-muted uppercase">Total Vol</div><div class="text-lg font-black">${displayWeight(totalVol)}</div></div>
        <div class="surface-card rounded-2xl p-3"><div class="text-[10px] font-bold text-muted uppercase">This Month</div><div class="text-xl font-black text-cyan-400">${thisMonthCount}</div></div>
      </div>

      <div class="surface-card rounded-2xl p-4 mb-4">
        <div class="flex items-center justify-between mb-3">
          <button onclick="historyMonthOffset--; renderCurrentTab();" class="px-2.5 py-1 rounded-lg surface-elevated text-xs font-bold">←</button>
          <div class="text-sm font-extrabold">${monthName}</div>
          <button onclick="historyMonthOffset++; renderCurrentTab();" class="px-2.5 py-1 rounded-lg surface-elevated text-xs font-bold">→</button>
        </div>
        <div class="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-muted mb-1"><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div><div>S</div></div>
        <div class="grid grid-cols-7 gap-1">${calCells}</div>
      </div>

      ${historySelectedDate ? `
        <div class="surface-card rounded-2xl px-3.5 py-2.5 mb-3 border-emerald-500/35 flex items-center justify-between gap-2">
          <span class="text-xs font-bold">Filtering: <span class="text-emerald-400">${selectedDateLabel}</span></span>
          <button onclick="historySelectedDate=null; renderCurrentTab();" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-extrabold">Show All</button>
        </div>
      ` : ''}

      <div class="space-y-3">
        ${list.map(h => `
          <details class="surface-card rounded-2xl p-4">
            <summary class="list-none cursor-pointer flex items-center justify-between">
              <div>
                <div class="text-[11px] font-bold text-emerald-400">${formatDateShort(h.dateISO)} · ${Math.round((h.durationSec || 2700) / 60)}m${h.note ? ' · 📝' : ''}</div>
                <h4 class="font-extrabold text-sm">${escHtml(h.routineName)}</h4>
                <div class="text-xs text-muted">${h.setsCompleted} sets · ${displayWeight(h.totalVolume)} ${unitLabel()}</div>
              </div>
              <span class="text-xs text-muted">▼</span>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 space-y-2">
              ${h.note ? `<div class="text-xs bg-amber-500/10 border border-amber-500/25 text-amber-300 rounded-xl px-3 py-2">📝 ${escHtml(h.note)}</div>` : ''}
              ${h.exercises.map(ex => `<div><div class="text-xs font-bold text-cyan-400">${escHtml(ex.name)}</div><div class="flex flex-wrap gap-1 mt-1">${ex.sets.map((s, i) => `<span class="px-2 py-0.5 rounded-lg surface-elevated text-[11px]">${s.type === 'W' ? 'W' : i + 1}: ${s.weight ? `${displayWeight(s.weight)}×` : ''}${s.reps}</span>`).join('')}</div></div>`).join('')}
              <div class="flex gap-2 pt-2">
                ${state.routines.some(r => r.id === h.routineId) ? `<button onclick="startWorkoutFromRoutine('${escJs(h.routineId)}'); switchTab('train');" class="flex-1 py-2 rounded-xl bg-emerald-500/15 text-emerald-400 text-xs font-extrabold">Repeat Routine</button>` : ''}
                <button onclick="deleteHistoryEntry('${escJs(h.id)}')" class="px-3 py-2 rounded-xl bg-rose-500/15 text-rose-400 text-xs font-bold">Delete</button>
              </div>
            </div>
          </details>
        `).join('') || `<div class="surface-card rounded-2xl p-8 text-center text-xs text-muted">${historySelectedDate ? `No workouts logged on ${selectedDateLabel}.` : 'No workouts logged yet.'}</div>`}
      </div>
    </div>
  `;
}

function deleteHistoryEntry(id) {
  openConfirmModal('Delete Workout Entry?', 'This session will be permanently removed from History.', 'Delete', () => {
    state.history = state.history.filter(h => h.id !== id);
    saveState(); renderCurrentTab(); showToast('Session deleted', 'red');
  }, true);
}
