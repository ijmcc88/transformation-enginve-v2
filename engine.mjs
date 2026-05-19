export const APP_VERSION = '2.0.0';

export const SHIFT_OPTIONS = ['', 'Day', 'Mid', 'Paeds Mid', 'Late', 'On-call', 'SPA', 'CADRE', 'AL', 'Off'];
export const EQUIPMENT_OPTIONS = ['', 'Full gym', 'Home dumbbells + bench', 'Hotel gym', 'Cardio/swim only', 'No gym'];
export const CONSTRAINT_OPTIONS = ['', 'Must train early', 'No training', 'Cardio/swim only', 'Travel/social', 'Home/hotel only'];
export const VARIANCE_TYPES = ['Missed workout', 'Swapped workout', 'Extra cardio/swim', 'Diet deviation', 'Social flexibility', 'Work snacks/grazing', 'Poor sleep/fatigue', 'Rota change', 'Other'];
export const IMPACT_OPTIONS = ['Helpful', 'Neutral', 'Minor issue', 'Moderate issue', 'Major issue'];
export const PROGRAMME_MODES = ['Standard Physique + Fitness', 'Low Energy / Recovery', 'Beast Mode / Progression', 'Flexible Travel / Social'];
export const DIET_TEMPLATES = ['Strict Lidl Weekday Cut', 'Recovery / Lower Demand', 'Performance Training Day Bias', 'Flexible Social Principles'];
export const WORKOUT_TEMPLATES = ['Current Aesthetic Cut Baseline', 'Recovery-Adjusted Baseline', 'Progression Bias', 'Travel / Home Adapted'];

export const LIFT_ORDER = ['Upper Push', 'Lower + Core', 'Upper Pull', 'Super Arms'];
const ARM_HEAVY = new Set(['Upper Push', 'Upper Pull', 'Super Arms']);
const DAY_MS = 86400000;

function exercise(name, prescription, notes, options = {}) {
  return {
    name,
    prescription,
    notes,
    optional: Boolean(options.optional),
    finisher: Boolean(options.finisher),
    home: options.home || name,
    hotel: options.hotel || name,
  };
}

