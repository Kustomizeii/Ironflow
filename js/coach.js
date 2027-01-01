/*************************************************************************
 * 15D. IRONFLOW AI COACH (PROGRAM BUILDER, READINESS & SMART COACHING)
 *************************************************************************/
const COACH_API_STORAGE_KEY = 'ironflow_coach_gemini_key';
let coachMessages = [];
let coachPendingPlans = {};
let coachPlanCounter = 0;
let coachShowSettings = false;

const COACH_QUICK_PROMPTS = [
  { label: '3d · 45m Full Body', prompt: 'I want to workout 3 days a week for 45 mins and do a full body workout throughout those 3 days' },
  { label: 'What to train today?', prompt: 'What should I train today based on my recovery?' },
  { label: '4d · 50m Upper/Lower', prompt: 'Build a 4 day upper lower routine for 50 mins focused on muscle' },
  { label: 'Check PRs & plateaus', prompt: 'Check my progression and plateaus' },
  { label: 'Calories & protein', prompt: 'What should my daily calories and protein be?' }
];

function getCoachApiKey() {
  try { return (localStorage.getItem(COACH_API_STORAGE_KEY) || '').trim(); } catch (e) { return ''; }
}

function saveCoachApiKey() {
  const val = (document.getElementById('coach-api-key-input')?.value || '').trim();
  try {
    if (val) localStorage.setItem(COACH_API_STORAGE_KEY, val);
    else localStorage.removeItem(COACH_API_STORAGE_KEY);
  } catch (e) {}
  coachShowSettings = false;
  renderCoachModal();
  showToast(val ? 'Gemini AI key saved locally' : 'Switched to Built-In Offline Coach');
}

/* ---------- Daily Coach Insight for Train Tab ---------- */
function getCoachDailyRecommendation() {
  const rec = computeMuscleRecovery();
  const todayDay = WEEK_DAYS[(new Date().getDay() + 6) % 7];
  const prof = getActiveProfile();

  if (!state.routines.length) {
    return {
      title: 'Need a training plan?',
      subtitle: 'Tell the AI Coach how many days and minutes you have — it will build your routines in seconds.',
      routineId: null,
      badge: 'Plan Builder'
    };
  }

  let best = null;
  state.routines.forEach(r => {
    const muscles = new Set();
    r.exercises.forEach(item => getExerciseById(item.exerciseId).primaryMuscles.forEach(m => muscles.add(m)));
    const arr = Array.from(muscles);
    const avgRec = arr.length ? Math.round(arr.reduce((a, m) => a + (rec.muscles[m]?.score || 100), 0) / arr.length) : 100;
    const isScheduledToday = Array.isArray(r.days) && r.days.includes(todayDay);
    const score = avgRec + (isScheduledToday ? 18 : 0);
    if (!best || score > best.score) {
      best = { routine: r, avgRec, isScheduledToday, score };
    }
  });

  if (rec.overall < 55) {
    return {
      title: `Recovery Day Suggested (${rec.overall}% ready)`,
      subtitle: `Multiple muscles are still recovering. Try light core/mobility or rest before hitting ${best.routine.name}.`,
      routineId: best.routine.id,
      badge: 'Recovery Focus'
    };
  }

  return {
    title: `Recommended Today: ${best.routine.name}`,
    subtitle: `${best.avgRec}% target muscle readiness${best.isScheduledToday ? ` · Scheduled for ${todayDay}` : ''} · ~${best.routine.estMinutes || 45}m (${prof.name})`,
    routineId: best.routine.id,
    badge: best.avgRec >= 85 ? 'Prime Readiness' : 'Good to Go'
  };
}

function renderTrainCoachCard() {
  const tip = getCoachDailyRecommendation();
  return `
    <div class="surface-card rounded-2xl p-3.5 mb-4 border-cyan-500/30 bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-violet-500/10">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap mb-0.5">
            <span class="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/35">✨ AI Coach</span>
            <span class="text-[10px] font-bold text-emerald-400">${escHtml(tip.badge)}</span>
            ${infoBtn('ai_coach')}
          </div>
          <div class="text-sm font-extrabold truncate">${escHtml(tip.title)}</div>
          <p class="text-[11px] text-muted mt-0.5">${escHtml(tip.subtitle)}</p>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          ${tip.routineId ? `<button onclick="startWorkoutFromRoutine('${escJs(tip.routineId)}')" class="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">▶ Start</button>` : ''}
          <button onclick="openCoachModal()" class="px-3 py-2 rounded-xl surface-elevated border border-cyan-500/35 text-cyan-300 font-extrabold text-xs hover:bg-cyan-500/15 transition">✨ Ask / Build Plan</button>
        </div>
      </div>
    </div>
  `;
}

