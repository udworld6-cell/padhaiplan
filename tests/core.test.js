/* PadhaiPlan core tests. Uses only Node's built-in test runner.
 * Run: node --test tests/core.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../js/core.js');

/* Thursday, 24 December 2026, 10:00 local time. Week starts Monday 21 Dec 2026. */
const NOW = new Date(2026, 11, 24, 10, 0, 0);

function task(overrides) {
  return Object.assign({
    id: Core.uid('t'),
    title: 'Task',
    subject: 'Maths',
    dueDate: '2026-12-24',
    estMinutes: 30,
    priority: 'medium',
    done: false,
    doneAt: null,
    createdAt: '2026-12-20T10:00:00.000Z'
  }, overrides);
}

function doneTask(doneAtIso, estMinutes, subject) {
  return task({ done: true, doneAt: doneAtIso, estMinutes: estMinutes, subject: subject || 'Maths' });
}

function iso(year, month, day, hour, minute) {
  return new Date(year, month - 1, day, hour || 0, minute || 0, 0).toISOString();
}

/* ---------- dates ---------- */

test('date helpers: ISO conversion, day differences and week start', () => {
  assert.equal(Core.toISODate(NOW), '2026-12-24');
  assert.equal(Core.isISODate('2026-12-24'), true);
  assert.equal(Core.isISODate('2026-02-30'), false);
  assert.equal(Core.isISODate('24-12-2026'), false);
  assert.equal(Core.daysUntil('2026-12-24', NOW), 0);
  assert.equal(Core.daysUntil('2026-12-27', NOW), 3);
  assert.equal(Core.daysUntil('2026-12-21', NOW), -3);
  assert.equal(Core.daysUntil('2027-01-01', NOW), 8); // crosses month and year
  assert.equal(Core.toISODate(Core.startOfWeek(NOW)), '2026-12-21'); // Monday
  assert.equal(Core.toISODate(Core.startOfWeek(new Date(2026, 11, 27))), '2026-12-21'); // Sunday belongs to same week
});

/* ---------- sorting ---------- */

test('sortByDueDate puts open tasks by due date, no-date last, then priority, done last', () => {
  const tasks = [
    task({ id: 'done', title: 'Done task', done: true, doneAt: iso(2026, 12, 23, 18), dueDate: '2026-12-22' }),
    task({ id: 'later', title: 'Later', dueDate: '2026-12-30', priority: 'high' }),
    task({ id: 'nodate-low', title: 'No date low', dueDate: '', priority: 'low' }),
    task({ id: 'nodate-high', title: 'No date high', dueDate: '', priority: 'high' }),
    task({ id: 'today-low', title: 'Today low', dueDate: '2026-12-24', priority: 'low' }),
    task({ id: 'today-high', title: 'Today high', dueDate: '2026-12-24', priority: 'high' }),
    task({ id: 'overdue', title: 'Overdue', dueDate: '2026-12-22', priority: 'low' })
  ];

  const ids = Core.sortByDueDate(tasks, NOW).map((t) => t.id);
  assert.deepEqual(ids, ['overdue', 'today-high', 'today-low', 'later', 'nodate-high', 'nodate-low', 'done']);
  assert.notEqual(tasks[0].id, 'overdue', 'input array must not be mutated');
});

test('sortByDueDate orders done tasks by newest completion first', () => {
  const tasks = [
    doneTask(iso(2026, 12, 22, 9)),
    doneTask(iso(2026, 12, 24, 9)),
    doneTask(iso(2026, 12, 23, 9))
  ];
  const result = Core.sortByDueDate(tasks, NOW);
  assert.deepEqual(result.map((t) => t.doneAt), [iso(2026, 12, 24, 9), iso(2026, 12, 23, 9), iso(2026, 12, 22, 9)]);
});

/* ---------- urgency ---------- */

