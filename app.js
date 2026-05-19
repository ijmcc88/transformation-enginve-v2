import {
  APP_VERSION,
  SHIFT_OPTIONS,
  EQUIPMENT_OPTIONS,
  CONSTRAINT_OPTIONS,
  VARIANCE_TYPES,
  IMPACT_OPTIONS,
  PROGRAMME_MODES,
  WORKOUT_TEMPLATES,
  DIET_TEMPLATES,
  WORKOUTS,
  createInitialState,
  updatePlanLength,
  generateNewPlan,
  regenerateFutureOnly,
  generateDiet,
  shoppingList,
  buildWeeklyReport,
  defaultDietStatus,
  formatDate,
  isPastDate,
  todayIso,
  LIFT_ORDER,
} from './engine.mjs';

const STORAGE_KEY = 'transformation-engine-v2-state';
const root = document.getElementById('app');
let state = loadState();
let tab = 'dashboard';
let selectedWorkout = 'Upper Push';
let workoutView = 'full';
let hideChecked = state.ui?.hideCheckedShopping || false;
let notice = '';

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.meta?.version) return parsed;
    }
  } catch (error) {
    console.warn('Failed to load state', error);
  }
  return createInitialState(undefined, 2);
}

function saveState(message = 'Saved locally.') {
  state.ui = { ...(state.ui || {}), hideCheckedShopping: hideChecked };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  notice = message;
  render();
}

function setState(next, message = '') {
  state = next;
  if (message) notice = message;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  render();
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));
}

function optionsHtml(options, value, placeholder = 'Select') {
  return options.map((option) => `<option value="${escapeHtml(option)}" ${option === value ? 'selected' : ''}>${escapeHtml(option || placeholder)}</option>`).join('');
}

function sessionClass(session) {
  if (session === 'Cardio/Swim') return 'pill cyan';
  if (session === 'Lower + Core') return 'pill green';
  if (session === 'Rest / flexible') return 'pill muted';
  return 'pill dark';
}

function dietLabel(status) {
  return {
    on_plan: 'On-plan strict',
    flexible: 'Flexible / off-plan',
    protein: 'Protein-protection only',
    travel: 'Travel/social exception',
  }[status] || 'On-plan strict';
}

function dietOptions(value) {
  const options = [
    ['on_plan', 'On-plan strict'],
    ['flexible', 'Flexible / off-plan'],
    ['protein', 'Protein-protection only'],
    ['travel', 'Travel/social exception'],
  ];
  return options.map(([key, label]) => `<option value="${key}" ${key === value ? 'selected' : ''}>${label}</option>`).join('');
}

function render() {
  const dietPlan = generateDiet(state.rows);
  const shop = shoppingList(dietPlan, state.diet);
  const report = buildWeeklyReport(state);
  const stats = computeStats(dietPlan, shop, report);
  root.innerHTML = `
    <div class="shell">
      ${renderHero(stats)}
      ${renderTabs()}
      <main class="main-panel">${renderTab(dietPlan, shop, report)}</main>
    </div>
  `;
  attachEvents();
}

function computeStats(dietPlan, shop, report) {
  const rows = state.rows;
  const lifts = rows.filter((row) => LIFT_ORDER.includes(row.session)).length;
  const cardio = rows.filter((row) => row.session === 'Cardio/Swim').length;
  const completedDiet = rows.filter((row) => state.diet[row.date]?.complete).length;
  const offPlan = rows.filter((row) => (state.diet[row.date]?.status || 'on_plan') !== 'on_plan').length;
  const warnings = rows.filter((row) => row.warning).length + report.blockers.length;
  return { lifts, cardio, completedDiet, offPlan, warnings, shopping: shop.length, dietDays: dietPlan.length };
}