/* ---------- Natural-Language Program Prompt Parser ---------- */
function parseCoachProgramPrompt(text) {
  const lower = String(text || '').toLowerCase();

  // Detect if user is asking to build/create/generate a routine or plan
  const hasBuildVerb = /\b(build|create|make|generate|design|give me|want to workout|want to train|plan|program|split|routine|schedule|workout \d|train \d)\b/.test(lower);
  const hasDuration = /(\d+(?:\.\d+)?)\s*(min|mins|minute|minutes|m\b|hr|hrs|hour|hours)/i.test(lower);
  const hasDaysCount = /(\d)\s*(?:days?|x|times?)(?:\s*(?:a|per|\/)\s*(?:week|wk))?/i.test(lower);
  const hasSplitWord = /\b(full[\s-]?body|upper[\s\/-]?lower|push[\s\/,-]?pull|ppl|bro split|calisthenics|bodyweight|dumbbell|dumbbells|glute|leg day|hiit|cardio|core)\b/i.test(lower);

  const isProgramRequest = (hasBuildVerb && (hasDaysCount || hasDuration || hasSplitWord)) || (hasDaysCount && (hasDuration || hasSplitWord));
  if (!isProgramRequest) return null;

  // 1. Parse explicit weekdays if mentioned
  const dayPatterns = [
    ['Mon', /\b(mon|monday)\b/i],
    ['Tue', /\b(tue|tues|tuesday)\b/i],
    ['Wed', /\b(wed|wednesday)\b/i],
    ['Thu', /\b(thu|thur|thurs|thursday)\b/i],
    ['Fri', /\b(fri|friday)\b/i],
    ['Sat', /\b(sat|saturday)\b/i],
    ['Sun', /\b(sun|sunday)\b/i]
  ];
  const explicitDays = dayPatterns.filter(([, re]) => re.test(lower)).map(([d]) => d);

  // 2. Parse number of days per week
  let daysCount = explicitDays.length || 3;
  const wordNumMap = { two: 2, three: 3, four: 4, five: 5, six: 6, one: 1 };
  const dayNumMatch = lower.match(/(\d)\s*(?:day|days|x|times?)/i);
  if (dayNumMatch) {
    daysCount = Math.max(1, Math.min(6, parseInt(dayNumMatch[1], 10)));
  } else {
    for (const [w, n] of Object.entries(wordNumMap)) {
      if (new RegExp(`\\b${w}\\s*(?:day|days|times?)\\b`, 'i').test(lower)) {
        daysCount = n;
        break;
      }
    }
  }

  // Assign default schedule days if not explicitly named
  const defaultDaySchedules = {
    1: ['Mon'],
    2: ['Mon', 'Thu'],
    3: ['Mon', 'Wed', 'Fri'],
    4: ['Mon', 'Tue', 'Thu', 'Fri'],
    5: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'],
    6: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };
  const assignedDays = explicitDays.length === daysCount ? explicitDays : (defaultDaySchedules[daysCount] || ['Mon', 'Wed', 'Fri']);

  // 3. Parse duration in minutes
  let minutes = 45;
  const hrMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:hr|hrs|hour|hours)\b/i);
  const minMatch = lower.match(/(\d+)\s*(?:min|mins|minute|minutes|m)\b/i);
  if (minMatch) minutes = Math.max(15, Math.min(120, parseInt(minMatch[1], 10)));
  else if (hrMatch) minutes = Math.max(20, Math.min(120, Math.round(parseFloat(hrMatch[1]) * 60)));

  // 4. Parse split preference
  let split = 'auto';
  if (/\bfull[\s-]?body\b/i.test(lower)) split = 'full_body';
  else if (/\bupper[\s\/-]?lower\b/i.test(lower)) split = 'upper_lower';
  else if (/\b(ppl|push[\s\/,-]?pull[\s\/,-]?leg|push pull)\b/i.test(lower)) split = 'ppl';
  else if (/\b(glute|glutes|lower body|legs only)\b/i.test(lower)) split = 'glutes_legs';
  else if (/\b(hiit|cardio|fat burn|conditioning)\b/i.test(lower) && !/\bstrength|muscle|hypertrophy\b/i.test(lower)) split = 'cardio_hiit';
  else if (/\bcore only|abs only\b/i.test(lower)) split = 'core';

  if (split === 'auto') {
    if (daysCount <= 3) split = 'full_body';
    else if (daysCount === 4) split = 'upper_lower';
    else split = 'ppl';
  }

  // 5. Parse equipment preference
  let equipMode = 'profile'; // 'profile' | 'bodyweight' | 'dumbbells' | 'machines' | 'gym'
  if (/\b(no weight|no equipment|bodyweight|calisthenics|at home without|zero equipment)\b/i.test(lower)) equipMode = 'bodyweight';
  else if (/\b(dumbbell|dumbbells|db only|home gym)\b/i.test(lower)) equipMode = 'dumbbells';
  else if (/\b(machine|machines|cable|cables)\b/i.test(lower)) equipMode = 'machines';
  else if (/\b(commercial gym|full gym|gym)\b/i.test(lower)) equipMode = 'gym';

  // 6. Parse training goal
  let goal = 'hypertrophy'; // 'strength' | 'hypertrophy' | 'fat_loss' | 'beginner'
  if (/\b(strength|stronger|heavy|power)\b/i.test(lower)) goal = 'strength';
  else if (/\b(fat loss|lose weight|cut|cutting|lean|burn|tone|conditioning)\b/i.test(lower)) goal = 'fat_loss';
  else if (/\b(beginner|new to|starting out|starter|just starting)\b/i.test(lower)) goal = 'beginner';

  return { daysCount, assignedDays, minutes, split, equipMode, goal, rawText: text };
}

/* ---------- Smart Program Generator (Reuses Templates OR Builds Custom) ---------- */
function getCoachAllowedEquipment(equipMode) {
  if (equipMode === 'bodyweight') return ['Bodyweight', 'Cardio/Bodyweight'];
  if (equipMode === 'dumbbells') return ['Dumbbell', 'Barbell/Dumbbell', 'Bodyweight', 'Cardio/Bodyweight'];
  if (equipMode === 'machines') return ['Machine', 'Cable', 'Bodyweight'];
  if (equipMode === 'gym') return ['Machine', 'Cable', 'Barbell/Dumbbell', 'Dumbbell', 'Bodyweight', 'Cardio/Bodyweight'];
  return getActiveProfile().types;
}

function getGoalPrescription(goal, minutes) {
  if (goal === 'strength') {
    return { minReps: 6, maxReps: 10, compoundRest: minutes <= 35 ? 90 : 120, isoRest: 60 };
  }
  if (goal === 'fat_loss') {
    return { minReps: 10, maxReps: 15, compoundRest: 60, isoRest: 45 };
  }
  if (goal === 'beginner') {
    return { minReps: 8, maxReps: 12, compoundRest: 90, isoRest: 60 };
  }
  return { minReps: 8, maxReps: 12, compoundRest: minutes <= 35 ? 75 : 90, isoRest: 60 };
}

