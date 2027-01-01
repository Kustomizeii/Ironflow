/*************************************************************************
 * 3. VERIFIED 36-EXERCISE LIBRARY (ALL WITH VALIDATED YOUTUBE SHORTS)
 *************************************************************************/
const ALL_MUSCLES = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core'];
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DEFAULT_EQUIPMENT_PROFILES = [
  {
    id: 'commercial_gym',
    name: 'Commercial Gym',
    types: ['Machine', 'Cable', 'Barbell/Dumbbell', 'Dumbbell', 'Bodyweight', 'Cardio/Bodyweight'],
    barWeight: 20,
    plates: [25, 20, 15, 10, 5, 2.5, 1.25],
    machinePinStep: 2.5,
    dumbbellStep: 2
  },
  {
    id: 'home_dumbbells',
    name: 'Home Dumbbells',
    types: ['Dumbbell', 'Barbell/Dumbbell', 'Bodyweight', 'Cardio/Bodyweight'],
    barWeight: 0,
    plates: [],
    machinePinStep: 2.5,
    dumbbellStep: 2
  },
  {
    id: 'calisthenics_minimal',
    name: 'Calisthenics / Minimal',
    types: ['Bodyweight', 'Cardio/Bodyweight'],
    barWeight: 0,
    plates: [],
    machinePinStep: 2.5,
    dumbbellStep: 2
  }
];