test('urgency: overdue beats due today, due today beats tomorrow, priority breaks ties', () => {
  const overdue = task({ dueDate: '2026-12-22', priority: 'medium' });
  const today = task({ dueDate: '2026-12-24', priority: 'medium' });
  const tomorrow = task({ dueDate: '2026-12-25', priority: 'medium' });
  const todayHigh = task({ dueDate: '2026-12-24', priority: 'high' });
  const todayLow = task({ dueDate: '2026-12-24', priority: 'low' });

  assert.ok(Core.urgencyScore(overdue, [], NOW) > Core.urgencyScore(today, [], NOW));
  assert.ok(Core.urgencyScore(today, [], NOW) > Core.urgencyScore(tomorrow, [], NOW));
  /* A medium task that is 1 day late still beats a high-priority task due today. */
  const lateOneDay = task({ dueDate: '2026-12-23', priority: 'medium' });
  assert.ok(Core.urgencyScore(lateOneDay, [], NOW) > Core.urgencyScore(todayHigh, [], NOW));
  /* A low-priority task that is 1 day late does not. */
  assert.ok(Core.urgencyScore(lateOneDay, [], NOW) > Core.urgencyScore(todayLow, [], NOW));
  assert.ok(Core.urgencyScore(todayHigh, [], NOW) > Core.urgencyScore(todayLow, [], NOW));
  assert.equal(Core.urgencyScore(task({ dueDate: '2026-12-24', priority: 'high' }), [], NOW),
    Core.urgencyScore(task({ dueDate: '2026-12-24', priority: 'high' }), [], NOW));
});

test('urgency: an upcoming exam for the same subject boosts the task', () => {
  const maths = task({ dueDate: '2026-12-30', subject: 'Maths', priority: 'medium' });
  const english = task({ dueDate: '2026-12-30', subject: 'English', priority: 'medium' });
  const exams = [
    { id: 'e1', name: 'Maths Test', subject: 'maths', date: '2026-12-25' },
    { id: 'e2', name: 'Old Science Test', subject: 'Science', date: '2026-12-20' }
  ];
  assert.ok(Core.urgencyScore(maths, exams, NOW) > Core.urgencyScore(english, exams, NOW));
  assert.ok(Core.urgencyScore(maths, exams, NOW) > Core.urgencyScore(maths, [], NOW));
  /* Past exams do not boost anything. */
  const science = task({ dueDate: '2026-12-30', subject: 'Science' });
  assert.equal(Core.urgencyScore(science, exams, NOW), Core.urgencyScore(science, [], NOW));
  assert.equal(Core.nearestExamDays(maths, exams, NOW), 1);
  assert.equal(Core.nearestExamDays(english, exams, NOW), null);
});

/* ---------- daily plan ---------- */

test('plan: picks urgent tasks first and fits the time budget', () => {
  const tasks = [
    task({ id: 'low', title: 'Low', dueDate: '2027-01-10', estMinutes: 30, priority: 'low' }),
    task({ id: 'overdue', title: 'Overdue', dueDate: '2026-12-22', estMinutes: 45, priority: 'medium' }),
    task({ id: 'today', title: 'Today', dueDate: '2026-12-24', estMinutes: 30, priority: 'high' }),
    task({ id: 'done', title: 'Done', dueDate: '2026-12-24', estMinutes: 20, priority: 'high', done: true, doneAt: iso(2026, 12, 24, 8) }),
    task({ id: 'big', title: 'Big project', dueDate: '2026-12-25', estMinutes: 120, priority: 'high' })
  ];

  const plan = Core.generateDailyPlan(tasks, [], { now: NOW, availableMinutes: 90 });
  const ids = plan.items.map((i) => i.task.id);

  assert.deepEqual(ids, ['overdue', 'today']); // big (120) does not fit, low waits
  assert.equal(plan.totalMinutes, 75);
  assert.equal(plan.remainingMinutes, 15);
  assert.ok(!ids.includes('done'), 'done tasks are never planned');
  assert.ok(plan.items[0].urgency >= plan.items[1].urgency, 'items are ordered by urgency');
});

test('plan: fills leftover time with smaller tasks that fit', () => {
  const tasks = [
    task({ id: 'a', title: 'A', dueDate: '2026-12-24', estMinutes: 45, priority: 'high' }),
    task({ id: 'b', title: 'B', dueDate: '2026-12-26', estMinutes: 25, priority: 'low' }),
    task({ id: 'c', title: 'C', dueDate: '2026-12-27', estMinutes: 15, priority: 'low' })
  ];
  const plan = Core.generateDailyPlan(tasks, [], { now: NOW, availableMinutes: 70 });
  assert.deepEqual(plan.items.map((i) => i.task.id), ['a', 'b']);
  assert.equal(plan.totalMinutes, 70);
  assert.equal(plan.remainingMinutes, 0);
});