function getTimeBudgetCounts(minutes) {
  if (minutes <= 25) return { exerciseCount: 4, baseSets: 2 };
  if (minutes <= 35) return { exerciseCount: 4, baseSets: 3 };
  if (minutes <= 50) return { exerciseCount: 5, baseSets: 3 };
  if (minutes <= 65) return { exerciseCount: 6, baseSets: 3 };
  return { exerciseCount: 7, baseSets: 4 };
}

function estimateRoutineMinutes(exercises) {
  let totalSec = 180; // 3 min warm-up/setup buffer
  exercises.forEach(item => {
    const sets = item.sets || 3;
    const rest = item.rest || 75;
    totalSec += sets * (40 + rest);
  });
  return Math.max(15, Math.round(totalSec / 60 / 5) * 5);
}

function pickFromPool(poolIds, allowedEquip, usedIds, variationSeed = 0) {
  const valid = poolIds
    .map(id => getExerciseById(id))
    .filter(ex => ex && ex.id && allowedEquip.includes(ex.equipment));
  if (!valid.length) return null;

  const unused = valid.filter(ex => !usedIds.has(ex.id));
  const candidates = unused.length ? unused : valid;
  const pick = candidates[variationSeed % candidates.length];
  usedIds.add(pick.id);
  return pick;
}

function adaptTemplateForSpec(templateId, nameOverride, daysArr, spec) {
  const tpl = CURATED_TEMPLATES.find(t => t.id === templateId);
  if (!tpl) return null;
  const budget = getTimeBudgetCounts(spec.minutes);
  const rx = getGoalPrescription(spec.goal, spec.minutes);
  const allowedEquip = getCoachAllowedEquipment(spec.equipMode);

  // Filter template exercises to allowed equipment; if too few remain, return null so custom builder takes over
  const compatible = tpl.exercises.filter(item => allowedEquip.includes(getExerciseById(item.exerciseId).equipment));
  if (compatible.length < Math.min(3, budget.exerciseCount)) return null;

  const trimmed = compatible.slice(0, budget.exerciseCount).map((item, idx) => {
    const ex = getExerciseById(item.exerciseId);
    return {
      exerciseId: item.exerciseId,
      sets: budget.baseSets,
      minReps: ex.isTimed ? 30 : rx.minReps,
      maxReps: ex.isTimed ? 60 : rx.maxReps,
      rest: idx < 3 ? rx.compoundRest : rx.isoRest,
      ...(item.superset ? { superset: item.superset } : {})
    };
  });

  return {
    name: nameOverride || tpl.name,
    days: daysArr,
    estMinutes: estimateRoutineMinutes(trimmed),
    source: `Adapted from "${tpl.name}" template`,
    exercises: trimmed
  };
}

function buildCustomSessionFromSlots(name, daysArr, slotPools, spec, usedAcrossWeek, variationSeed) {
  const budget = getTimeBudgetCounts(spec.minutes);
  const rx = getGoalPrescription(spec.goal, spec.minutes);
  const allowedEquip = getCoachAllowedEquipment(spec.equipMode);
  const sessionUsed = new Set();
  const exercises = [];

  for (let i = 0; i < slotPools.length && exercises.length < budget.exerciseCount; i++) {
    // Prefer exercises not yet used in this session, and vary across week
    const pool = slotPools[i];
    const ex = pickFromPool(pool, allowedEquip, usedAcrossWeek, variationSeed + i)
      || pickFromPool(pool, allowedEquip, sessionUsed, variationSeed + i);
    if (!ex || sessionUsed.has(ex.id)) continue;
    sessionUsed.add(ex.id);
    const isIso = ['Biceps', 'Triceps', 'Calves', 'Core'].some(m => ex.primaryMuscles.includes(m));
    exercises.push({
      exerciseId: ex.id,
      sets: (i >= 4 && spec.minutes <= 45) ? Math.max(2, budget.baseSets - 1) : budget.baseSets,
      minReps: ex.isTimed ? 30 : (isIso ? rx.minReps + 2 : rx.minReps),
      maxReps: ex.isTimed ? 60 : (isIso ? rx.maxReps + 3 : rx.maxReps),
      rest: isIso ? rx.isoRest : rx.compoundRest
    });
  }

  return {
    name,
    days: daysArr,
    estMinutes: estimateRoutineMinutes(exercises),
    source: 'Custom built by AI Coach',
    exercises
  };
}