export const WORKOUTS = {
  'Upper Push': {
    purpose: 'Upper chest shelf, rounded delts, pressing strength and light optional arm frequency.',
    exercises: [
      exercise('Incline Machine or Smith Press', '5 x 6-8', 'Main upper-chest strength movement.', { home: 'Incline DB Press', hotel: 'Incline DB or Machine Press' }),
      exercise('Incline DB Press', '4 x 8-10', 'Secondary upper-chest volume.'),
      exercise('Seated DB Shoulder Press', '3-4 x 8-10', 'Controlled delt press.'),
      exercise('Cable Lateral Raise', '4 x 12-15', 'Rounded-delt priority.', { home: 'DB Lateral Raise', hotel: 'DB/Cable Lateral Raise' }),
      exercise('High-to-Low Cable Fly / Chest Fly', '3 x 12-15', 'Chest finisher; flat DB fly can sit here if needed.', { home: 'DB Fly / Press-Around', hotel: 'Cable/Pec Deck/DB Fly' }),
      exercise('Optional Triceps Pushdown', '2-3 x 10-12', 'Only if recovery allows.', { optional: true, home: 'DB Skullcrusher / Close-Grip DB Press' }),
      exercise('Optional Cable Hammer Curl Add-On', '2 x 10-12', 'Light arm-frequency add-on only.', { optional: true, home: 'DB Hammer Curl' }),
    ],
  },
  'Lower + Core': {
    purpose: 'Balanced leg strength and core work while keeping the aesthetic emphasis upper-body dominant.',
    exercises: [
      exercise('Back Squat', '5 x 5', 'Primary lower-body strength.', { home: 'Goblet Squat / DB Front Squat', hotel: 'Leg Press or Goblet Squat' }),
      exercise('Romanian Deadlift', '4 x 6-8', 'Strict hinge position; straps acceptable if grip limits posterior-chain work.', { home: 'DB Romanian Deadlift', hotel: 'DB Romanian Deadlift' }),
      exercise('Bulgarian Split Squat', '3 x 8-10/leg', 'Unilateral leg work.'),
      exercise('Leg Extension', '3 x 10-12', 'Quad volume.', { home: 'Tempo Goblet Squat', hotel: 'Leg Extension or Leg Press' }),
      exercise('Hamstring Curl', '3 x 10-12', 'Hamstring isolation.', { home: 'Slider Curl / Hamstring Walkout' }),
      exercise('Ab Wheel', '4 x 8-10', 'Anti-extension core.'),
      exercise('Dead Bugs', '3 x 10/side', 'Controlled trunk work.'),
      exercise('Optional Cable Crunch OR Light Cable Twist', 'Alternate weekly', 'Trunk accessory.', { optional: true, home: 'Side Plank / Dead Bug Variation' }),
    ],
  },
  'Upper Pull': {
    purpose: 'Back width, back thickness, rear delts and controlled biceps support for V-taper.',
    exercises: [
      exercise('Lat Pulldown', '5 x 8-10', 'Primary vertical pull.', { home: 'DB Pullover / Band Pulldown' }),
      exercise('Straight-Arm Pulldown', '3 x 12-15', 'Lat isolation and width focus.', { home: 'DB Pullover' }),
      exercise('Seated Row', '3-4 x 8-10', 'Main horizontal pull.', { home: 'Chest-Supported DB Row', hotel: 'Cable/Machine Row' }),
      exercise('Chest-Supported Row', '3 x 10-12', 'Upper-back thickness.'),
      exercise('Rear Delt Fly', '3 x 15-20', 'Rear delts and shoulder roundness.'),
      exercise('Optional Incline DB Curl', '2-3 x 10-12', 'Biceps support without compromising Super Arms.', { optional: true }),
      exercise('Optional Rope Triceps Extension', '2 x 10-12', 'Only if arm recovery is good.', { optional: true, home: 'DB Overhead Extension' }),
    ],
  },
  'Super Arms': {
    purpose: 'Dedicated arm-dominance day with triceps-led thickness, biceps volume and finishers.',
    exercises: [
      exercise('Warm-up Row', '10 minutes', 'Top of Zone 2 / low Zone 3.'),
      exercise('EZ or Machine Preacher Curl', '3 x 8-10', 'Strict biceps loading.', { home: 'Incline DB Curl' }),
      exercise('Cable Pushdown', '3-4 x 10-12', 'Main triceps pushdown.', { home: 'DB Skullcrusher / Close-Grip DB Press' }),
      exercise('Incline DB Curl', '3-4 x 10-12, 3s eccentric', 'Long-head biceps bias.'),
      exercise('Overhead Rope Extension', '3-4 x 12-15', 'Long-head triceps.', { home: 'DB Overhead Extension' }),
      exercise('Hammer Curl', '3 x 10-12', 'Brachialis/forearm contribution.'),
      exercise('Bayesian Cable Curl', '3 x 12-15', 'High-tension curl finisher.', { home: 'Incline DB Curl Substitute', hotel: 'Cable Curl or Incline DB Curl' }),
      exercise("Farmer's Carries", '2-4 carries', 'Default finisher where time allows.', { finisher: true }),
      exercise('Optional Cable Pushdown Drop Set', '5 drops x ~10 reps', 'Pump finisher only if elbows and time are good.', { optional: true, finisher: true, home: 'Omit at home' }),
    ],
  },
  'Cardio/Swim': {
    purpose: 'Cut support, aerobic conditioning, low-impact upper-body work and decompression.',
    exercises: [
      exercise('Zone 2 cardio', '20 minutes', 'Bike or equivalent.'),
      exercise('Skillmill high/low intervals', '15 minutes', 'Aim Zone 3-4 without burying recovery.'),
      exercise('Swim', '1 km', 'Technique-led low-impact conditioning and mental reset.'),
    ],
  },
  'Hybrid Upper Pump / Weak Point': {
    purpose: 'Optional fifth session for Beast/Flexible weeks only: pump work, no failure, should leave you better not cooked.',
    exercises: [
      exercise('Incline Machine Press', '3 x 10-12', 'Pump-focused upper chest.'),
      exercise('Lat Pulldown', '3 x 10-12', 'Controlled vertical pull.'),
      exercise('High-to-Low Fly', '3 x 12-15', 'Upper chest/pec line.'),
      exercise('Seated Cable Row', '3 x 10-12', 'Back thickness.'),
      exercise('Cable Lateral Raise', '4 x 15-20', 'Delts priority.'),
      exercise('Rope Triceps Pushdown', '3 x 12-15', 'Triceps pump.'),
      exercise('Bayesian or Cable Hammer Curl', '3 x 12-15', 'Arm pump.'),
      exercise('Optional Rear Delt Fly', '2 x 15-20', 'Only if shoulders feel good.', { optional: true }),
    ],
  },
};