function renderHero(stats) {
  return `
    <section class="hero">
      <div class="hero-main">
        <div class="eyebrow">Fitness Programme · v${APP_VERSION}</div>
        <h1>The Transformation Engine</h1>
        <p>Live plan management for training, diet adherence, shopping and weekly reporting.</p>
      </div>
      <div class="hero-actions">
        <button class="btn light" data-action="save">Save locally</button>
        <button class="btn ghost" data-action="reset">New plan</button>
      </div>
      ${notice ? `<div class="notice">${escapeHtml(notice)}</div>` : ''}
      <div class="stat-grid">
        ${statCard('Plan length', `${state.meta.planLengthWeeks} wk`, state.meta.programmeMode)}
        ${statCard('Lifts', stats.lifts, 'Planned main sessions')}
        ${statCard('Cardio/swim', stats.cardio, 'Priority retained')}
        ${statCard('Diet complete', `${stats.completedDiet}/${stats.dietDays}`, `${stats.offPlan} flexible/off-plan`)}
        ${statCard('Warnings', stats.warnings, 'Resolve before report')}
      </div>
    </section>
  `;
}

function statCard(label, value, sub) {
  return `<div class="stat"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(sub || '')}</small></div>`;
}

function renderTabs() {
  const tabs = [
    ['dashboard', 'Dashboard'],
    ['setup', 'Plan setup'],
    ['calendar', 'Calendar'],
    ['workouts', 'Workouts'],
    ['diet', 'Diet'],
    ['shopping', 'Shopping'],
    ['variance', 'Variance'],
    ['report', 'Weekly report'],
  ];
  return `<nav class="tabs">${tabs.map(([id, label]) => `<button class="tab ${tab === id ? 'active' : ''}" data-tab="${id}">${label}</button>`).join('')}</nav>`;
}

function renderTab(dietPlan, shop, report) {
  if (tab === 'setup') return renderSetup();
  if (tab === 'calendar') return renderCalendar();
  if (tab === 'workouts') return renderWorkouts();
  if (tab === 'diet') return renderDiet(dietPlan);
  if (tab === 'shopping') return renderShopping(shop);
  if (tab === 'variance') return renderVariance();
  if (tab === 'report') return renderReport(report);
  return renderDashboard(report);
}

function renderDashboard(report) {
  const today = todayIso();
  const todaysRow = state.rows.find((row) => row.date === today) || state.rows.find((row) => row.date > today) || state.rows[0];
  const todaysDiet = todaysRow ? (state.diet[todaysRow.date] || defaultDietStatus(todaysRow.date)) : null;
  return `
    <section class="grid two">
      <div class="card feature-card">
        <span class="eyebrow">Current priority</span>
        <h2>${todaysRow ? `${formatDate(todaysRow.date)} · ${todaysRow.session}` : 'No active plan'}</h2>
        <p>${todaysRow ? `${todaysRow.shift || 'No shift selected'} · ${todaysRow.equipment || 'No equipment selected'}` : 'Create a new plan to begin.'}</p>
        ${todaysRow?.warning ? `<div class="warning">${escapeHtml(todaysRow.warning)}</div>` : ''}
        <button class="btn primary" data-tab="calendar">Open calendar</button>
      </div>
      <div class="card feature-card">
        <span class="eyebrow">Diet status</span>
        <h2>${todaysDiet ? dietLabel(todaysDiet.status) : 'No diet day'}</h2>
        <p>${todaysDiet?.complete ? 'Marked complete.' : 'Not yet marked complete.'}</p>
        ${report.ok ? '<div class="success">Weekly report currently clear to generate.</div>' : `<div class="warning">${report.blockers.length} diet item(s) need explanation before report.</div>`}
        <button class="btn secondary" data-tab="diet">Open diet</button>
      </div>
    </section>
    <section class="card">
      <h2>v2 focus</h2>
      <div class="feature-list">
        <div><strong>Historical locking</strong><span>Past/completed days are preserved when regenerating.</span></div>
        <div><strong>Diet accountability</strong><span>Incomplete on-plan diet days require a variance note.</span></div>
        <div><strong>Standalone workflow</strong><span>Weekly report remains the only essential export.</span></div>
        <div><strong>Phone-first polish</strong><span>Cleaner cards, stronger hierarchy and less spreadsheet feel.</span></div>
      </div>
    </section>
  `;
}