function generateCoachProgram(spec, variationSeed = 0) {
  // Movement pattern pools (ordered for machines/gym, dumbbells, and bodyweight fallback)
  const POOLS = {
    hPush: ['chest_press_machine', 'incline_chest_press_machine', 'db_bench_press', 'incline_db_press', 'push_up'],
    vPush: ['shoulder_press_machine', 'db_shoulder_press', 'db_lateral_raise', 'push_up'],
    hPull: ['seated_cable_row', 'single_arm_db_row', 'cable_face_pull', 'pull_up'],
    vPull: ['lat_pulldown', 'pull_up', 'single_arm_db_row', 'seated_cable_row'],
    quad: ['leg_press', 'hack_squat', 'db_goblet_squat', 'bulgarian_split_squat', 'leg_extension', 'bodyweight_squat', 'walking_lunge'],
    hinge: ['db_rdl', 'seated_leg_curl', 'hip_thrust', 'walking_lunge', 'bulgarian_split_squat'],
    arms: ['cable_tricep_pushdown', 'db_bicep_curl', 'bench_dip', 'db_lateral_raise', 'cable_face_pull'],
    calvesCore: ['cable_crunch', 'plank', 'standing_calf_raise', 'dead_bug', 'lying_leg_raise', 'russian_twist'],
    hiit: ['jumping_jacks', 'high_knees', 'mountain_climbers', 'burpees', 'bodyweight_squat']
  };

  const usedAcrossWeek = new Set();
  const routines = [];

  if (spec.split === 'full_body') {
    // Build distinct Full Body A / B / C sessions across the requested days so muscles stay balanced without monotony
    const fullBodyBlueprints = [
      { label: 'Full Body A — Push & Quads', slots: [POOLS.quad, POOLS.hPush, POOLS.hPull, POOLS.hinge, POOLS.vPush, POOLS.arms, POOLS.calvesCore] },
      { label: 'Full Body B — Pull & Posterior', slots: [POOLS.hinge, POOLS.vPull, POOLS.hPush, POOLS.quad, POOLS.arms, POOLS.calvesCore, POOLS.hPull] },
      { label: 'Full Body C — Balanced & Core', slots: [POOLS.quad, POOLS.vPush, POOLS.hPull, POOLS.hinge, POOLS.vPull, POOLS.calvesCore, POOLS.arms] }
    ];

    for (let d = 0; d < spec.daysCount; d++) {
      const dayTag = [spec.assignedDays[d % spec.assignedDays.length]];
      // If 1 day or bodyweight/dumbbell single template matches cleanly on day 0, reuse template on 1-day plans
      if (spec.daysCount === 1 && spec.equipMode === 'bodyweight') {
        const adapted = adaptTemplateForSpec('tpl_calisthenics', 'Full Body Bodyweight', dayTag, spec);
        if (adapted) { routines.push(adapted); continue; }
      }
      if (spec.daysCount === 1 && spec.equipMode === 'dumbbells') {
        const adapted = adaptTemplateForSpec('tpl_db_full', 'Dumbbell Full Body', dayTag, spec);
        if (adapted) { routines.push(adapted); continue; }
      }
      const bp = fullBodyBlueprints[d % fullBodyBlueprints.length];
      const title = spec.daysCount === 1 ? 'Full Body Strength' : bp.label;
      routines.push(buildCustomSessionFromSlots(title, dayTag, bp.slots, spec, usedAcrossWeek, variationSeed + d));
    }
  } else if (spec.split === 'upper_lower') {
    const upperSlots = [POOLS.hPush, POOLS.hPull, POOLS.vPush, POOLS.vPull, POOLS.arms, POOLS.arms, POOLS.calvesCore];
    const lowerSlots = [POOLS.quad, POOLS.hinge, POOLS.quad, POOLS.hinge, POOLS.calvesCore, POOLS.calvesCore, POOLS.arms];
    for (let d = 0; d < spec.daysCount; d++) {
      const dayTag = [spec.assignedDays[d % spec.assignedDays.length]];
      const isUpper = d % 2 === 0;
      const suffix = spec.daysCount >= 4 ? (d < 2 ? ' A' : ' B') : '';
      if (isUpper && d === 0 && spec.equipMode !== 'bodyweight' && spec.equipMode !== 'dumbbells') {
        const adapted = adaptTemplateForSpec('tpl_upper_hyper', `Upper Body${suffix}`, dayTag, spec);
        if (adapted) { routines.push(adapted); continue; }
      }
      if (!isUpper && d === 1 && spec.equipMode !== 'bodyweight' && spec.equipMode !== 'dumbbells') {
        const adapted = adaptTemplateForSpec('tpl_legs', `Lower Body${suffix}`, dayTag, spec);
        if (adapted) { routines.push(adapted); continue; }
      }
      routines.push(buildCustomSessionFromSlots(
        isUpper ? `Upper Body${suffix}` : `Lower Body & Core${suffix}`,
        dayTag,
        isUpper ? upperSlots : lowerSlots,
        spec,
        usedAcrossWeek,
        variationSeed + d
      ));
    }
  } else if (spec.split === 'ppl') {
    const pplDefs = [
      { tpl: 'tpl_push', name: 'Push Day', slots: [POOLS.hPush, POOLS.hPush, POOLS.vPush, POOLS.arms, POOLS.arms, POOLS.calvesCore] },
      { tpl: 'tpl_pull', name: 'Pull Day', slots: [POOLS.vPull, POOLS.hPull, POOLS.hPull, POOLS.vPull, POOLS.arms, POOLS.calvesCore] },
      { tpl: 'tpl_legs', name: 'Leg Day', slots: [POOLS.quad, POOLS.hinge, POOLS.quad, POOLS.hinge, POOLS.calvesCore, POOLS.calvesCore] }
    ];
    for (let d = 0; d < spec.daysCount; d++) {
      const dayTag = [spec.assignedDays[d % spec.assignedDays.length]];
      const def = pplDefs[d % 3];
      const suffix = spec.daysCount > 3 ? (d < 3 ? ' A' : ' B') : '';
      const adapted = (d < 3) ? adaptTemplateForSpec(def.tpl, `${def.name}${suffix}`, dayTag, spec) : null;
      if (adapted) routines.push(adapted);
      else routines.push(buildCustomSessionFromSlots(`${def.name}${suffix}`, dayTag, def.slots, spec, usedAcrossWeek, variationSeed + d));
    }
  } else if (spec.split === 'glutes_legs') {
    for (let d = 0; d < spec.daysCount; d++) {
      const dayTag = [spec.assignedDays[d % spec.assignedDays.length]];
      const adapted = d === 0 ? adaptTemplateForSpec('tpl_glutes_hams', 'Glutes & Hamstrings', dayTag, spec) : null;
      if (adapted) routines.push(adapted);
      else routines.push(buildCustomSessionFromSlots(`Lower Body & Glutes ${d + 1}`, dayTag, [POOLS.hinge, POOLS.quad, POOLS.hinge, POOLS.quad, POOLS.calvesCore], spec, usedAcrossWeek, variationSeed + d));
    }
  } else if (spec.split === 'cardio_hiit') {
    for (let d = 0; d < spec.daysCount; d++) {
      const dayTag = [spec.assignedDays[d % spec.assignedDays.length]];
      const adapted = adaptTemplateForSpec('tpl_cardio_hiit', spec.daysCount > 1 ? `Cardio & HIIT ${d + 1}` : 'Cardio & HIIT Burner', dayTag, spec);
      if (adapted) routines.push(adapted);
      else routines.push(buildCustomSessionFromSlots(`HIIT Conditioning ${d + 1}`, dayTag, [POOLS.hiit, POOLS.hiit, POOLS.calvesCore, POOLS.hPush, POOLS.quad], spec, usedAcrossWeek, variationSeed + d));
    }
  } else {
    for (let d = 0; d < spec.daysCount; d++) {
      const dayTag = [spec.assignedDays[d % spec.assignedDays.length]];
      const adapted = adaptTemplateForSpec('tpl_core_circuit', spec.daysCount > 1 ? `Core & Stability ${d + 1}` : 'Core & Stability Circuit', dayTag, spec);
      if (adapted) routines.push(adapted);
      else routines.push(buildCustomSessionFromSlots(`Core Circuit ${d + 1}`, dayTag, [POOLS.calvesCore, POOLS.calvesCore, POOLS.calvesCore, POOLS.calvesCore], spec, usedAcrossWeek, variationSeed + d));
    }
  }

  const planId = 'plan_' + (++coachPlanCounter) + '_' + Date.now();
  const planObj = { id: planId, spec, variationSeed, routines };
  coachPendingPlans[planId] = planObj;
  return planObj;
}