export function todayIso(date = new Date()) {
  return toIsoDate(date);
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function toIsoDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function parseIso(iso) {
  return new Date(`${iso}T12:00:00`);
}

export function formatDate(iso) {
  if (!iso) return '';
  return parseIso(iso).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });
}

export function isWeekend(iso) {
  const day = parseIso(iso).getDay();
  return day === 0 || day === 6;
}

export function isPastDate(iso, nowIso = todayIso()) {
  return iso < nowIso;
}

export function weekKey(iso) {
  const date = parseIso(iso);
  const monday = addDays(date, -((date.getDay() + 6) % 7));
  return toIsoDate(monday);
}

export function daysBetween(a, b) {
  return Math.round((parseIso(b) - parseIso(a)) / DAY_MS);
}

export function createBlankRows(startIso = toIsoDate(addDays(new Date(), 1)), weeks = 2) {
  const numericWeeks = Number.isFinite(Number(weeks)) ? Number(weeks) : 2;
  const safeWeeks = Math.min(4, Math.max(1, numericWeeks));
  const start = parseIso(startIso);
  return Array.from({ length: safeWeeks * 7 }, (_, index) => ({
    id: `day-${toIsoDate(addDays(start, index))}`,
    date: toIsoDate(addDays(start, index)),
    shift: '',
    equipment: '',
    constraint: '',
    note: '',
    session: 'Rest / flexible',
    originalSession: '',
    warning: '',
    locked: false,
    completed: false,
    actualSession: '',
  }));
}

export function createInitialState(startIso = toIsoDate(addDays(new Date(), 1)), weeks = 2) {
  const rows = createBlankRows(startIso, weeks);
  return {
    meta: {
      version: APP_VERSION,
      startDate: startIso,
      planLengthWeeks: Math.min(4, Math.max(1, Number.isFinite(Number(weeks)) ? Number(weeks) : 2)),
      programmeMode: PROGRAMME_MODES[0],
      workoutTemplate: WORKOUT_TEMPLATES[0],
      dietTemplate: DIET_TEMPLATES[0],
      generatedAt: new Date().toISOString(),
    },
    rows,
    diet: Object.fromEntries(rows.map((row) => [row.date, defaultDietStatus(row.date)])),
    variances: [],
    shoppingChecked: {},
    ui: { hideCheckedShopping: false },
  };
}

export function defaultDietStatus(date) {
  return {
    date,
    status: 'on_plan',
    complete: false,
    note: '',
  };
}

export function canTrain(row) {
  if (!row.date || !row.equipment) return false;
  if (row.constraint === 'No training' || row.equipment === 'No gym') return false;
  if (row.shift === 'AL' && !String(row.note).toLowerCase().includes('train')) return false;
  return true;
}

export function scoreDay(row, session) {
  if (!canTrain(row)) return -999;
  let value = 0;
  if (row.constraint === 'Must train early') value += 8;
  if (['Day', 'Off', 'SPA', 'CADRE'].includes(row.shift)) value += 5;
  if (['Mid', 'Paeds Mid', 'Late'].includes(row.shift)) value += 4;
  if (row.shift === 'On-call') value += session === 'Lower + Core' ? 1 : 3;
  if (isWeekend(row.date)) value += 3;
  if (row.equipment === 'Full gym') value += 4;
  if (row.equipment === 'Home dumbbells + bench') value += session === 'Lower + Core' ? 0 : 2;
  if (row.equipment === 'Hotel gym') value += 1;
  if (row.equipment === 'Cardio/swim only') value += session === 'Cardio/Swim' ? 10 : -30;
  if (row.constraint === 'Cardio/swim only') value += session === 'Cardio/Swim' ? 10 : -30;
  if (row.constraint === 'Travel/social') value -= 7;
  return value;
}