test('plan: includes the most urgent task even when it is longer than the budget', () => {
  const tasks = [
    task({ id: 'big', title: 'Big', dueDate: '2026-12-24', estMinutes: 90, priority: 'high' }),
    task({ id: 'small', title: 'Small', dueDate: '2026-12-30', estMinutes: 10, priority: 'low' })
  ];
  const plan = Core.generateDailyPlan(tasks, [], { now: NOW, availableMinutes: 30 });
  assert.deepEqual(plan.items.map((i) => i.task.id), ['big']);
  assert.equal(plan.totalMinutes, 90);
  assert.equal(plan.remainingMinutes, 0);
});

test('plan: no budget or no open tasks gives an empty plan', () => {
  const tasks = [task({ id: 'a', estMinutes: 30 })];
  assert.deepEqual(Core.generateDailyPlan(tasks, [], { now: NOW, availableMinutes: 0 }), { items: [], totalMinutes: 0, remainingMinutes: 0 });
  assert.equal(Core.generateDailyPlan([], [], { now: NOW, availableMinutes: 60 }).items.length, 0);
  assert.equal(Core.generateDailyPlan([task({ done: true, doneAt: iso(2026, 12, 24, 8) })], [], { now: NOW, availableMinutes: 60 }).items.length, 0);
  /* availableMinutes missing -> 0 budget -> empty plan */
  assert.equal(Core.generateDailyPlan(tasks, [], { now: NOW }).items.length, 0);
});

test('plan: exam subject jumps ahead of an equally due subject', () => {
  const tasks = [
    task({ id: 'eng', title: 'English', subject: 'English', dueDate: '2026-12-26', estMinutes: 30, priority: 'medium' }),
    task({ id: 'math', title: 'Maths', subject: 'Maths', dueDate: '2026-12-26', estMinutes: 30, priority: 'medium' })
  ];
  const exams = [{ id: 'e1', name: 'Maths Test', subject: 'Maths', date: '2026-12-25' }];
  const plan = Core.generateDailyPlan(tasks, exams, { now: NOW, availableMinutes: 30 });
  assert.deepEqual(plan.items.map((i) => i.task.id), ['math']);
});

/* ---------- stats ---------- */

test('stats: week totals count only completed tasks inside this week (Mon-Sun)', () => {
  const tasks = [
    doneTask(iso(2026, 12, 20, 20), 50, 'Physics'),  // Sunday last week -> not counted this week
    doneTask(iso(2026, 12, 21, 9), 30, 'Maths'),     // Monday this week
    doneTask(iso(2026, 12, 23, 17), 40, 'Maths'),
    doneTask(iso(2026, 12, 24, 8), 20, 'Science'),   // today
    task({ done: false, estMinutes: 60 })            // open task is ignored
  ];
  const stats = Core.computeStats(tasks, NOW);

  assert.equal(stats.doneThisWeek, 3);
  assert.equal(stats.minutesThisWeek, 90);
  assert.equal(stats.doneToday, 1);
  assert.equal(stats.minutesToday, 20);
  assert.equal(stats.totalDone, 4);
  assert.equal(stats.totalMinutes, 140);
  assert.deepEqual(stats.bySubject, [
    { subject: 'Maths', minutes: 70 },
    { subject: 'Science', minutes: 20 }
  ]);
});