async function applyCoachPlan(planId, mode = 'add') {
  const plan = coachPendingPlans[planId];
  if (!plan || !plan.routines.length) { showToast('Plan expired — generate a new one', 'red'); return; }

  await createRecoverySnapshot(`Before AI Coach Plan (${mode})`);

  if (mode === 'templates') {
    if (!Array.isArray(state.customTemplates)) state.customTemplates = [];
    plan.routines.forEach((r, idx) => {
      state.customTemplates.unshift({
        id: `ctpl_coach_${Date.now()}_${idx}`,
        name: r.name,
        category: 'Custom',
        estMinutes: r.estMinutes,
        desc: `${r.exercises.length} exercises · Built by IronFlow AI Coach`,
        exercises: JSON.parse(JSON.stringify(r.exercises))
      });
    });
    saveState({ trackChange: true, immediateCloud: true });
    showToast(`Saved ${plan.routines.length} custom template${plan.routines.length > 1 ? 's' : ''}!`);
    return;
  }

  const built = plan.routines.map((r, idx) => ({
    id: `r_coach_${Date.now()}_${idx}`,
    folderId: 'my_routines',
    name: r.name,
    days: Array.isArray(r.days) ? [...r.days] : [],
    estMinutes: r.estMinutes || 45,
    exercises: JSON.parse(JSON.stringify(r.exercises))
  }));

  if (mode === 'replace') {
    state.routines = built;
  } else {
    state.routines = [...state.routines, ...built];
  }

  saveState({ trackChange: true, immediateCloud: true });
  trainDayFilter = 'All';
  closeModal();
  switchTab('train');
  showToast(mode === 'replace' ? `Replaced routines with your ${built.length}-day AI plan!` : `Added ${built.length} AI Coach routine${built.length > 1 ? 's' : ''}!`);
}

function regenerateCoachPlan(planId) {
  const prev = coachPendingPlans[planId];
  if (!prev) return;
  const nextPlan = generateCoachProgram(prev.spec, (prev.variationSeed || 0) + 1);
  coachMessages.push({
    role: 'coach',
    html: renderCoachPlanResponseHTML(nextPlan, true)
  });
  renderCoachModal();
}