export function generateSchedule(rows) {
  const planned = rows.map((row) => ({ ...row, session: row.session || 'Rest / flexible', warning: '' }));
  const weeks = groupByWeek(planned);

  Object.entries(weeks).forEach(([wk, entries]) => {
    const used = new Set();
    const placed = [];
    const configured = entries.some(({ row }) => row.shift || row.equipment || row.constraint || row.note);

    LIFT_ORDER.forEach((session) => {
      let best = null;
      let bestScore = -999;
      entries.forEach((candidate) => {
        const { row, index } = candidate;
        if (used.has(index) || !canTrain(row)) return;
        if (row.equipment === 'Cardio/swim only' || row.constraint === 'Cardio/swim only') return;
        let candidateScore = scoreDay(row, session);
        placed.forEach((p) => {
          if (Math.abs(daysBetween(p.date, row.date)) === 1 && ARM_HEAVY.has(p.session) && ARM_HEAVY.has(session)) candidateScore -= 5;
        });
        if (session === 'Lower + Core' && row.shift === 'On-call') candidateScore -= 4;
        if (candidateScore > bestScore) {
          bestScore = candidateScore;
          best = candidate;
        }
      });
      if (best && bestScore > -50) {
        planned[best.index].session = session;
        used.add(best.index);
        placed.push({ session, date: best.row.date });
      }
    });

    let cardioBest = null;
    let cardioScore = -999;
    entries.forEach((candidate) => {
      const { row, index } = candidate;
      if (used.has(index) || !canTrain(row) || row.equipment === 'No gym') return;
      const candidateScore = scoreDay(row, 'Cardio/Swim');
      if (candidateScore > cardioScore) {
        cardioScore = candidateScore;
        cardioBest = candidate;
      }
    });
    if (cardioBest && cardioScore > -50) planned[cardioBest.index].session = 'Cardio/Swim';

    const liftCount = entries.filter(({ index }) => LIFT_ORDER.includes(planned[index].session)).length;
    const cardioCount = entries.filter(({ index }) => planned[index].session === 'Cardio/Swim').length;
    entries.forEach(({ row, index }) => {
      const warnings = [];
      if (row.shift === 'AL') warnings.push('AL needs gym/travel/social clarification before final scheduling.');
      if (row.shift === 'On-call' && planned[index].session !== 'Rest / flexible') warnings.push('On-call: train before shift; reduce slightly only if genuinely flat.');
      if (row.constraint === 'Travel/social') warnings.push('Social/travel constraint: keep expectations realistic.');
      if (planned[index].session === 'Lower + Core' && row.shift === 'On-call') warnings.push('Lower day on on-call is not ideal; acceptable only if scheduling is tight.');
      if (index === entries[0].index && configured) {
        if (liftCount < 4) warnings.push(`Week starting ${formatDate(wk)} fits only ${liftCount}/4 main lifts.`);
        if (cardioCount < 1) warnings.push('No cardio/swim fitted this week.');
      }
      planned[index].warning = warnings.join(' ');
    });
  });
  return planned;
}

export function regenerateFutureOnly(state, nowIso = todayIso()) {
  const generated = generateSchedule(state.rows);
  const rows = state.rows.map((row, index) => {
    const isHistorical = row.date < nowIso || row.locked || row.completed;
    if (isHistorical) return row;
    const next = generated[index];
    return {
      ...row,
      session: next.session,
      warning: next.warning,
      originalSession: row.originalSession || next.session,
    };
  });
  return { ...state, rows };
}

export function generateNewPlan(state) {
  const generated = generateSchedule(state.rows);
  const rows = generated.map((row) => ({
    ...row,
    originalSession: row.originalSession || row.session,
  }));
  return { ...state, rows, meta: { ...state.meta, generatedAt: new Date().toISOString() } };
}

export function groupByWeek(rows) {
  const result = {};
  rows.forEach((row, index) => {
    const wk = weekKey(row.date);
    if (!result[wk]) result[wk] = [];
    result[wk].push({ row, index });
  });
  return result;
}