function renderSetup() {
  return `
    <section class="card">
      <div class="section-head"><div><span class="eyebrow">Generate plan</span><h2>Plan setup</h2><p>Choose the plan window and active template labels before generating.</p></div></div>
      <div class="form-grid">
        <label>Start date<input type="date" id="setup-start" value="${escapeHtml(state.meta.startDate)}"></label>
        <label>Plan length<select id="setup-weeks">${[1,2,3,4].map((w) => `<option value="${w}" ${w === state.meta.planLengthWeeks ? 'selected' : ''}>${w} week${w > 1 ? 's' : ''}</option>`).join('')}</select></label>
        <label>Programme mode<select id="setup-mode">${optionsHtml(PROGRAMME_MODES, state.meta.programmeMode)}</select></label>
        <label>Workout template<select id="setup-workout-template">${optionsHtml(WORKOUT_TEMPLATES, state.meta.workoutTemplate)}</select></label>
        <label>Diet template<select id="setup-diet-template">${optionsHtml(DIET_TEMPLATES, state.meta.dietTemplate)}</select></label>
      </div>
      <div class="button-row">
        <button class="btn primary" data-action="apply-setup">Create blank plan window</button>
        <button class="btn secondary" data-action="generate-plan">Generate full schedule</button>
        <button class="btn secondary" data-action="regen-future">Regenerate future only</button>
      </div>
      <div class="info-box">Future-only regeneration preserves past, locked and completed days so weekly reporting does not rewrite history.</div>
    </section>
  `;
}

function renderCalendar() {
  return `
    <section class="card">
      <div class="section-head"><div><span class="eyebrow">Live plan</span><h2>Calendar</h2><p>Update future rota/equipment, then regenerate future only if the rota changes.</p></div><button class="btn secondary" data-action="regen-future">Regenerate future only</button></div>
      <div class="calendar-list">${state.rows.map((row, index) => renderDayRow(row, index)).join('')}</div>
    </section>
  `;
}

function renderDayRow(row, index) {
  const locked = row.date < todayIso() || row.locked || row.completed;
  return `
    <article class="day-row ${locked ? 'locked' : ''}">
      <div class="day-date"><strong>${formatDate(row.date)}</strong><small>${row.date}${locked ? ' · locked' : ''}</small></div>
      <div class="day-fields">
        <select data-row="${index}" data-field="shift" ${locked ? 'disabled' : ''}>${optionsHtml(SHIFT_OPTIONS, row.shift, 'Shift')}</select>
        <select data-row="${index}" data-field="equipment" ${locked ? 'disabled' : ''}>${optionsHtml(EQUIPMENT_OPTIONS, row.equipment, 'Equipment')}</select>
        <select data-row="${index}" data-field="constraint" ${locked ? 'disabled' : ''}>${optionsHtml(CONSTRAINT_OPTIONS, row.constraint, 'Constraint')}</select>
        <input data-row="${index}" data-field="note" value="${escapeHtml(row.note)}" placeholder="Note" ${locked ? 'disabled' : ''}>
      </div>
      <div class="day-session">
        <span class="${sessionClass(row.session)}">${escapeHtml(row.session)}</span>
        ${row.originalSession && row.originalSession !== row.session ? `<small>Original: ${escapeHtml(row.originalSession)}</small>` : ''}
        ${row.warning ? `<small class="warn-text">${escapeHtml(row.warning)}</small>` : ''}
      </div>
      <div class="day-actions">
        <label class="checkline"><input type="checkbox" data-row="${index}" data-action="toggle-row-complete" ${row.completed ? 'checked' : ''}> Done</label>
        <label class="checkline"><input type="checkbox" data-row="${index}" data-action="toggle-row-lock" ${row.locked ? 'checked' : ''}> Lock</label>
      </div>
    </article>
  `;
}