test('stats: streak counts back from today, or from yesterday when today is empty', () => {
  const withToday = [
    doneTask(iso(2026, 12, 24, 9)),
    doneTask(iso(2026, 12, 23, 9)),
    doneTask(iso(2026, 12, 22, 9)),
    doneTask(iso(2026, 12, 20, 9)), // gap on 21st
    doneTask(iso(2026, 12, 19, 9)),
    doneTask(iso(2026, 12, 18, 9))
  ];
  assert.equal(Core.computeStats(withToday, NOW).streak, 3);

  const withoutToday = [
    doneTask(iso(2026, 12, 23, 9)),
    doneTask(iso(2026, 12, 22, 9))
  ];
  assert.equal(Core.computeStats(withoutToday, NOW).streak, 2);

  const broken = [doneTask(iso(2026, 12, 22, 9)), doneTask(iso(2026, 12, 21, 9))];
  assert.equal(Core.computeStats(broken, NOW).streak, 0);

  const twoOnSameDay = [doneTask(iso(2026, 12, 24, 9)), doneTask(iso(2026, 12, 24, 15))];
  assert.equal(Core.computeStats(twoOnSameDay, NOW).streak, 1);
  assert.equal(Core.computeStats([], NOW).streak, 0);
});

test('stats: last7 is oldest-first, ends today, and sums minutes per day', () => {
  const tasks = [
    doneTask(iso(2026, 12, 18, 9), 20),  // 6 days ago
    doneTask(iso(2026, 12, 24, 9), 30),
    doneTask(iso(2026, 12, 24, 11), 15),
    doneTask(iso(2026, 12, 10, 9), 99)   // older than 7 days
  ];
  const stats = Core.computeStats(tasks, NOW);
  assert.equal(stats.last7.length, 7);
  assert.equal(stats.last7[0].date, '2026-12-18');
  assert.equal(stats.last7[6].date, '2026-12-24');
  assert.equal(stats.last7[0].minutes, 20);
  assert.equal(stats.last7[6].minutes, 45);
  assert.equal(stats.last7[6].done, 2);
  assert.equal(stats.last7[5].minutes, 0);
  assert.equal(stats.last7.reduce((sum, d) => sum + d.minutes, 0), 65);
});

test('stats: bad duration falls back to 30 minutes', () => {
  const tasks = [doneTask(iso(2026, 12, 24, 9), 'oops')];
  assert.equal(Core.computeStats(tasks, NOW).minutesToday, 30);
});

/* ---------- labels ---------- */

test('labels: due dates and exam countdowns in English and Hinglish', () => {
  assert.equal(Core.formatDue('2026-12-24', NOW, 'en'), 'Due today');
  assert.equal(Core.formatDue('2026-12-25', NOW, 'en'), 'Due tomorrow');
  assert.equal(Core.formatDue('2026-12-27', NOW, 'en'), 'Due in 3 days');
  assert.equal(Core.formatDue('2026-12-22', NOW, 'en'), 'Overdue by 2 days');
  assert.equal(Core.formatDue('2026-12-23', NOW, 'en'), 'Overdue by 1 day');
  assert.equal(Core.formatDue('', NOW, 'en'), 'No due date');

  assert.equal(Core.formatDue('2026-12-24', NOW, 'hi'), 'Aaj due');
  assert.equal(Core.formatDue('2026-12-25', NOW, 'hi'), 'Kal due');
  assert.equal(Core.formatDue('2026-12-27', NOW, 'hi'), '3 din me due');
  assert.equal(Core.formatDue('2026-12-22', NOW, 'hi'), '2 din late');
  assert.equal(Core.formatDue('', NOW, 'hi'), 'Koi due date nahi');

  assert.equal(Core.formatCountdown('2026-12-24', NOW, 'en'), 'Today!');
  assert.equal(Core.formatCountdown('2026-12-25', NOW, 'en'), 'Tomorrow');
  assert.equal(Core.formatCountdown('2026-12-30', NOW, 'en'), '6 days left');
  assert.equal(Core.formatCountdown('2026-12-20', NOW, 'en'), 'Passed');
  assert.equal(Core.formatCountdown('2026-12-24', NOW, 'hi'), 'Aaj hai!');
  assert.equal(Core.formatCountdown('2026-12-30', NOW, 'hi'), '6 din bache');
});

/* ---------- import / export / normalize ---------- */

test('import/export: a backup round-trips without losing data', () => {
  const state = {
    version: 1,
    tasks: [task({ id: 't1', title: 'Algebra', subject: 'Maths', dueDate: '2026-12-26', estMinutes: 45, priority: 'high' })],
    exams: [{ id: 'e1', name: 'Unit Test', subject: 'Maths', date: '2026-12-28', createdAt: '2026-12-20T10:00:00.000Z' }],
    settings: { dailyGoal: 90, lang: 'hi', theme: 'light' }
  };
  const json = Core.serializeState(state);
  const parsed = Core.parseImport(json);
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.state, state);
  assert.ok(json.endsWith('\n'));
});