export function strictDietForDay(index) {
  const days = [
    { label: 'Chicken + turkey strict day', kcal: 1780, protein: 204, meals: ['High-protein yoghurt 450g, raspberries 100g, oats 25g, flaxseed 10g', 'Chicken breast 220g raw, cooked basmati rice 100g, green veg 300g', 'Lidl protein bar x1, apple x1', 'Turkey mince 250g raw, passata 200g, green veg 300g, olive oil 10g'] },
    { label: 'Chicken + salmon control day', kcal: 1834, protein: 177, meals: ['High-protein yoghurt 450g, raspberries 100g, oats 25g, flaxseed 10g', 'Chicken breast 220g raw, cooked basmati rice 125g, salad 300g', 'High-protein pudding x1, apple x1', 'Salmon 120g raw, potatoes 300g raw, green veg 400g, olive oil 5g'] },
    { label: 'Higher-protein cod day', kcal: 1884, protein: 208, meals: ['High-protein yoghurt 450g, raspberries 100g, oats 35g, flaxseed 10g', 'Chicken breast 240g raw, cooked basmati rice 100g, green veg 300g', 'Lidl protein bar x1, apple x1', 'Cod fillets 250g pack, potatoes 100g raw, green veg 400g, olive oil 20g'] },
    { label: 'On-call compatible strict day', kcal: 1839, protein: 204, meals: ['High-protein yoghurt 450g, raspberries 100g, oats 20g, flaxseed 10g', 'Chicken breast 220g raw, cooked basmati rice 100g, green veg 300g', 'Turkey mince 250g raw, passata 200g, potatoes 150g raw, green veg 300g, olive oil 10g', 'High-protein pudding x1, apple x1'] },
    { label: 'Post-shift high-protein day', kcal: 1886, protein: 215, meals: ['High-protein yoghurt 300g, banana x1', 'Eggs x2, chicken breast 150g raw, potatoes 150g raw, green veg 200g', 'Chicken breast 220g raw, cooked basmati rice 100g, green veg 300g', 'Cod fillets 250g pack, potatoes 150g raw, green veg 400g, olive oil 20g'] },
  ];
  return days[index % days.length];
}

export function generateDiet(rows) {
  let weekdayIndex = 0;
  return rows.map((row) => {
    const day = strictDietForDay(weekdayIndex);
    weekdayIndex += 1;
    return { date: row.date, ...day, type: day.label };
  });
}

function gramsAfter(text, label) {
  const match = text.match(new RegExp(`${label}\\s*(\\d+)g`, 'i'));
  return match ? Number(match[1]) : 0;
}
function countAfter(text, label) {
  const match = text.match(new RegExp(`${label}\\s*x(\\d+)`, 'i'));
  return match ? Number(match[1]) : 0;
}
export function formatGrams(grams) {
  if (!grams) return '0g';
  return grams < 1000 ? `${grams}g` : `${(grams / 1000).toFixed(grams % 1000 === 0 ? 0 : 2)}kg`;
}