function renderWorkouts() {
  const exercises = WORKOUTS[selectedWorkout].exercises
    .filter((item) => document.body.dataset.includeOptional !== 'false' || !item.optional)
    .map((item) => tailorExerciseForView(item, workoutView));
  return `
    <section class="grid workout-grid">
      <aside class="card"><span class="eyebrow">Template library</span><h2>Workouts</h2>${Object.keys(WORKOUTS).map((name) => `<button class="side-button ${selectedWorkout === name ? 'active' : ''}" data-workout="${escapeHtml(name)}">${escapeHtml(name)}</button>`).join('')}</aside>
      <div class="card"><div class="section-head"><div><span class="eyebrow">${escapeHtml(workoutView)}</span><h2>${escapeHtml(selectedWorkout)}</h2><p>${escapeHtml(WORKOUTS[selectedWorkout].purpose)}</p></div><select id="workout-view"><option value="full" ${workoutView === 'full' ? 'selected' : ''}>Full gym</option><option value="fatigue" ${workoutView === 'fatigue' ? 'selected' : ''}>Fatigue-adjusted</option><option value="home" ${workoutView === 'home' ? 'selected' : ''}>Home DB + bench</option><option value="hotel" ${workoutView === 'hotel' ? 'selected' : ''}>Hotel gym</option></select></div><div class="exercise-list">${exercises.map(renderExercise).join('')}</div></div>
    </section>
  `;
}

function tailorExerciseForView(item, mode) {
  if (mode === 'fatigue') return { ...item, prescription: item.optional || item.finisher ? 'Omit if flat' : `${item.prescription}; reduce 1 set or 10-15% load`, notes: `${item.notes} Keep 2-3 RIR and avoid grinding reps.` };
  if (mode === 'home') return { ...item, name: item.home, notes: `${item.notes} Home substitution.` };
  if (mode === 'hotel') return { ...item, name: item.hotel, notes: `${item.notes} Use closest available machine/cable/DB option.` };
  return item;
}

function renderExercise(item) {
  return `<div class="exercise"><div><strong>${escapeHtml(item.name)}</strong><p>${escapeHtml(item.notes)}</p></div><span>${escapeHtml(item.prescription)}</span>${item.optional || item.finisher ? `<em>${item.finisher ? 'Finisher' : 'Optional'}</em>` : ''}</div>`;
}

function renderDiet(dietPlan) {
  const ordered = [...dietPlan].sort((a, b) => dietSortScore(a.date) - dietSortScore(b.date));
  return `<section class="card"><div class="section-head"><div><span class="eyebrow">Diet execution</span><h2>Diet plan</h2><p>Today and incomplete days stay at the top. On-plan incomplete days require a variance note before weekly report.</p></div></div><div class="diet-list">${ordered.map((day) => renderDietCard(day)).join('')}</div></section>`;
}

function dietSortScore(date) {
  const status = state.diet[date] || defaultDietStatus(date);
  const today = todayIso();
  if (date === today) return 0;
  if (!status.complete && date > today) return 10 + date.localeCompare(today);
  if (!status.complete && date < today) return 20;
  return 100;
}

function renderDietCard(day) {
  const status = state.diet[day.date] || defaultDietStatus(day.date);
  return `
    <article class="diet-card ${status.complete ? 'complete' : ''}">
      <div class="diet-title"><div><strong>${formatDate(day.date)}</strong><small>${escapeHtml(day.type)} · ${day.kcal} kcal · ${day.protein}g protein</small></div><label class="checkline"><input type="checkbox" data-diet-date="${day.date}" data-action="toggle-diet-complete" ${status.complete ? 'checked' : ''}> Complete</label></div>
      <div class="form-grid compact"><label>Status<select data-diet-date="${day.date}" data-action="diet-status">${dietOptions(status.status)}</select></label><label>Note<input data-diet-date="${day.date}" data-action="diet-note" value="${escapeHtml(status.note)}" placeholder="Optional note"></label></div>
      <ul>${day.meals.map((meal) => `<li>${escapeHtml(meal)}</li>`).join('')}</ul>
    </article>
  `;
}