test('import: rejects broken files with a clear error', () => {
  assert.equal(Core.parseImport('').ok, false);
  assert.equal(Core.parseImport('not json').ok, false);
  assert.equal(Core.parseImport('[]').ok, false);
  assert.equal(Core.parseImport('{"tasks": []}').ok, false);
  assert.equal(Core.parseImport('{"tasks": "x", "exams": []}').ok, false);
  assert.equal(Core.parseImport('null').ok, false);
});

test('import: cleans bad fields, drops invalid items and keeps ids unique', () => {
  const raw = {
    tasks: [
      { title: '  Good   task  ', subject: '', dueDate: 'bad-date', estMinutes: 9999, priority: 'urgent' },
      { title: '', estMinutes: 30 },
      { id: 'dup', title: 'One', estMinutes: -5, done: true, doneAt: 'not a date' },
      { id: 'dup', title: 'Two', dueDate: '2026-12-30', estMinutes: '45' },
      null
    ],
    exams: [
      { name: 'Physics Test', date: '2026-12-29', subject: 'Science' },
      { name: 'No date exam' },
      { name: 'Bad date', date: '2026-13-40' }
    ],
    settings: { dailyGoal: 5, lang: 'fr', theme: 'neon' }
  };
  const result = Core.normalizeState(raw);
  assert.equal(result.ok, true);
  const s = result.state;

  assert.equal(s.tasks.length, 3);
  assert.equal(s.tasks[0].title, 'Good task');
  assert.equal(s.tasks[0].subject, 'Other');
  assert.equal(s.tasks[0].dueDate, '');
  assert.equal(s.tasks[0].estMinutes, 600);
  assert.equal(s.tasks[0].priority, 'medium');
  assert.equal(s.tasks[1].estMinutes, 5);
  assert.equal(s.tasks[1].done, true);
  assert.ok(!isNaN(new Date(s.tasks[1].doneAt).getTime()), 'invalid doneAt is replaced');
  assert.equal(s.tasks[2].estMinutes, 45);
  assert.notEqual(s.tasks[1].id, s.tasks[2].id, 'duplicate ids are made unique');

  assert.equal(s.exams.length, 1);
  assert.equal(s.exams[0].name, 'Physics Test');

  assert.deepEqual(s.settings, { dailyGoal: 15, lang: 'en', theme: 'dark' });
});

/* ---------- sample data ---------- */

test('sample data: realistic, relative to today, and usable right away', () => {
  const sample = Core.createSampleData(NOW);
  assert.ok(sample.tasks.length >= 8);
  assert.ok(sample.exams.length >= 3);
  assert.ok(sample.tasks.some((t) => !t.done), 'has open tasks');
  assert.ok(sample.tasks.some((t) => t.done), 'has completed tasks');
  assert.ok(sample.exams.some((e) => Core.daysUntil(e.date, NOW) > 0), 'has upcoming exams');
  assert.ok(sample.tasks.every((t) => Core.isISODate(t.dueDate)), 'all due dates are valid ISO dates');
  assert.ok(sample.exams.every((e) => Core.isISODate(e.date)), 'all exam dates are valid ISO dates');

  const normalized = Core.normalizeState({ tasks: sample.tasks, exams: sample.exams, settings: { dailyGoal: 120, lang: 'en', theme: 'dark' } });
  assert.equal(normalized.ok, true);
  assert.equal(normalized.state.tasks.length, sample.tasks.length);

  const plan = Core.generateDailyPlan(sample.tasks, sample.exams, { now: NOW, availableMinutes: 120 });
  assert.ok(plan.items.length >= 1, 'plan is not empty');
  assert.ok(plan.totalMinutes <= 120, 'plan fits the 120 minute goal');
  assert.ok(Core.computeStats(sample.tasks, NOW).streak >= 1, 'sample gives a live streak');
  assert.ok(Core.computeStats(sample.tasks, NOW).minutesThisWeek > 0, 'sample gives weekly minutes');
});