const DEFAULT_EXERCISES = [
  {
    id: 'chest_press_machine', name: 'Chest Press Machine', equipment: 'Machine',
    primaryMuscles: ['Chest'], secondaryMuscles: ['Shoulders', 'Triceps'],
    youtubeId: 'Qu7-ceCvq7w', duration: '11s', videoTitle: 'The PERFECT Machine Chest Press',
    guideUrl: 'https://www.strengthlog.com/machine-chest-press/', defaultRest: 90,
    cues: ['Adjust seat so handles align with mid-chest.', 'Pinch shoulder blades back flat against the pad.', 'Press smoothly to soft elbows, lower in 2 seconds.'],
    mistakes: ['Letting shoulders roll forward at lockout.', 'Bouncing the weight stack at the bottom.']
  },
  {
    id: 'incline_chest_press_machine', name: 'Incline Chest Press Machine', equipment: 'Machine',
    primaryMuscles: ['Chest'], secondaryMuscles: ['Shoulders', 'Triceps'],
    youtubeId: 'WxrKIPbeQP8', duration: '15s', videoTitle: 'How to Properly Use Incline Chest Press Machine',
    guideUrl: 'https://www.strengthlog.com/dumbbell-incline-press/', defaultRest: 90,
    cues: ['Set seat so handles start near upper chest.', 'Keep chest lifted and shoulders pulled down.', 'Press up smoothly with elbows at ~45°.'],
    mistakes: ['Flaring elbows out to 90°.', 'Lifting head off the backrest.']
  },
  {
    id: 'seated_cable_row', name: 'Seated Cable Row', equipment: 'Cable',
    primaryMuscles: ['Back'], secondaryMuscles: ['Biceps'],
    youtubeId: '8QuMq1GMMng', duration: '15s', videoTitle: 'How to Properly Seated Cable Row',
    guideUrl: 'https://www.strengthlog.com/cable-wide-grip-seated-row/', defaultRest: 90,
    cues: ['Sit tall with slight knee bend and proud chest.', 'Pull handle to lower ribcage, driving elbows back.', 'Squeeze shoulder blades 1s, extend under control.'],
    mistakes: ['Swinging torso backward with momentum.', 'Shrugging shoulders toward ears.']
  },
  {
    id: 'shoulder_press_machine', name: 'Shoulder Press Machine', equipment: 'Machine',
    primaryMuscles: ['Shoulders'], secondaryMuscles: ['Triceps'],
    youtubeId: '6v4nrRVySj0', duration: '11s', videoTitle: 'The PERFECT Machine Shoulder Press',
    guideUrl: 'https://www.strengthlog.com/machine-shoulder-press/', defaultRest: 90,
    cues: ['Set seat so handles start near ear/chin level.', 'Brace core and keep upper back glued to pad.', 'Press overhead smoothly without hard lockout.'],
    mistakes: ['Arching lower back off the pad.', 'Cutting the bottom range of motion short.']
  },
  {
    id: 'lat_pulldown', name: 'Lat Pulldown', equipment: 'Cable',
    primaryMuscles: ['Back'], secondaryMuscles: ['Biceps'],
    youtubeId: 'bNmvKpJSWKM', duration: '13s', videoTitle: 'The PERFECT Lat Pulldown',
    guideUrl: 'https://www.strengthlog.com/lat-pulldown-with-pronated-grip/', defaultRest: 90,
    cues: ['Lock thighs under pad, grip slightly wider than shoulders.', 'Lean back ~15° and drive elbows down toward hips.', 'Control back up to a full overhead stretch.'],
    mistakes: ['Pulling the bar behind the neck.', 'Leaning way back into a rowing motion.']
  },
  {
    id: 'cable_tricep_pushdown', name: 'Cable Tricep Pushdown', equipment: 'Cable',
    primaryMuscles: ['Triceps'], secondaryMuscles: [],
    youtubeId: '1FjkhpZsaxc', duration: '9s', videoTitle: 'The Perfect Triceps Pushdown',
    guideUrl: 'https://www.strengthlog.com/tricep-pushdown-with-rope/', defaultRest: 60,
    cues: ['Pin elbows tight to your ribs throughout the set.', 'Extend forearms until straight, flaring rope slightly.', 'Return to 90° without elbows drifting forward.'],
    mistakes: ['Leaning body weight over the rope.', 'Flaring elbows wide out to the sides.']
  },
  {
    id: 'cable_face_pull', name: 'Cable Face Pull', equipment: 'Cable',
    primaryMuscles: ['Shoulders'], secondaryMuscles: ['Back'],
    youtubeId: 'pB9qVPwWp1I', duration: '16s', videoTitle: 'How to do Facepulls',
    guideUrl: 'https://www.strengthlog.com/face-pull/', defaultRest: 60,
    cues: ['Set rope pulley at upper-chest or eye height.', 'Pull rope toward forehead while pulling handles apart.', 'Externally rotate wrists so knuckles point back at peak.'],
    mistakes: ['Using too much weight and leaning back.', 'Letting elbows drop below wrists.']
  },
  {
    id: 'leg_press', name: 'Leg Press', equipment: 'Machine',
    primaryMuscles: ['Quads'], secondaryMuscles: ['Glutes', 'Hamstrings'],
    youtubeId: 'EotSw18oR9w', duration: '12s', videoTitle: 'The PERFECT Leg Press',
    guideUrl: 'https://www.strengthlog.com/leg-press/', defaultRest: 120,
    cues: ['Feet shoulder-width on sled, toes slightly turned out.', 'Lower to ~90° while keeping lower back flat on pad.', 'Drive through mid-foot; stop just shy of knee lockout.'],
    mistakes: ['Lower back curling off the seat pad.', 'Hyperextending knees at the top.']
  },
  {
    id: 'hack_squat', name: 'Hack Squat', equipment: 'Machine',
    primaryMuscles: ['Quads'], secondaryMuscles: ['Glutes'],
    youtubeId: 'g9i05umL5vc', duration: '25s', videoTitle: 'How to Hack Squat',
    guideUrl: 'https://www.strengthlog.com/hack-squat-machine/', defaultRest: 120,
    cues: ['Press shoulders and back firmly into pads.', 'Lower until thighs are at least parallel.', 'Drive straight up keeping knees tracking over toes.'],
    mistakes: ['Heels lifting off the platform.', 'Knees caving inward on the ascent.']
  },
  {
    id: 'seated_leg_curl', name: 'Seated Leg Curl', equipment: 'Machine',
    primaryMuscles: ['Hamstrings'], secondaryMuscles: ['Calves'],
    youtubeId: 'xdbEG3xGLI8', duration: '19s', videoTitle: 'The PERFECT Seated Leg Curl Tips',
    guideUrl: 'https://www.strengthlog.com/seated-leg-curl/', defaultRest: 90,
    cues: ['Align knee joint with machine pivot point and lock lap pad.', 'Curl heels smoothly under seat, squeeze hamstrings.', 'Return slowly without slamming the weight stack.'],
    mistakes: ['Lifting hips off the seat.', 'Rushing the eccentric return.']
  },
  {
    id: 'leg_extension', name: 'Leg Extension', equipment: 'Machine',
    primaryMuscles: ['Quads'], secondaryMuscles: [],
    youtubeId: 'iQ92TuvBqRo', duration: '11s', videoTitle: 'The Perfect Leg Extension',
    guideUrl: 'https://www.strengthlog.com/leg-extension/', defaultRest: 90,
    cues: ['Adjust backrest so knees sit at seat edge; pad above ankles.', 'Grip side handles to anchor hips down.', 'Extend fully, pause 1s at top, lower slowly.'],
    mistakes: ['Kicking the pad up with momentum.', 'Letting hips lift off the seat.']
  },
  {
    id: 'standing_calf_raise', name: 'Standing Calf Raise', equipment: 'Machine',
    primaryMuscles: ['Calves'], secondaryMuscles: [],
    youtubeId: 'wdOkFomQNp8', duration: '21s', videoTitle: 'Build Bigger Calves (Form Tips)',
    guideUrl: 'https://www.strengthlog.com/standing-calf-raise/', defaultRest: 60,
    cues: ['Balls of feet firmly on platform edge.', 'Pause 1 full second in the deep bottom stretch.', 'Drive up onto big toes and squeeze hard at top.'],
    mistakes: ['Bouncing rapidly out of the bottom.', 'Short half-reps without full stretch.']
  },
  {
    id: 'cable_crunch', name: 'Cable Crunch', equipment: 'Cable',
    primaryMuscles: ['Core'], secondaryMuscles: [],
    youtubeId: 'dkGwcfo9zto', duration: '15s', videoTitle: 'How To: Cable Crunch Form Tutorial',
    guideUrl: 'https://www.strengthlog.com/cable-crunch/', defaultRest: 60,
    cues: ['Kneel below high pulley, hold rope beside ears.', 'Lock hips in place and curl ribcage toward pelvis.', 'Exhale hard at bottom, uncurl slowly.'],
    mistakes: ['Sitting hips back onto heels.', 'Pulling down with arms instead of abs.']
  },
  {
    id: 'db_bench_press', name: 'Dumbbell Bench Press', equipment: 'Dumbbell',
    primaryMuscles: ['Chest'], secondaryMuscles: ['Shoulders', 'Triceps'],
    youtubeId: 'mTaiQemkEpU', duration: '11s', videoTitle: 'The PERFECT Dumbbell Chest Press',
    guideUrl: 'https://www.strengthlog.com/dumbbell-chest-press/', defaultRest: 90,
    cues: ['Plant feet firmly and retract shoulder blades.', 'Lower dumbbells to chest level with elbows at ~45°.', 'Press up smoothly over mid-chest without clanking.'],
    mistakes: ['Flaring elbows straight out to 90°.', 'Bouncing dumbbells at the bottom.']
  },
  {
    id: 'incline_db_press', name: 'Incline Dumbbell Press', equipment: 'Dumbbell',
    primaryMuscles: ['Chest'], secondaryMuscles: ['Shoulders', 'Triceps'],
    youtubeId: '8fXfwG4ftaQ', duration: '12s', videoTitle: 'The PERFECT Incline Dumbbell Chest Press',
    guideUrl: 'https://www.strengthlog.com/dumbbell-incline-press/', defaultRest: 90,
    cues: ['Set bench to 30° incline and plant feet flat.', 'Lower dumbbells toward upper chest at ~45° angle.', 'Press straight up over upper chest.'],
    mistakes: ['Setting bench too steep (turns into shoulder press).', 'Arching lower back excessively.']
  },
  {
    id: 'db_shoulder_press', name: 'Dumbbell Shoulder Press', equipment: 'Dumbbell',
    primaryMuscles: ['Shoulders'], secondaryMuscles: ['Triceps'],
    youtubeId: 'k6tzKisR3NY', duration: '9s', videoTitle: 'The PERFECT Dumbbell Shoulder Press',
    guideUrl: 'https://www.strengthlog.com/dumbbell-shoulder-press/', defaultRest: 90,
    cues: ['Sit tall with core braced, dumbbells at ear height.', 'Keep elbows slightly forward of shoulders (~30°).', 'Press overhead smoothly and lower under control.'],
    mistakes: ['Excessive lower back arch.', 'Clanking dumbbells together at the top.']
  },
  {
    id: 'db_lateral_raise', name: 'Dumbbell Lateral Raise', equipment: 'Dumbbell',
    primaryMuscles: ['Shoulders'], secondaryMuscles: [],
    youtubeId: 'Kl3LEzQ5Zqs', duration: '8s', videoTitle: 'The Perfect Lateral Raise',
    guideUrl: 'https://www.strengthlog.com/dumbbell-lateral-raise/', defaultRest: 60,
    cues: ['Stand tall with slight forward lean and soft elbows.', 'Raise dumbbells out to shoulder height leading with elbows.', 'Lower slowly over 2 seconds without swinging.'],
    mistakes: ['Shrugging traps up toward ears.', 'Using hip momentum to heave weights up.']
  },
  {
    id: 'single_arm_db_row', name: 'Single-Arm Dumbbell Row', equipment: 'Dumbbell',
    primaryMuscles: ['Back'], secondaryMuscles: ['Biceps'], isUnilateral: true,
    youtubeId: 'qN54-QNO1eQ', duration: '19s', videoTitle: 'How to Single Arm Dumbbell Row',
    guideUrl: 'https://www.strengthlog.com/dumbbell-row/', defaultRest: 75,
    cues: ['Brace free hand on bench with flat neutral spine.', 'Pull dumbbell back toward your hip pocket.', 'Lower to full lat stretch without twisting torso.'],
    mistakes: ['Rowing straight up to the chest.', 'Rotating shoulders excessively.']
  },
  {
    id: 'db_bicep_curl', name: 'Dumbbell Bicep Curl', equipment: 'Dumbbell',
    primaryMuscles: ['Biceps'], secondaryMuscles: [], isUnilateral: true,
    youtubeId: 'MKWBV29S6c0', duration: '9s', videoTitle: 'PERFECT Bicep Curl Form Tips',
    guideUrl: 'https://www.strengthlog.com/dumbbell-curl/', defaultRest: 60,
    cues: ['Stand tall with elbows tucked slightly in front of torso.', 'Curl up by flexing only at the elbow.', 'Lower slowly for 2–3 seconds to full extension.'],
    mistakes: ['Swinging hips to heave the weight.', 'Dropping weights quickly on the way down.']
  },
  {
    id: 'db_goblet_squat', name: 'Dumbbell Goblet Squat', equipment: 'Dumbbell',
    primaryMuscles: ['Quads'], secondaryMuscles: ['Glutes', 'Core'],
    youtubeId: 'lRYBbchqxtI', duration: '22s', videoTitle: 'How to Do a Goblet Squat',
    guideUrl: 'https://www.strengthlog.com/goblet-squat/', defaultRest: 90,
    cues: ['Hold dumbbell vertically against chest with elbows tucked.', 'Sit hips down between knees keeping torso upright.', 'Drive through full foot to stand tall.'],
    mistakes: ['Heels lifting off the floor.', 'Letting chest collapse forward.']
  },
  {
    id: 'db_rdl', name: 'Dumbbell Romanian Deadlift', equipment: 'Dumbbell',
    primaryMuscles: ['Hamstrings'], secondaryMuscles: ['Glutes', 'Back'],
    youtubeId: 'hu3jRvTc_po', duration: '12s', videoTitle: 'The PERFECT Dumbbell Romanian Deadlift',
    guideUrl: 'https://www.strengthlog.com/dumbbell-romanian-deadlift/', defaultRest: 90,
    cues: ['Soft fixed knee bend, dumbbells hugging thighs.', 'Push hips straight back keeping spine flat.', 'Stop at mid-shin stretch, drive hips forward to stand.'],
    mistakes: ['Rounding the lower back.', 'Bending knees into a squat.']
  },
  {
    id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', equipment: 'Dumbbell',
    primaryMuscles: ['Quads'], secondaryMuscles: ['Glutes', 'Hamstrings'], isUnilateral: true,
    youtubeId: 'or1frhkjBDc', duration: '16s', videoTitle: 'Bulgarian Split Squat Setup & Form Tips',
    guideUrl: 'https://www.strengthlog.com/bulgarian-split-squat/', defaultRest: 90,
    cues: ['Rest back laces on bench, step front foot comfortably forward.', 'Lower back knee straight down with slight forward torso lean.', 'Drive through front mid-foot to stand.'],
    mistakes: ['Standing too close to the bench.', 'Front knee caving inward.']
  },
  {
    id: 'hip_thrust', name: 'Hip Thrust', equipment: 'Barbell/Dumbbell',
    primaryMuscles: ['Glutes'], secondaryMuscles: ['Hamstrings'],
    youtubeId: '_i6qpcI1Nw4', duration: '20s', videoTitle: 'Hip Thrust Form Tips',
    guideUrl: 'https://www.strengthlog.com/hip-thrust/', defaultRest: 90,
    cues: ['Rest upper back (below shoulder blades) on bench, shins vertical at top.', 'Keep chin tucked and ribs down.', 'Drive through heels to full hip extension and squeeze glutes 1s.'],
    mistakes: ['Hyperextending lower back at the top.', 'Feet placed too far forward or too close.']
  },
  {
    id: 'push_up', name: 'Push-Up', equipment: 'Bodyweight',
    primaryMuscles: ['Chest'], secondaryMuscles: ['Shoulders', 'Triceps', 'Core'],
    youtubeId: 'WDIpL0pjun0', duration: '14s', videoTitle: 'How to Do a Push-Up (NASM)',
    guideUrl: 'https://www.strengthlog.com/push-up/', defaultRest: 60,
    cues: ['Hands slightly wider than shoulders, body in a straight line.', 'Lower chest toward floor with elbows at ~45°.', 'Push floor away to full extension while bracing core.'],
    mistakes: ['Hips sagging toward the floor.', 'Flaring elbows straight out to 90°.']
  },
  {
    id: 'pull_up', name: 'Pull-Up', equipment: 'Bodyweight',
    primaryMuscles: ['Back'], secondaryMuscles: ['Biceps'],
    youtubeId: '9rckBLbVe8c', duration: '21s', videoTitle: 'How To Do The Perfect Pull-Up',
    guideUrl: 'https://www.strengthlog.com/pull-up/', defaultRest: 90,
    cues: ['Start from a dead hang with shoulders depressed.', 'Drive elbows down to pull chin over the bar.', 'Lower smoothly all the way back to full extension.'],
    mistakes: ['Kipping or swinging legs.', 'Stopping halfway down on each rep.']
  },
  {
    id: 'bench_dip', name: 'Bench Dip', equipment: 'Bodyweight',
    primaryMuscles: ['Triceps'], secondaryMuscles: ['Chest', 'Shoulders'],
    youtubeId: '4ua3MzaU0QU', duration: '10s', videoTitle: 'The PERFECT Bench Dip',
    guideUrl: 'https://www.strengthlog.com/bench-dip/', defaultRest: 60,
    cues: ['Hands gripping bench edge, hips close to bench.', 'Lower until upper arms are parallel to floor.', 'Press straight up locking out triceps.'],
    mistakes: ['Dropping too deep and rolling shoulders forward.', 'Drifting hips far away from the bench.']
  },
  {
    id: 'bodyweight_squat', name: 'Bodyweight Squat', equipment: 'Bodyweight',
    primaryMuscles: ['Quads'], secondaryMuscles: ['Glutes', 'Core'],
    youtubeId: 'eFEVKmp3M4g', duration: '29s', videoTitle: 'How to Squat Proper Form',
    guideUrl: 'https://www.strengthlog.com/air-squat/', defaultRest: 60,
    cues: ['Feet shoulder-width, toes turned slightly out.', 'Sit hips back and down until thighs are parallel.', 'Keep chest tall and drive through full foot.'],
    mistakes: ['Heels lifting off the ground.', 'Knees collapsing inward.']
  },
  {
    id: 'walking_lunge', name: 'Walking Lunge', equipment: 'Bodyweight',
    primaryMuscles: ['Quads'], secondaryMuscles: ['Glutes', 'Hamstrings'], isUnilateral: true,
    youtubeId: 'hNHnSC_KXOI', duration: '13s', videoTitle: 'Walking Lunges Proper Form',
    guideUrl: 'https://www.strengthlog.com/dumbbell-lunge/', defaultRest: 60,
    cues: ['Take a controlled step forward keeping torso tall.', 'Lower back knee gently toward the floor.', 'Drive through front heel to step into the next rep.'],
    mistakes: ['Taking tiny steps that overload the front knee.', 'Slamming the back knee into the floor.']
  },
  {
    id: 'plank', name: 'Forearm Plank', equipment: 'Bodyweight',
    primaryMuscles: ['Core'], secondaryMuscles: ['Shoulders'], isTimed: true,
    youtubeId: 'xe2MXatLTUw', duration: '10s', videoTitle: 'The PERFECT Plank',
    guideUrl: 'https://www.strengthlog.com/plank/', defaultRest: 60,
    cues: ['Elbows directly under shoulders, body in one straight line.', 'Tuck pelvis slightly, squeeze glutes and brace abs.', 'Breathe steadily throughout the hold.'],
    mistakes: ['Letting lower back sag.', 'Piking hips too high in the air.']
  },
  {
    id: 'dead_bug', name: 'Dead Bug', equipment: 'Bodyweight',
    primaryMuscles: ['Core'], secondaryMuscles: [], isUnilateral: true,
    youtubeId: 'o4GKiEoYClI', duration: '21s', videoTitle: 'Dead Bug Exercise For Core Stability',
    guideUrl: 'https://www.strengthlog.com/dead-bug/', defaultRest: 60,
    cues: ['Press lower back flat into the floor.', 'Slowly extend opposite arm and leg while exhaling.', 'Return to center before switching sides.'],
    mistakes: ['Lower back arching off the floor.', 'Moving too fast without core tension.']
  },
  {
    id: 'lying_leg_raise', name: 'Lying Leg Raise', equipment: 'Bodyweight',
    primaryMuscles: ['Core'], secondaryMuscles: [],
    youtubeId: 'PkLYH3uRtSs', duration: '10s', videoTitle: 'How to Train Abs on Lying Leg Raises',
    guideUrl: 'https://www.strengthlog.com/lying-leg-raise/', defaultRest: 60,
    cues: ['Lie flat with lower back pressed into floor.', 'Raise legs smoothly to 90° and curl pelvis slightly.', 'Lower slowly stopping just before lower back lifts.'],
    mistakes: ['Swinging legs with momentum.', 'Arching lower back off the mat.']
  },
  {
    id: 'russian_twist', name: 'Russian Twist', equipment: 'Bodyweight',
    primaryMuscles: ['Core'], secondaryMuscles: [],
    youtubeId: 'aRUMRbl7KS4', duration: '18s', videoTitle: 'Proper Russian Twist Technique',
    guideUrl: 'https://www.strengthlog.com/russian-twist/', defaultRest: 60,
    cues: ['Lean back slightly with tall spine and braced abs.', 'Rotate ribcage smoothly from side to side.', 'Keep hips steady instead of swinging legs.'],
    mistakes: ['Only moving hands without rotating shoulders.', 'Rounding the lower back.']
  },
  {
    id: 'mountain_climbers', name: 'Mountain Climbers', equipment: 'Cardio/Bodyweight',
    primaryMuscles: ['Core'], secondaryMuscles: ['Quads', 'Shoulders'], isTimed: true,
    youtubeId: 'hZb6jTbCLeE', duration: '24s', videoTitle: 'How to Do Mountain Climbers',
    guideUrl: '', defaultRest: 45,
    cues: ['Start in a strong high-plank with wrists under shoulders.', 'Drive knees swiftly toward chest one at a time.', 'Keep hips level and core braced.'],
    mistakes: ['Bouncing hips high in the air.', 'Shifting shoulders behind wrists.']
  },
  {
    id: 'burpees', name: 'Burpees', equipment: 'Cardio/Bodyweight',
    primaryMuscles: ['Quads', 'Chest', 'Core'], secondaryMuscles: ['Shoulders'], isTimed: true,
    youtubeId: '1KOttLvp4lU', duration: '16s', videoTitle: 'Burpees Proper Form for Beginners',
    guideUrl: '', defaultRest: 60,
    cues: ['Squat down, place hands on floor, step or jump back to plank.', 'Keep core tight, jump feet back to hands.', 'Stand or jump up explosively with arms overhead.'],
    mistakes: ['Letting lower back sag in the plank.', 'Landing heavily on stiff knees.']
  },
  {
    id: 'jumping_jacks', name: 'Jumping Jacks', equipment: 'Cardio/Bodyweight',
    primaryMuscles: ['Calves', 'Shoulders'], secondaryMuscles: ['Quads'], isTimed: true,
    youtubeId: 'uLVt6u15L98', duration: '14s', videoTitle: 'How to Do a Jumping Jack (NASM)',
    guideUrl: '', defaultRest: 45,
    cues: ['Land softly on the balls of your feet.', 'Sweep arms overhead smoothly in sync with feet.', 'Maintain a steady, rhythmic pace.'],
    mistakes: ['Landing flat-footed with locked knees.', 'Hunching shoulders up.']
  },
  {
    id: 'high_knees', name: 'High Knees', equipment: 'Cardio/Bodyweight',
    primaryMuscles: ['Quads'], secondaryMuscles: ['Calves', 'Core'], isTimed: true,
    youtubeId: 'WrKc4YsgAEA', duration: '26s', videoTitle: 'High Knees Proper Form',
    guideUrl: '', defaultRest: 45,
    cues: ['Stay tall on the balls of your feet.', 'Drive knees up to hip height while pumping arms.', 'Keep torso upright and core tight.'],
    mistakes: ['Leaning backward to lift knees.', 'Landing heavily on heels.']
  }
];