function renderCoachPlanResponseHTML(plan, isVariation = false) {
  const s = plan.spec;
  const splitLabelMap = {
    full_body: 'Full Body', upper_lower: 'Upper / Lower', ppl: 'Push / Pull / Legs',
    glutes_legs: 'Glutes & Legs', cardio_hiit: 'Cardio & HIIT', core: 'Core & Stability'
  };
  const goalLabelMap = {
    hypertrophy: 'Muscle Growth', strength: 'Strength', fat_loss: 'Fat Loss & Conditioning', beginner: 'Beginner Foundations'
  };

  return `
    <div>
      <p class="mb-2.5">${isVariation ? 'Here is a fresh exercise variation for your' : 'I built a'} <b>${s.daysCount}-day ${splitLabelMap[s.split] || 'Custom'}</b> plan (~<b>${s.minutes} mins</b>/session · ${goalLabelMap[s.goal] || 'Balanced'}):</p>
      <div class="space-y-2 mb-3">
        ${plan.routines.map(r => `
          <div class="surface-card rounded-xl p-2.5 border border-white/10">
            <div class="flex items-center justify-between gap-2 mb-1">
              <div class="font-extrabold text-xs text-emerald-400 truncate">${escHtml(r.name)}</div>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 shrink-0">${escHtml(r.days.join(', '))} · ~${r.estMinutes}m</span>
            </div>
            <div class="text-[10px] text-muted mb-1.5">${escHtml(r.source)}</div>
            <div class="space-y-0.5">
              ${r.exercises.map(exItem => {
                const ex = getExerciseById(exItem.exerciseId);
                return `<div class="flex justify-between text-[11px]"><span class="truncate pr-2">${escHtml(ex.name)}</span><span class="text-muted tabular-nums shrink-0">${exItem.sets}×${exItem.minReps}-${exItem.maxReps} · ${exItem.rest}s</span></div>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      <div class="grid grid-cols-2 gap-1.5 mb-1.5">
        <button type="button" onclick="applyCoachPlan('${escJs(plan.id)}','add')" class="py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-[11px]">+ Add to Routines</button>
        <button type="button" onclick="applyCoachPlan('${escJs(plan.id)}','replace')" class="py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/35 font-extrabold text-[11px]">Replace Routines</button>
      </div>
      <div class="grid grid-cols-2 gap-1.5">
        <button type="button" onclick="applyCoachPlan('${escJs(plan.id)}','templates')" class="py-1.5 rounded-xl surface-card font-bold text-[11px] text-muted hover:text-emerald-400">★ Save as Templates</button>
        <button type="button" onclick="regenerateCoachPlan('${escJs(plan.id)}')" class="py-1.5 rounded-xl surface-card font-bold text-[11px] text-muted hover:text-cyan-400">🔄 New Variation</button>
      </div>
    </div>
  `;
}

/* ---------- Built-In Local Smart Coach Responder ---------- */
function buildLocalCoachReply(userText) {
  const lower = String(userText || '').toLowerCase();

  // 1. Check if it's a program / routine generation request
  const spec = parseCoachProgramPrompt(userText);
  if (spec) {
    const plan = generateCoachProgram(spec, 0);
    return renderCoachPlanResponseHTML(plan, false);
  }

  // 2. Check if asking about a specific exercise's form or technique
  const matchedEx = state.exercises.find(ex => lower.includes(ex.name.toLowerCase()) || (ex.name.length > 6 && lower.includes(ex.name.toLowerCase().replace('machine', '').trim())));
  if (matchedEx && /\b(how|form|cue|tips?|mistake|technique|do a|do the|perform|video)\b/i.test(lower)) {
    return `
      <div>
        <div class="font-extrabold text-emerald-400 mb-1">${escHtml(matchedEx.name)} (${escHtml(matchedEx.equipment)})</div>
        <div class="text-[11px] text-muted mb-2">Primary: <b>${escHtml(matchedEx.primaryMuscles.join(', '))}</b></div>
        <ul class="list-disc pl-4 space-y-1 text-xs mb-2">${(matchedEx.cues || []).map(c => `<li>${escHtml(c)}</li>`).join('')}</ul>
        ${matchedEx.mistakes?.length ? `<div class="text-[11px] text-rose-300 mb-2"><b>Avoid:</b> ${escHtml(matchedEx.mistakes.join(' '))}</div>` : ''}
        <button type="button" onclick="openExerciseDetailModal('${escJs(matchedEx.id)}')" class="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/35 text-xs font-extrabold">▶ Watch Quick Form Video</button>
      </div>
    `;
  }

  // 3. Today's workout / readiness recommendation
  if (/\b(today|what should i train|recommend|next workout|ready|readiness)\b/i.test(lower)) {
    const rec = computeMuscleRecovery();
    const tip = getCoachDailyRecommendation();
    const fatigued = ALL_MUSCLES.filter(m => rec.muscles[m].score < 65);
    const fresh = ALL_MUSCLES.filter(m => rec.muscles[m].score >= 85);
    return `
      <div>
        <p class="mb-2">Your overall readiness is <b class="${getRecoveryColor(rec.overall).text}">${rec.overall}%</b>.</p>
        <p class="mb-2"><b>${escHtml(tip.title)}</b> — ${escHtml(tip.subtitle)}</p>
        ${fresh.length ? `<div class="text-[11px] text-emerald-300 mb-1"><b>Fresh (85%+):</b> ${fresh.join(', ')}</div>` : ''}
        ${fatigued.length ? `<div class="text-[11px] text-amber-300 mb-2"><b>Still Recovering:</b> ${fatigued.map(m => `${m} (${rec.muscles[m].score}%)`).join(', ')}</div>` : ''}
        <div class="flex gap-2 mt-2">
          ${tip.routineId ? `<button type="button" onclick="closeModal(); startWorkoutFromRoutine('${escJs(tip.routineId)}'); switchTab('train');" class="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">▶ Start Recommended</button>` : ''}
          <button type="button" onclick="closeModal(); switchTab('progress');" class="px-3 py-2 rounded-xl surface-card font-bold text-xs text-cyan-400">Open Body Map</button>
        </div>
      </div>
    `;
  }

  // 4. Progression, PRs & Plateau audit
  if (/\b(plateau|progress|progression|pr|prs|overload|stronger|stuck|increase weight)\b/i.test(lower)) {
    if (!state.history.length) {
      return `You haven't logged any workouts yet! Complete 1–2 sessions and I'll track your PRs, detect plateaus, and tell you exactly when to bump up weight or reps.`;
    }
    const readyToBump = [];
    const seen = new Set();
    state.routines.forEach(r => r.exercises.forEach(item => {
      if (seen.has(item.exerciseId)) return;
      seen.add(item.exerciseId);
      const p = getSmartProgression(item.exerciseId, item.minReps, item.maxReps);
      if (p) readyToBump.push({ name: getExerciseById(item.exerciseId).name, badge: p.badge });
    }));
    const block = getBlockInfo(state.periodization.currentWeek);
    return `
      <div>
        <p class="mb-2">You've logged <b>${state.history.length}</b> session${state.history.length > 1 ? 's' : ''} and are in <b>Week ${state.periodization.currentWeek}: ${block.name}</b> (${block.rpe}).</p>
        ${readyToBump.length ? `
          <div class="mb-2">
            <div class="text-[11px] font-extrabold text-emerald-400 uppercase mb-1">Ready to Progress Next Session:</div>
            <ul class="list-disc pl-4 space-y-0.5 text-xs">${readyToBump.slice(0, 5).map(x => `<li><b>${escHtml(x.name)}</b>: ${escHtml(x.badge)}</li>`).join('')}</ul>
          </div>
        ` : `<p class="text-xs text-muted mb-2">Keep pushing reps toward the top of your target rep range on each lift—once all working sets hit the top rep target, I'll flag a weight bump.</p>`}
        <p class="text-[11px] text-muted"><b>Stuck on a lift?</b> Add 30s rest, try a 1-week deload (Week 4), or swap to a fresh variation for 4 weeks.</p>
      </div>
    `;
  }

  // 5. Calories, Protein, BMI, RMR, TDEE, Nutrition
  if (/\b(calorie|calories|kcal|protein|macro|macros|diet|eat|nutrition|bmi|rmr|tdee|cut|bulk|lose weight)\b/i.test(lower)) {
    const smart = computeSmartBodyAnalytics();
    if (!smart.tdee) {
      return `
        <div>
          <p class="mb-2">Set your <b>Height, Age &amp; Current Weight</b> in Body Profile so I can calculate your exact RMR, daily calories, and protein targets.</p>
          <button type="button" onclick="openBodyProfileModal()" class="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">Open Body Profile</button>
        </div>
      `;
    }
    return `
      <div>
        <p class="mb-2">Based on your Body Profile (<b>${displayWeight(smart.weightKg)} ${unitLabel()}</b>, <b>${formatHeightDisplay(smart.heightCm)}</b>):</p>
        <div class="grid grid-cols-2 gap-1.5 mb-2 text-xs">
          <div class="surface-card rounded-xl p-2"><div class="text-[10px] text-muted">RMR (${smart.rmrFormula})</div><div class="font-black text-cyan-400">${smart.rmr.toLocaleString()} kcal</div></div>
          <div class="surface-card rounded-xl p-2"><div class="text-[10px] text-muted">Maintenance (TDEE)</div><div class="font-black text-emerald-400">${smart.tdee.toLocaleString()} kcal</div></div>
          <div class="surface-card rounded-xl p-2"><div class="text-[10px] text-muted">Fat Loss Cut</div><div class="font-black text-amber-400">${smart.cutKcal.toLocaleString()} kcal</div></div>
          <div class="surface-card rounded-xl p-2"><div class="text-[10px] text-muted">Daily Protein</div><div class="font-black">${smart.proteinMin}–${smart.proteinMax} g</div></div>
        </div>
        <p class="text-[11px] text-muted">Hit your protein goal every day and weigh in 2–3×/week to track the trend.</p>
      </div>
    `;
  }

  // 6. Soreness / Deload / Fatigue
  if (/\b(sore|soreness|tired|fatigue|fatigued|deload|recovery|hurt|pain|rest day)\b/i.test(lower)) {
    const rec = computeMuscleRecovery();
    const soreMuscles = ALL_MUSCLES.filter(m => rec.muscles[m].score < 70);
    return `
      <div>
        <p class="mb-2">Overall recovery is <b>${rec.overall}%</b>. ${soreMuscles.length ? `Fatigued right now: <b>${soreMuscles.map(m => `${m} (${rec.muscles[m].score}%)`).join(', ')}</b>.` : 'No major muscle fatigue detected from recent logs.'}</p>
        <p class="text-xs text-muted mb-2">If a muscle feels genuinely beat up, tap it on the <b>Body Map</b> to override soreness, or switch your 4-Week Block to <b>Week 4: Deload (70% weight, -1 set)</b> to clear fatigue without losing strength.</p>
        <div class="flex gap-2">
          <button type="button" onclick="openPeriodizationModal()" class="px-3 py-1.5 rounded-xl bg-violet-500/20 text-violet-300 border border-violet-500/35 text-xs font-extrabold">4-Week Block ⚙</button>
          <button type="button" onclick="closeModal(); switchTab('progress');" class="px-3 py-1.5 rounded-xl surface-card text-xs font-bold text-cyan-400">Body Map</button>
        </div>
      </div>
    `;
  }

  // Default helpful guidance
  return `
    <div>
      <p class="mb-2">I can build custom multi-day programs or coach you using your live IronFlow data! Try asking:</p>
      <ul class="list-disc pl-4 space-y-1 text-xs text-muted">
        <li><b>"I want to workout 3 days a week for 45 mins full body"</b></li>
        <li><b>"Build a 4 day upper lower plan for 50 mins dumbbell only"</b></li>
        <li><b>"What should I train today?"</b></li>
        <li><b>"Check my progression and plateaus"</b></li>
        <li><b>"What should my calories and protein be?"</b></li>
        <li><b>"Form tips for Lat Pulldown"</b></li>
      </ul>
    </div>
  `;
}

/* ---------- Optional Live Gemini LLM Reply (when user adds their own key) ---------- */
async function fetchGeminiCoachReply(userText) {
  const apiKey = getCoachApiKey();
  if (!apiKey) return null;

  const rec = computeMuscleRecovery();
  const smart = computeSmartBodyAnalytics();
  const contextSummary = [
    `User routines: ${state.routines.map(r => `${r.name} (${r.days?.join('/') || 'Any'}, ${r.estMinutes}m)`).join('; ') || 'None'}`,
    `Active equipment profile: ${getActiveProfile().name}`,
    `Periodization: Week ${state.periodization.currentWeek} (${getBlockInfo(state.periodization.currentWeek).name})`,
    `Overall muscle readiness: ${rec.overall}%`,
    `Workouts logged: ${state.history.length}`,
    smart.weightKg ? `Weight: ${smart.weightKg}kg, Height: ${smart.heightCm || 'unset'}cm, BMI: ${smart.bmi || 'n/a'}, TDEE: ${smart.tdee || 'n/a'} kcal, Protein target: ${smart.proteinMin || 'n/a'}-${smart.proteinMax || 'n/a'}g` : 'Body profile not fully set'
  ].join('\n');

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: `You are IronFlow AI Coach, a concise, practical, encouraging strength & hypertrophy coach inside a gym tracker app. Use the user's live app context below. Keep answers under 140 words with crisp bullet points. Never give medical diagnoses.\n\nLIVE USER CONTEXT:\n${contextSummary}` }]
      },
      contents: [{ role: 'user', parts: [{ text: userText }] }]
    })
  });
  if (!res.ok) throw new Error('Gemini API request failed');
  const data = await res.json();
  const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!txt) throw new Error('Empty Gemini response');
  return `<div class="whitespace-pre-line">${escHtml(txt).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</div>`;
}