export function shoppingList(diet, dietState = {}) {
  const totals = { yoghurt: 0, raspberries: 0, oats: 0, flaxseed: 0, chicken: 0, cookedRice: 0, greenVeg: 0, salad: 0, bars: 0, apples: 0, turkey: 0, passata: 0, oliveOil: 0, puddings: 0, salmon: 0, potatoes: 0, cod: 0, bananas: 0, eggs: 0 };
  diet.forEach((day) => {
    const status = dietState[day.date]?.status || 'on_plan';
    if (status !== 'on_plan') return;
    day.meals.forEach((meal) => {
      const lower = meal.toLowerCase();
      totals.yoghurt += gramsAfter(lower, 'yoghurt'); totals.raspberries += gramsAfter(lower, 'raspberries'); totals.oats += gramsAfter(lower, 'oats'); totals.flaxseed += gramsAfter(lower, 'flaxseed');
      totals.chicken += gramsAfter(lower, 'chicken breast'); totals.cookedRice += gramsAfter(lower, 'cooked basmati rice'); totals.greenVeg += gramsAfter(lower, 'green veg'); totals.salad += gramsAfter(lower, 'salad');
      totals.turkey += gramsAfter(lower, 'turkey mince'); totals.passata += gramsAfter(lower, 'passata'); totals.oliveOil += gramsAfter(lower, 'olive oil'); totals.salmon += gramsAfter(lower, 'salmon');
      totals.potatoes += gramsAfter(lower, 'potatoes'); totals.cod += gramsAfter(lower, 'cod fillets'); totals.eggs += countAfter(lower, 'eggs'); totals.bananas += countAfter(lower, 'banana'); totals.apples += countAfter(lower, 'apple');
      if (lower.includes('protein bar')) totals.bars += 1;
      if (lower.includes('high-protein pudding')) totals.puddings += 1;
    });
  });
  const list = [];
  const add = (section, item, amount, note, show = true) => { if (show) list.push({ id: item.toLowerCase().replace(/[^a-z0-9]+/g, '-'), section, item, amount, note }); };
  add('Overview', 'On-plan diet days', `${diet.filter((day) => (dietState[day.date]?.status || 'on_plan') === 'on_plan').length} days`, 'Shopping only counts on-plan strict days.');
  add('Protein', 'Milbona High Protein Greek Style Yoghurt', formatGrams(totals.yoghurt), 'Exact planned amount; buy enough tubs to cover this.', totals.yoghurt > 0);
  add('Fruit', 'Frozen raspberries', formatGrams(totals.raspberries), 'Exact planned amount.', totals.raspberries > 0);
  add('Carbs', 'Crownfield oats', formatGrams(totals.oats), 'Exact planned amount; measure portions.', totals.oats > 0);
  add('Extras', 'Alesto milled flaxseed', formatGrams(totals.flaxseed), 'Exact planned amount; small measured portions only.', totals.flaxseed > 0);
  add('Protein', 'Birchwood chicken breast', formatGrams(totals.chicken), 'Raw planned weight.', totals.chicken > 0);
  add('Carbs', 'Cooked basmati rice', formatGrams(totals.cookedRice), 'Cooked weight required by plan; buy dry rice and weigh cooked portions.', totals.cookedRice > 0);
  add('Veg', 'Low-carb green veg', formatGrams(totals.greenVeg), 'Broccoli, green beans, spinach, courgette, cabbage, cauliflower or mushrooms.', totals.greenVeg > 0);
  add('Veg', 'Salad', formatGrams(totals.salad), 'Planned salad quantity.', totals.salad > 0);
  add('Snacks', 'Lidl High Protein Bars', `${totals.bars} bars`, 'Variant dependent; check calories/protein.', totals.bars > 0);
  add('Fruit', 'Apples', `${totals.apples} apples`, 'Snack fruit.', totals.apples > 0);
  add('Protein', 'Lean turkey mince 7%', formatGrams(totals.turkey), 'Raw planned weight.', totals.turkey > 0);
  add('Extras', 'Passata', formatGrams(totals.passata), 'Planned amount; check added sugar/oil.', totals.passata > 0);
  add('Extras', 'Olive oil', formatGrams(totals.oliveOil), 'Measure on scales, no free-pouring.', totals.oliveOil > 0);
  add('Snacks', 'Milbona High Protein Pudding', `${totals.puddings} pots`, 'Flavour affects exact macros.', totals.puddings > 0);
  add('Protein', 'Salmon fillet', formatGrams(totals.salmon), 'Raw planned weight.', totals.salmon > 0);
  add('Carbs', 'Potatoes', formatGrams(totals.potatoes), 'Raw planned weight before cooking.', totals.potatoes > 0);
  add('Protein', 'Lighthouse Bay cod fillets', formatGrams(totals.cod), 'Planned pack/fillet weight; verify pack macros.', totals.cod > 0);
  add('Fruit', 'Bananas', `${totals.bananas} bananas`, 'Training/post-shift carb option.', totals.bananas > 0);
  add('Protein', 'Eggs', `${totals.eggs} eggs`, 'Planned quantity.', totals.eggs > 0);
  return list;
}