function renderShopping(shop) {
  const visible = hideChecked ? shop.filter((item) => !state.shoppingChecked[item.id]) : shop;
  const sections = [...new Set(visible.map((item) => item.section))];
  return `<section class="card"><div class="section-head"><div><span class="eyebrow">Lidl-first</span><h2>Shopping list</h2><p>Ticked items persist locally for in-store use.</p></div><div class="button-row"><button class="btn secondary" data-action="toggle-hide-checked">${hideChecked ? 'Show checked' : 'Hide checked'}</button><button class="btn ghost-dark" data-action="clear-shopping">Clear ticks</button></div></div>${sections.map((section) => `<h3 class="section-label">${escapeHtml(section)}</h3><div class="shopping-list">${visible.filter((item) => item.section === section).map(renderShoppingItem).join('')}</div>`).join('')}</section>`;
}

function renderShoppingItem(item) {
  const checked = Boolean(state.shoppingChecked[item.id]);
  return `<label class="shopping-item ${checked ? 'checked' : ''}"><input type="checkbox" data-shop-id="${item.id}" ${checked ? 'checked' : ''}><div><strong>${escapeHtml(item.item)}</strong><span>${escapeHtml(item.amount)} · ${escapeHtml(item.note)}</span></div></label>`;
}

function renderVariance() {
  return `<section class="card"><div class="section-head"><div><span class="eyebrow">Audit trail</span><h2>Variance log</h2><p>Use this for missed sessions, diet deviations, rota changes and social flexibility.</p></div><button class="btn primary" data-action="add-variance">Add variance</button></div><div class="variance-list">${state.variances.map(renderVarianceRow).join('') || '<p class="empty">No variance logged.</p>'}</div></section>`;
}

function renderVarianceRow(v, index) {
  return `<article class="variance-row"><input type="date" data-variance="${index}" data-field="date" value="${escapeHtml(v.date || '')}"><select data-variance="${index}" data-field="type">${optionsHtml(VARIANCE_TYPES, v.type || 'Other')}</select><input data-variance="${index}" data-field="planned" value="${escapeHtml(v.planned || '')}" placeholder="Planned"><input data-variance="${index}" data-field="actual" value="${escapeHtml(v.actual || '')}" placeholder="Actual"><select data-variance="${index}" data-field="impact">${optionsHtml(IMPACT_OPTIONS, v.impact || 'Neutral')}</select><input data-variance="${index}" data-field="notes" value="${escapeHtml(v.notes || '')}" placeholder="Notes / explanation"></article>`;
}

