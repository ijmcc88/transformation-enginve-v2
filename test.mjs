import {
  APP_VERSION,
  WORKOUTS,
  createInitialState,
  updatePlanLength,
  generateNewPlan,
  regenerateFutureOnly,
  generateDiet,
  shoppingList,
  buildWeeklyReport,
  dietCompletionSummary,
  todayIso,
} from './engine.mjs';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const state = createInitialState('2026-06-01', 2);
assert(APP_VERSION === '2.0.0', 'Version should be v2.0.0');
assert(state.rows.length === 14, 'Initial state should create 14 rows for 2 weeks');
assert(state.meta.planLengthWeeks === 2, 'Initial plan length should be 2 weeks');

const fourWeek = updatePlanLength(state, 4, '2026-06-01');
assert(fourWeek.rows.length === 28, 'Plan length 4 should create 28 rows');
const capped = updatePlanLength(state, 9, '2026-06-01');
assert(capped.rows.length === 28, 'Plan length should cap at 4 weeks');
const floored = updatePlanLength(state, 0, '2026-06-01');
assert(floored.rows.length === 7, 'Plan length should floor at 1 week');

const fullGym = createInitialState('2026-06-01', 1);
fullGym.rows = fullGym.rows.map((row) => ({ ...row, shift: 'Off', equipment: 'Full gym' }));
const generated = generateNewPlan(fullGym);
assert(generated.rows.some((row) => row.session === 'Upper Push'), 'Generated plan should include Upper Push in a full-gym week');
assert(generated.rows.some((row) => row.session === 'Cardio/Swim'), 'Generated plan should include Cardio/Swim in a full-gym week');
assert(generated.rows.every((row) => row.originalSession), 'Generated plan should stamp original sessions');

const changed = structuredClone(generated);
changed.rows[0].date = '2026-05-01';
changed.rows[0].session = 'Lower + Core';
changed.rows[0].completed = true;
changed.rows[1].shift = 'Off';
changed.rows[1].equipment = 'Full gym';
const revised = regenerateFutureOnly(changed, '2026-06-01');
assert(revised.rows[0].session === 'Lower + Core', 'Historical/completed row should not be overwritten by future regeneration');

const diet = generateDiet(generated.rows);
assert(diet.length === 7, 'Diet generator should preserve row count');
const shop = shoppingList(diet, generated.diet);
assert(shop.length > 5, 'Shopping list should contain multiple items');
assert(shop.some((item) => item.section === 'Protein'), 'Shopping list should group protein items');

const incompleteSummary = dietCompletionSummary(generated.rows, generated.diet, []);
assert(incompleteSummary.unresolved.length === 7, 'Incomplete on-plan diet days should be unresolved without variance');
const blockedReport = buildWeeklyReport(generated, '2026-06-01');
assert(!blockedReport.ok, 'Weekly report should be blocked when on-plan diet days are incomplete without variance');
const completed = structuredClone(generated);
completed.rows.forEach((row) => { completed.diet[row.date].complete = true; });
const okReport = buildWeeklyReport(completed, '2026-06-01');
assert(okReport.ok, 'Weekly report should generate when diet days are complete');
assert(okReport.text.includes('PROGRAMME SETTINGS'), 'Weekly report should include programme settings');

const offPlan = structuredClone(completed);
offPlan.diet[offPlan.rows[0].date].status = 'flexible';
offPlan.diet[offPlan.rows[1].date].status = 'protein';
offPlan.diet[offPlan.rows[2].date].status = 'travel';
const offSummary = dietCompletionSummary(offPlan.rows, offPlan.diet, []);
assert(offSummary.warnings.length === 1, 'More than two off-plan days in a week should warn');
assert(WORKOUTS['Cardio/Swim'].exercises.length === 3, 'Cardio/swim should have three parts');
assert(WORKOUTS['Hybrid Upper Pump / Weak Point'].exercises.length >= 7, 'Optional hybrid pump session should exist');

console.log('Transformation Engine v2 self-tests passed.');