export function dietCompletionSummary(rows, dietState, variances = []) {
  const varianceDates = new Set(variances.filter((v) => v.date && (v.type === 'Diet deviation' || String(v.notes || '').trim())).map((v) => v.date));
  const unresolved = [];
  const byWeek = {};
  rows.forEach((row) => {
    const state = dietState[row.date] || defaultDietStatus(row.date);
    const status = state.status || 'on_plan';
    const wk = weekKey(row.date);
    if (!byWeek[wk]) byWeek[wk] = { offPlan: 0, total: 0 };
    byWeek[wk].total += 1;
    if (status !== 'on_plan') byWeek[wk].offPlan += 1;
    if (status === 'on_plan' && !state.complete && !varianceDates.has(row.date)) {
      unresolved.push(row.date);
    }
  });
  const warnings = Object.entries(byWeek).filter(([, value]) => value.offPlan > 2).map(([wk, value]) => `Week starting ${formatDate(wk)} has ${value.offPlan} off-plan/flexible diet days.`);
  return { unresolved, byWeek, warnings };
}

export function buildWeeklyReport(state, nowIso = todayIso()) {
  const dietPlan = generateDiet(state.rows);
  const dietSummary = dietCompletionSummary(state.rows, state.diet, state.variances);
  if (dietSummary.unresolved.length) {
    return {
      ok: false,
      blockers: dietSummary.unresolved.map((date) => `${formatDate(date)} has an incomplete on-plan diet day without a variance note.`),
      text: '',
    };
  }
  const calendar = state.rows.map((row) => `${formatDate(row.date)} | ${row.shift || 'Blank/free'} | ${row.equipment || 'No equipment selected'} | original: ${row.originalSession || row.session || 'Rest / flexible'} | current: ${row.session || 'Rest / flexible'} | completed: ${row.completed ? 'yes' : 'no'}${row.actualSession ? ` | actual: ${row.actualSession}` : ''}${row.warning ? ` | warning: ${row.warning}` : ''}`).join('\n');
  const dietLines = state.rows.map((row) => {
    const diet = state.diet[row.date] || defaultDietStatus(row.date);
    return `${formatDate(row.date)} | ${diet.status} | complete: ${diet.complete ? 'yes' : 'no'}${diet.note ? ` | note: ${diet.note}` : ''}`;
  }).join('\n');
  const varianceText = state.variances.length ? state.variances.map((v) => `- ${v.date || 'No date'} | ${v.type} | planned: ${v.planned || 'n/a'} | actual: ${v.actual || 'n/a'} | impact: ${v.impact} | notes: ${v.notes || ''}`).join('\n') : 'No variance logged.';
  const warningText = dietSummary.warnings.length ? dietSummary.warnings.map((w) => `- ${w}`).join('\n') : 'No diet status warnings.';
  const text = `TRANSFORMATION ENGINE v2 WEEKLY REPORT FOR CHATGPT\n\nPROGRAMME SETTINGS\nProgramme mode: ${state.meta.programmeMode}\nWorkout template: ${state.meta.workoutTemplate}\nDiet template: ${state.meta.dietTemplate}\nPlan length: ${state.meta.planLengthWeeks} week(s)\nReport generated: ${nowIso}\n\nPLANNED / REVISED CALENDAR\n${calendar}\n\nDIET COMPLETION\n${dietLines}\n\nDIET WARNINGS\n${warningText}\n\nVARIANCE FROM PLAN\n${varianceText}\n\nINTERPRETATION REQUEST\n- Assess whether the week stayed compatible with the current physique/cut target\n- Identify whether missed/swapped sessions need rescheduling\n- Interpret diet completion, off-plan days and variance notes\n- Recommend any next-week adjustment if needed`;
  return { ok: true, blockers: [], text };
}

export function updatePlanLength(state, weeks, startDate = state.meta.startDate) {
  const numericWeeks = Number.isFinite(Number(weeks)) ? Number(weeks) : 2;
  const safeWeeks = Math.min(4, Math.max(1, numericWeeks));
  const rows = createBlankRows(startDate, safeWeeks);
  return {
    ...state,
    meta: { ...state.meta, planLengthWeeks: safeWeeks, startDate },
    rows,
    diet: Object.fromEntries(rows.map((row) => [row.date, state.diet[row.date] || defaultDietStatus(row.date)])),
  };
}