const DEFAULT_FOLDERS = [
  { id: 'my_routines', name: 'My Routines', collapsed: false },
  { id: 'templates_added', name: 'Added Templates', collapsed: false }
];

const DEFAULT_ROUTINES = [
  {
    id: 'upper_body', folderId: 'my_routines', name: 'Upper Body', days: [], estMinutes: 45,
    exercises: [
      { exerciseId: 'chest_press_machine', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'seated_cable_row', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'shoulder_press_machine', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'lat_pulldown', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'cable_tricep_pushdown', sets: 2, minReps: 10, maxReps: 12, rest: 60, superset: 'A' },
      { exerciseId: 'db_bicep_curl', sets: 2, minReps: 10, maxReps: 12, rest: 60, superset: 'A' }
    ]
  },
  {
    id: 'lower_body_core', folderId: 'my_routines', name: 'Lower Body & Core', days: [], estMinutes: 45,
    exercises: [
      { exerciseId: 'leg_press', sets: 3, minReps: 8, maxReps: 12, rest: 120 },
      { exerciseId: 'seated_leg_curl', sets: 3, minReps: 10, maxReps: 12, rest: 90 },
      { exerciseId: 'leg_extension', sets: 3, minReps: 10, maxReps: 12, rest: 90 },
      { exerciseId: 'standing_calf_raise', sets: 3, minReps: 12, maxReps: 15, rest: 60 },
      { exerciseId: 'cable_crunch', sets: 3, minReps: 10, maxReps: 15, rest: 60 }
    ]
  },
  {
    id: 'full_body_strength', folderId: 'my_routines', name: 'Full Body Strength', days: [], estMinutes: 45,
    exercises: [
      { exerciseId: 'hack_squat', sets: 3, minReps: 8, maxReps: 12, rest: 120 },
      { exerciseId: 'incline_chest_press_machine', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'lat_pulldown', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'db_rdl', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'seated_cable_row', sets: 3, minReps: 8, maxReps: 12, rest: 90 }
    ]
  }
];