/* ---------- Coach Modal UI ---------- */
function openCoachModal(initialPrompt = '') {
  if (!coachMessages.length) {
    const tip = getCoachDailyRecommendation();
    coachMessages.push({
      role: 'coach',
      html: `
        <div>
          <p class="mb-1.5">Hey! I'm your <b>IronFlow AI Coach</b>. Tell me your schedule, time limit, and style (e.g. <i>"3 days a week for 45 mins full body"</i>) and I'll build your routines—or ask me about today's workout, recovery, PRs, or calories.</p>
          <div class="text-[11px] text-emerald-400 font-bold">Today's pick: ${escHtml(tip.title)}</div>
        </div>
      `
    });
  }
  renderCoachModal();
  if (initialPrompt) {
    submitCoachPrompt(initialPrompt);
  }
}

function renderCoachModal() {
  const hasKey = !!getCoachApiKey();
  openModal(`
    <div class="flex flex-col h-[88vh] sm:h-[82vh]">
      <!-- Header -->
      <div class="p-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-base shrink-0">✨</div>
          <div class="min-w-0">
            <h3 class="text-base font-black leading-none flex items-center gap-1.5">AI Coach <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${hasKey ? 'bg-cyan-500/20 text-cyan-300' : 'bg-emerald-500/20 text-emerald-400'}">${hasKey ? 'Gemini Live' : 'Smart Local'}</span></h3>
            <p class="text-[11px] text-muted mt-0.5 truncate">Custom plan builder · Recovery &amp; PR coaching</p>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="coachShowSettings=!coachShowSettings; renderCoachModal();" title="AI Coach Settings" class="p-2 rounded-xl surface-elevated text-muted hover:text-cyan-400 text-xs font-bold">⚙</button>
          <button type="button" onclick="coachMessages=[]; openCoachModal();" title="Clear Chat" class="px-2.5 py-1.5 rounded-xl surface-elevated text-muted hover:text-white text-[11px] font-bold">Clear</button>
          <button type="button" onclick="closeModal()" class="p-2 rounded-xl surface-elevated text-muted">✕</button>
        </div>
      </div>

      ${coachShowSettings ? `
        <div class="p-4 border-b border-white/10 surface-elevated shrink-0 space-y-2">
          <div class="text-xs font-extrabold text-cyan-400">Optional: Connect Free Gemini API Key</div>
          <p class="text-[11px] text-muted">IronFlow's built-in coach &amp; program builder already works 100% free and offline. Optionally add a personal Gemini API key (stored only on this device) for open-ended AI chat.</p>
          <div class="flex gap-2">
            <input id="coach-api-key-input" type="password" value="${escHtml(getCoachApiKey())}" placeholder="AIza... (leave blank for built-in coach)" class="flex-1 px-3 py-2 rounded-xl surface-card text-xs font-mono"/>
            <button type="button" onclick="saveCoachApiKey()" class="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">Save</button>
          </div>
        </div>
      ` : ''}

      <!-- Quick Prompt Chips -->
      <div class="px-4 py-2 border-b border-white/5 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
        ${COACH_QUICK_PROMPTS.map(q => `
          <button type="button" onclick="submitCoachPrompt('${escJs(q.prompt)}')" class="px-3 py-1.5 rounded-full surface-elevated hover:border-emerald-500/40 border border-transparent text-[11px] font-bold text-muted hover:text-emerald-400 shrink-0 transition">${escHtml(q.label)}</button>
        `).join('')}
      </div>

      <!-- Chat Thread -->
      <div id="coach-chat-scroll" class="flex-1 overflow-y-auto p-4 space-y-3">
        ${coachMessages.map(m => m.role === 'user' ? `
          <div class="flex justify-end">
            <div class="max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2.5 bg-emerald-500 text-slate-950 text-xs font-bold leading-relaxed">${escHtml(m.text)}</div>
          </div>
        ` : `
          <div class="flex justify-start">
            <div class="max-w-[94%] rounded-2xl rounded-bl-md px-3.5 py-3 surface-elevated text-xs leading-relaxed">${m.html}</div>
          </div>
        `).join('')}
      </div>

      <!-- Composer -->
      <form onsubmit="handleCoachFormSubmit(event)" class="p-3 border-t border-white/10 flex gap-2 shrink-0">
        <input id="coach-input" type="text" placeholder="e.g. 3 days/wk for 45 mins full body, or ask anything..." class="flex-1 px-3.5 py-2.5 rounded-xl surface-elevated text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"/>
        <button id="coach-send-btn" type="submit" class="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shrink-0">Send</button>
      </form>
    </div>
  `);

  const sc = document.getElementById('coach-chat-scroll');
  if (sc) sc.scrollTop = sc.scrollHeight;
}