function renderReport(report) {
  return `<section class="card"><div class="section-head"><div><span class="eyebrow">Weekly bridge to ChatGPT</span><h2>Weekly report</h2><p>This is the only export v2 prioritises.</p></div><button class="btn primary" data-action="copy-report" ${report.ok ? '' : 'disabled'}>Copy weekly report</button></div>${report.ok ? '<div class="success">Ready to generate. No unexplained incomplete on-plan diet days.</div>' : `<div class="warning"><strong>Resolve before report:</strong><ul>${report.blockers.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul></div>`}<textarea readonly>${escapeHtml(report.ok ? report.text : report.blockers.join('\n'))}</textarea></section>`;
}

function attachEvents() {
  document.querySelectorAll('[data-tab]').forEach((el) => el.addEventListener('click', () => { tab = el.dataset.tab; render(); }));
  document.querySelectorAll('[data-action]').forEach((el) => el.addEventListener('click', handleAction));
  document.querySelectorAll('[data-row][data-field]').forEach((el) => el.addEventListener('change', handleRowEdit));
  document.querySelectorAll('[data-diet-date]').forEach((el) => el.addEventListener('change', handleDietEdit));
  document.querySelectorAll('[data-shop-id]').forEach((el) => el.addEventListener('change', handleShoppingTick));
  document.querySelectorAll('[data-variance]').forEach((el) => el.addEventListener('change', handleVarianceEdit));
  document.querySelectorAll('[data-workout]').forEach((el) => el.addEventListener('click', () => { selectedWorkout = el.dataset.workout; render(); }));
  const workoutSelect = document.getElementById('workout-view');
  if (workoutSelect) workoutSelect.addEventListener('change', (e) => { workoutView = e.target.value; render(); });
}

function handleAction(event) {
  const action = event.currentTarget.dataset.action;
  if (action === 'save') return saveState();
  if (action === 'reset') {
    if (confirm('Create a new blank plan and clear current local data?')) setState(createInitialState(undefined, 2), 'New blank v2 plan created.');
    return;
  }
  if (action === 'apply-setup') {
    const weeks = Number(document.getElementById('setup-weeks').value);
    const start = document.getElementById('setup-start').value;
    const next = updatePlanLength(state, weeks, start);
    next.meta.programmeMode = document.getElementById('setup-mode').value;
    next.meta.workoutTemplate = document.getElementById('setup-workout-template').value;
    next.meta.dietTemplate = document.getElementById('setup-diet-template').value;
    setState(next, 'Plan window updated. Add rota/equipment then generate schedule.');
    return;
  }
  if (action === 'generate-plan') return setState(generateNewPlan(state), 'Full schedule generated.');
  if (action === 'regen-future') return setState(regenerateFutureOnly(state), 'Future schedule regenerated; locked/past/completed days preserved.');
  if (action === 'toggle-row-complete') return toggleRowComplete(event.currentTarget.dataset.row);
  if (action === 'toggle-row-lock') return toggleRowLock(event.currentTarget.dataset.row);
  if (action === 'toggle-diet-complete') return toggleDietComplete(event.currentTarget.dataset.dietDate, event.currentTarget.checked);
  if (action === 'add-variance') return addVariance();
  if (action === 'copy-report') return copyReport();
  if (action === 'toggle-hide-checked') { hideChecked = !hideChecked; return saveState(hideChecked ? 'Checked shopping items hidden.' : 'Checked shopping items shown.'); }
  if (action === 'clear-shopping') { state.shoppingChecked = {}; return saveState('Shopping ticks cleared.'); }
}

function handleRowEdit(event) {
  const index = Number(event.target.dataset.row);
  const field = event.target.dataset.field;
  state.rows[index] = { ...state.rows[index], [field]: event.target.value };
  saveState('Calendar updated. Regenerate future if the rota change affects scheduling.');
}

function toggleRowComplete(index) {
  const i = Number(index);
  const row = state.rows[i];
  state.rows[i] = { ...row, completed: !row.completed, locked: !row.completed ? true : row.locked };
  saveState(state.rows[i].completed ? 'Session marked complete and locked.' : 'Session marked incomplete.');
}

function toggleRowLock(index) {
  const i = Number(index);
  state.rows[i] = { ...state.rows[i], locked: !state.rows[i].locked };
  saveState(state.rows[i].locked ? 'Day locked.' : 'Day unlocked.');
}

function handleDietEdit(event) {
  const date = event.target.dataset.dietDate;
  const existing = state.diet[date] || defaultDietStatus(date);
  if (event.target.dataset.action === 'diet-status') existing.status = event.target.value;
  if (event.target.dataset.action === 'diet-note') existing.note = event.target.value;
  state.diet[date] = existing;
  saveState('Diet status updated.');
}

function toggleDietComplete(date, checked) {
  const existing = state.diet[date] || defaultDietStatus(date);
  state.diet[date] = { ...existing, complete: checked };
  saveState(checked ? 'Diet day marked complete.' : 'Diet day marked incomplete.');
}

function handleShoppingTick(event) {
  const id = event.target.dataset.shopId;
  state.shoppingChecked[id] = event.target.checked;
  saveState(event.target.checked ? 'Shopping item checked.' : 'Shopping item unchecked.');
}

function addVariance() {
  state.variances.push({ id: `var-${Date.now()}`, date: todayIso(), type: 'Other', planned: '', actual: '', impact: 'Neutral', notes: '' });
  saveState('Variance row added.');
}

function handleVarianceEdit(event) {
  const index = Number(event.target.dataset.variance);
  const field = event.target.dataset.field;
  state.variances[index] = { ...state.variances[index], [field]: event.target.value };
  saveState('Variance updated.');
}

async function copyReport() {
  const report = buildWeeklyReport(state);
  if (!report.ok) {
    notice = 'Report blocked: unresolved diet completion gaps.';
    render();
    return;
  }
  await navigator.clipboard.writeText(report.text);
  notice = 'Weekly report copied.';
  render();
}

render();