const CURATED_TEMPLATES = [
  {
    id: 'tpl_push', name: 'Push Day', category: 'Splits', estMinutes: 45, desc: 'Chest, shoulders & triceps hypertrophy',
    exercises: [
      { exerciseId: 'chest_press_machine', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'incline_db_press', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'shoulder_press_machine', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'db_lateral_raise', sets: 3, minReps: 12, maxReps: 15, rest: 60 },
      { exerciseId: 'cable_tricep_pushdown', sets: 3, minReps: 10, maxReps: 12, rest: 60 }
    ]
  },
  {
    id: 'tpl_pull', name: 'Pull Day', category: 'Splits', estMinutes: 45, desc: 'Back width, thickness, rear delts & biceps',
    exercises: [
      { exerciseId: 'lat_pulldown', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'seated_cable_row', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'single_arm_db_row', sets: 3, minReps: 10, maxReps: 12, rest: 75 },
      { exerciseId: 'cable_face_pull', sets: 3, minReps: 12, maxReps: 15, rest: 60 },
      { exerciseId: 'db_bicep_curl', sets: 3, minReps: 10, maxReps: 12, rest: 60 }
    ]
  },
  {
    id: 'tpl_legs', name: 'Leg Day', category: 'Legs', estMinutes: 50, desc: 'Quads, hamstrings & calves machine focus',
    exercises: [
      { exerciseId: 'leg_press', sets: 3, minReps: 8, maxReps: 12, rest: 120 },
      { exerciseId: 'hack_squat', sets: 3, minReps: 8, maxReps: 12, rest: 120 },
      { exerciseId: 'seated_leg_curl', sets: 3, minReps: 10, maxReps: 12, rest: 90 },
      { exerciseId: 'leg_extension', sets: 3, minReps: 10, maxReps: 12, rest: 90 },
      { exerciseId: 'standing_calf_raise', sets: 3, minReps: 12, maxReps: 15, rest: 60 }
    ]
  },
  {
    id: 'tpl_glutes_hams', name: 'Glutes & Hamstrings', category: 'Legs', estMinutes: 45, desc: 'Posterior chain strength & unilateral balance',
    exercises: [
      { exerciseId: 'hip_thrust', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'db_rdl', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'bulgarian_split_squat', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'seated_leg_curl', sets: 3, minReps: 10, maxReps: 12, rest: 75 },
      { exerciseId: 'walking_lunge', sets: 2, minReps: 12, maxReps: 16, rest: 60 }
    ]
  },
  {
    id: 'tpl_upper_hyper', name: 'Upper Body Hypertrophy', category: 'Splits', estMinutes: 55, desc: 'High-volume upper push/pull + arm superset',
    exercises: [
      { exerciseId: 'incline_chest_press_machine', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'lat_pulldown', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'db_shoulder_press', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'seated_cable_row', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'cable_face_pull', sets: 2, minReps: 12, maxReps: 15, rest: 60 },
      { exerciseId: 'cable_tricep_pushdown', sets: 2, minReps: 10, maxReps: 12, rest: 60, superset: 'A' },
      { exerciseId: 'db_bicep_curl', sets: 2, minReps: 10, maxReps: 12, rest: 60, superset: 'A' }
    ]
  },
  {
    id: 'tpl_full_foundations', name: 'Full Body Foundations', category: 'Full Body', estMinutes: 45, desc: 'Balanced whole-body strength + core',
    exercises: [
      { exerciseId: 'leg_press', sets: 3, minReps: 8, maxReps: 12, rest: 120 },
      { exerciseId: 'db_bench_press', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'seated_cable_row', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'db_rdl', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'db_shoulder_press', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'plank', sets: 3, minReps: 30, maxReps: 60, rest: 60 }
    ]
  },
  {
    id: 'tpl_calisthenics', name: 'Calisthenics — No Weights', category: 'Calisthenics', estMinutes: 35, desc: 'Zero-equipment bodyweight strength anywhere',
    exercises: [
      { exerciseId: 'push_up', sets: 3, minReps: 10, maxReps: 20, rest: 60 },
      { exerciseId: 'pull_up', sets: 3, minReps: 5, maxReps: 12, rest: 90 },
      { exerciseId: 'bodyweight_squat', sets: 3, minReps: 15, maxReps: 25, rest: 60 },
      { exerciseId: 'walking_lunge', sets: 3, minReps: 12, maxReps: 16, rest: 60 },
      { exerciseId: 'bench_dip', sets: 3, minReps: 10, maxReps: 15, rest: 60 },
      { exerciseId: 'plank', sets: 3, minReps: 30, maxReps: 60, rest: 60 }
    ]
  },
  {
    id: 'tpl_db_full', name: 'Dumbbell-Only Full Body', category: 'Dumbbells', estMinutes: 45, desc: 'Complete home or hotel dumbbell workout',
    exercises: [
      { exerciseId: 'db_goblet_squat', sets: 3, minReps: 10, maxReps: 15, rest: 90 },
      { exerciseId: 'db_bench_press', sets: 3, minReps: 8, maxReps: 12, rest: 90 },
      { exerciseId: 'single_arm_db_row', sets: 3, minReps: 10, maxReps: 12, rest: 75 },
      { exerciseId: 'db_rdl', sets: 3, minReps: 10, maxReps: 12, rest: 90 },
      { exerciseId: 'db_lateral_raise', sets: 3, minReps: 12, maxReps: 15, rest: 60 },
      { exerciseId: 'db_bicep_curl', sets: 3, minReps: 10, maxReps: 12, rest: 60 }
    ]
  },
  {
    id: 'tpl_core_circuit', name: 'Core & Stability Circuit', category: 'Core', estMinutes: 25, desc: 'Abs, obliques & anti-extension stability',
    exercises: [
      { exerciseId: 'cable_crunch', sets: 3, minReps: 12, maxReps: 15, rest: 60 },
      { exerciseId: 'plank', sets: 3, minReps: 30, maxReps: 60, rest: 60 },
      { exerciseId: 'dead_bug', sets: 3, minReps: 10, maxReps: 16, rest: 45 },
      { exerciseId: 'lying_leg_raise', sets: 3, minReps: 10, maxReps: 15, rest: 60 },
      { exerciseId: 'russian_twist', sets: 3, minReps: 16, maxReps: 24, rest: 45 }
    ]
  },
  {
    id: 'tpl_cardio_hiit', name: 'Cardio & HIIT Burner', category: 'Cardio', estMinutes: 25, desc: 'High-intensity bodyweight conditioning',
    exercises: [
      { exerciseId: 'jumping_jacks', sets: 3, minReps: 30, maxReps: 45, rest: 45 },
      { exerciseId: 'high_knees', sets: 3, minReps: 30, maxReps: 45, rest: 45 },
      { exerciseId: 'mountain_climbers', sets: 3, minReps: 30, maxReps: 45, rest: 45 },
      { exerciseId: 'burpees', sets: 3, minReps: 10, maxReps: 15, rest: 60 },
      { exerciseId: 'bodyweight_squat', sets: 3, minReps: 20, maxReps: 30, rest: 45 }
    ]
  }
];