function handleCoachFormSubmit(event) {
  event.preventDefault();
  const input = document.getElementById('coach-input');
  const text = (input?.value || '').trim();
  if (!text) return;
  input.value = '';
  submitCoachPrompt(text);
}

async function submitCoachPrompt(text) {
  const clean = String(text || '').trim();
  if (!clean) return;
  coachMessages.push({ role: 'user', text: clean });

  // Always use the instant structured engine for program generation so users get 1-tap Save/Apply cards
  const isProgram = !!parseCoachProgramPrompt(clean);
  if (isProgram || !getCoachApiKey()) {
    coachMessages.push({ role: 'coach', html: buildLocalCoachReply(clean) });
    renderCoachModal();
    return;
  }

  // Optional Gemini live answer with automatic fallback to local coach
  coachMessages.push({ role: 'coach', html: '<span class="text-cyan-300 font-bold">Thinking…</span>' });
  renderCoachModal();
  try {
    const replyHtml = await fetchGeminiCoachReply(clean);
    coachMessages[coachMessages.length - 1] = { role: 'coach', html: replyHtml || buildLocalCoachReply(clean) };
  } catch (err) {
    coachMessages[coachMessages.length - 1] = { role: 'coach', html: buildLocalCoachReply(clean) };
  }
  renderCoachModal();
}