/*************************************************************************
 * HELP POPOVER TOPICS
 *************************************************************************/
const HELP_TOPICS = {
  pr: { title: 'PR — Personal Record', desc: 'Your all-time heaviest weight lifted or highest Estimated 1RM on a specific exercise.', tip: 'IronFlow automatically detects and celebrates new PRs every time you finish a workout.' },
  '1rm': { title: '1RM — Estimated One-Rep Max', desc: 'The heaviest weight you could theoretically lift for 1 single rep, calculated from your working sets using the Epley formula.', tip: 'Tracks real strength gains even when your reps vary from week to week.' },
  vol: { title: 'Vol — Total Volume', desc: 'Total work performed calculated as Weight × Reps across all completed working sets (warm-ups excluded).', tip: 'Gradually increasing volume over time drives muscle growth.' },
  rpe: { title: 'RPE — Rate of Perceived Exertion (1–10)', desc: 'A 1–10 scale of how hard a set felt. RPE 8 means ~2 reps left in reserve; RPE 10 is max effort.', tip: 'Aim for RPE 7–9 on working sets for steady progress without burnout.' },
  lr: { title: 'L/R — Left/Right Unilateral Timer', desc: 'A two-stage timer for single-arm, single-leg, or timed holds that beeps when it is time to switch sides.', tip: 'Tap L/R on the rest bar or unilateral exercises to keep both sides balanced.' },
  hiit: { title: 'HIIT — High-Intensity Interval Training', desc: 'Short bursts of high-effort conditioning exercises paired with brief rest periods.', tip: 'Great for conditioning without machines—use the Rest Timer between intervals.' },
  csv: { title: 'CSV — Spreadsheet Export', desc: 'Comma-Separated Values file containing every logged set, weight, and rep.', tip: 'Import directly into Google Sheets or Excel.' },
  json: { title: 'JSON — Full App Backup', desc: 'A complete snapshot of your routines, workout history, body measurements, pinned notes, and settings.', tip: 'Save a backup occasionally or transfer your data to a new phone.' },
  pwa: { title: 'PWA — Installable Web App', desc: 'Progressive Web App: runs full-screen like a native app on your phone with its own home screen icon.', tip: 'In Chrome/Safari on your phone, tap Share/Menu → "Add to Home Screen".' },
  units: { title: 'kg / lbs — Weight Units', desc: 'Switches displayed weights, charts, and calculators between kilograms (kg) and pounds (lbs).', tip: 'History is stored cleanly in kg under the hood so switching never corrupts logs.' },
  recovery: { title: 'Muscle Recovery % & Readiness', desc: 'Estimates how recovered each muscle group is (0–100%) based on recent working sets and hours rested.', tip: 'Green (85%+) = Fresh. Amber = Recovering. Red = Fatigued. Tap any muscle to override.' },
  periodization: { title: '4-Week Block (Periodization)', desc: 'Structures training into 4 progressive weeks: Week 1 Ramp-Up (95%), Week 2 Build (100%), Week 3 Intense (102.5%), Week 4 Deload (70%).', tip: 'Advance to the next week at the start of each training week.' },
  overload: { title: 'Progressive Overload Coach', desc: 'Checks your last session and alerts you when you are ready to increase weight or deload.', tip: 'Tap "Apply" on the banner to auto-fill the suggested weight into unfinished sets.' },
  warmup: { title: '+ Warm-Up Set Generator', desc: 'Inserts 3 light ramp-up sets (50%, 70%, 85% of your working weight) before Set 1.', tip: 'Warm-up sets (W) do not count toward working volume or PRs.' },
  plates: { title: 'Inline Plates / Pin Helper', desc: 'Shows exact barbell plates per side, dumbbell weight per hand, or machine pin increment.', tip: 'Adapts automatically to your active Equipment Profile.' },
  superset: { title: 'Paired Superset Auto-Advance', desc: 'Links two exercises so completing a set automatically jumps focus to the paired exercise.', tip: 'The rest timer starts after you finish both exercises in the pair.' },
  rest_timer: { title: 'Automatic Rest Timer', desc: 'Starts counting down automatically when you check off a set, with an audio beep and vibration.', tip: 'Use -15s / +15s to adjust on the fly or Skip if ready early.' },
  strength_score: { title: 'Strength Score Gauge', desc: 'A normalized 0–100+ score comparing your best Estimated 1RMs against your body weight.', tip: 'Log your body weight in Progress → Body Measurements for accuracy.' },
  reset_week: { title: 'Reset Current Week vs. Full App Reset', desc: 'Reset Current Week removes only workouts logged since Monday of the current week and resets muscle recovery to 100%, keeping all prior weeks, PRs, routines, templates, and settings intact. Full App Reset wipes everything so you start completely fresh.', tip: 'Use Reset Current Week to redo this week cleanly, or Full App Reset to start over from scratch.' },
  feedback: { title: 'Send Feedback & Attach a Photo', desc: 'Emails your bug report, idea, or exercise request directly—including an optional screenshot or photo attachment.', tip: 'Large phone photos are automatically resized so uploads stay fast. You can also use Share / Mail App to send from your own mail app.' },
  autosync: { title: 'Auto-Sync, Profiles & Data Vault', desc: 'Protects your routines, custom templates, workout history, and PRs using 3 layers: automatic LocalStorage + IndexedDB mirroring, rolling Recovery Snapshots, and optional Cloud Profile auto-sync across devices.', tip: 'Sign in to a Cloud Profile (when enabled) for automatic multi-device sync, or use Recovery Snapshots & Full JSON Backups anytime.' },
  bmi: { title: 'BMI — Body Mass Index', desc: 'Weight divided by height squared (kg/m²). Useful as a rough population benchmark, though it does not distinguish muscle mass from body fat.', tip: 'Pair BMI with Waist-to-Height Ratio (WHtR) and FFMI for a much clearer picture as a lifter.' },
  rmr: { title: 'RMR — Resting Metabolic Rate', desc: 'Estimated calories your body burns per day at complete rest. Uses Katch-McArdle when Body Fat % is known, or Mifflin-St Jeor using Weight, Height, Age, and Sex.', tip: 'Never eat far below your RMR long-term; use TDEE to set your daily calorie target.' },
  tdee: { title: 'TDEE — Daily Maintenance Calories', desc: 'Total Daily Energy Expenditure: your RMR multiplied by your activity level. Eating near TDEE maintains weight; -500 kcal cuts (~0.5 kg/wk); +250 kcal lean-bulks.', tip: 'Adjust your activity level in Body Profile if your weight trend moves faster or slower than expected.' },
  protein: { title: 'Daily Protein Target', desc: 'Recommended daily protein range for preserving and building muscle while strength training (~1.6–2.2 g per kg of Lean Body Mass or target weight).', tip: 'Spread across 3–4 meals to support recovery between gym sessions.' },
  ffmi: { title: 'FFMI — Fat-Free Mass Index', desc: 'Measures how much lean muscle mass you carry relative to your height (normalized to 1.80 m). Average is ~18–20 for men (~15–17 for women); 22+ is very muscular.', tip: 'Log Body Fat % or Neck + Waist measurements so IronFlow can track your Lean Mass and FFMI over time.' },
  whtr: { title: 'WHtR — Waist-to-Height Ratio', desc: 'Waist circumference divided by height. Keeping waist under half your height (< 0.50) is strongly linked to lower visceral fat and better metabolic health.', tip: 'Unlike BMI, WHtR stays accurate even as you add muscle mass.' },
  navy_bf: { title: 'Body Fat % (Logged or US Navy Est.)', desc: 'Uses your logged Body Fat %, or automatically estimates it via the US Navy tape formula when you log Height, Neck, and Waist (plus Hips for women).', tip: 'Measure at the same time of day (morning before eating) for consistent trends.' },
  symmetry: { title: 'Left / Right Muscle Symmetry', desc: 'Compares your Left and Right arm, forearm, thigh, and calf measurements to highlight any side-to-side imbalance.', tip: 'A small difference (< 1 cm) is normal. If one side lags, start unilateral exercises on the weaker side.' },
  ai_coach: { title: 'IronFlow AI Coach', desc: 'Builds tailored multi-day routines from plain English (days/week, session duration, split, equipment & goal) and gives live recommendations using your recovery %, PRs, and body metrics.', tip: 'Try typing "3 days a week for 45 mins full body" and tap + Add to Routines or Replace Routines.' }
};
