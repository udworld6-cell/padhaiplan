/* PadhaiPlan — core logic (pure functions, no DOM).
 * Runs in the browser as window.PadhaiCore and in Node via module.exports.
 * Everything here is deterministic for a given `now`, so it is easy to test.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PadhaiCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY_MS = 24 * 60 * 60 * 1000;
  var PRIORITIES = ['low', 'medium', 'high'];
  var PRIORITY_POINTS = { low: 0, medium: 5, high: 10 };
  var LANGS = ['en', 'hi'];
  var THEMES = ['dark', 'light'];
  var LIMITS = {
    title: 90,
    subject: 30,
    name: 80,
    estMinutes: [5, 600],
    dailyGoal: [15, 720],
    defaultMinutes: 30,
    defaultGoal: 120
  };

  /* ------------------------------------------------------------------ *
   * Small helpers
   * ------------------------------------------------------------------ */

  function pad2(n) { return String(n).padStart(2, '0'); }
  function norm(s) { return String(s == null ? '' : s).trim().toLowerCase(); }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0] || null; }

  function clampNum(value, min, max, fallback) {
    var n = Number(value);
    if (!isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
  }

  function cleanText(value, max) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max);
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /* ------------------------------------------------------------------ *
   * Dates. All dates are local-time "YYYY-MM-DD" strings.
   * ------------------------------------------------------------------ */

  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }

  function toISODate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function isISODate(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var parts = s.split('-').map(Number);
    var dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return dt.getFullYear() === parts[0] && dt.getMonth() === parts[1] - 1 && dt.getDate() === parts[2];
  }

  function parseISODate(s) {
    var parts = s.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  /* Whole days from `now` to `dateStr`. 0 = today, -1 = yesterday, 1 = tomorrow. */
  function daysUntil(dateStr, now) {
    var base = startOfDay(now || new Date());
    return Math.round((parseISODate(dateStr).getTime() - base.getTime()) / DAY_MS);
  }

  /* Monday of the week that contains `d`. */
  function startOfWeek(d) {
    var s = startOfDay(d);
    var offset = (s.getDay() + 6) % 7;
    return addDays(s, -offset);
  }

  function isValidDateString(s) {
    return typeof s === 'string' && s !== '' && !isNaN(new Date(s).getTime());
  }

  /* ------------------------------------------------------------------ *
   * Urgency scoring
   *   urgency = due-date points + priority points + next-exam points
   * Higher score = do it sooner. Overdue work always beats due-today work.
   * ------------------------------------------------------------------ */

  function priorityPoints(p) {
    return Object.prototype.hasOwnProperty.call(PRIORITY_POINTS, p) ? PRIORITY_POINTS[p] : PRIORITY_POINTS.medium;
  }

  /* Days until the nearest upcoming exam for the task's subject (0..n), or null. */
  function nearestExamDays(task, exams, now) {
    var subject = norm(task && task.subject);
    if (!subject) return null;
    var best = null;
    (exams || []).forEach(function (exam) {
      if (!exam || !isISODate(exam.date)) return;
      if (norm(exam.subject) !== subject) return;
      var d = daysUntil(exam.date, now || new Date());
      if (d >= 0 && (best === null || d < best)) best = d;
    });
    return best;
  }

  function urgencyScore(task, exams, now) {
    var day = now || new Date();
    var due;
    if (task.dueDate && isISODate(task.dueDate)) {
      var d = daysUntil(task.dueDate, day);
      if (d <= 0) due = 45 + (d < 0 ? 4 : 0) + Math.min(-d, 7) * 3; // due today 45, late: 1 day 52, 2 days 55, up to 73
      else due = Math.max(0, 44 - d * 4);            // tomorrow 36, in 9 days 4, later 0
    } else {
      due = 4;                                        // no due date: low-urgency filler
    }
    var examDays = nearestExamDays(task, exams, day);
    var exam = (examDays !== null && examDays <= 8) ? 28 - examDays * 3 : 0;
    return Math.round((due + priorityPoints(task.priority) + exam) * 100) / 100;
  }

  /* ------------------------------------------------------------------ *
   * Sorting
   * ------------------------------------------------------------------ */

  /* Open tasks first, by due date (soonest first, no date last), then priority.
   * Done tasks last, newest completion first. */
  function sortByDueDate(tasks, now) {
    var day = now || new Date();
    var list = (tasks || []).filter(Boolean).slice();
    list.sort(function (a, b) {
      if (!!a.done !== !!b.done) return a.done ? 1 : -1;
      if (a.done) return String(b.doneAt || '').localeCompare(String(a.doneAt || ''));
      var hasA = a.dueDate && isISODate(a.dueDate), hasB = b.dueDate && isISODate(b.dueDate);
      if (hasA !== hasB) return hasA ? -1 : 1;
      if (hasA) {
        var diff = parseISODate(a.dueDate).getTime() - parseISODate(b.dueDate).getTime();
        if (diff !== 0) return diff;
      }
      var prio = priorityPoints(b.priority) - priorityPoints(a.priority);
      if (prio !== 0) return prio;
      return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
    });
    return list;
  }

  /* Open tasks by urgency score (used by the daily plan). */
  function sortByUrgency(tasks, exams, now) {
    var day = now || new Date();
    var list = (tasks || []).filter(function (t) { return t && !t.done; });
    return list.map(function (task) {
      return { task: task, urgency: urgencyScore(task, exams, day) };
    }).sort(function (a, b) {
      if (b.urgency !== a.urgency) return b.urgency - a.urgency;
      var da = a.task.dueDate && isISODate(a.task.dueDate) ? parseISODate(a.task.dueDate).getTime() : Infinity;
      var db = b.task.dueDate && isISODate(b.task.dueDate) ? parseISODate(b.task.dueDate).getTime() : Infinity;
      if (da !== db) return da - db;
      return String(a.task.createdAt || '').localeCompare(String(b.task.createdAt || ''));
    });
  }

  function taskMinutes(task) {
    var n = Number(task && task.estMinutes);
    if (!isFinite(n) || n <= 0) return LIMITS.defaultMinutes;
    return Math.min(LIMITS.estMinutes[1], Math.max(LIMITS.estMinutes[0], Math.round(n)));
  }

  /* ------------------------------------------------------------------ *
   * Daily plan
   * The most urgent open task always goes first, even if it is longer
   * than the time budget. Then smaller tasks are added while they fit.
   * ------------------------------------------------------------------ */

  function generateDailyPlan(tasks, exams, options) {
    var opts = options || {};
    var now = opts.now || new Date();
    var budget = Math.max(0, Math.floor(Number(opts.availableMinutes) || 0));
    var ranked = sortByUrgency(tasks, exams, now);
    var items = [];
    var used = 0;

    if (budget > 0 && ranked.length > 0) {
      var first = ranked[0];
      items.push(first);
      used = taskMinutes(first.task);
      ranked.slice(1).forEach(function (cand) {
        var mins = taskMinutes(cand.task);
        if (used + mins <= budget) {
          items.push(cand);
          used += mins;
        }
      });
    }

    return {
      items: items,
      totalMinutes: used,
      remainingMinutes: Math.max(0, budget - used)
    };
  }

  /* ------------------------------------------------------------------ *
   * Statistics
   * ------------------------------------------------------------------ */

  function doneDate(task) {
    if (!task || !task.done) return null;
    var t = new Date(task.doneAt || '');
    return isNaN(t.getTime()) ? null : startOfDay(t);
  }

  function computeStats(tasks, now) {
    var day = now || new Date();
    var today = startOfDay(day);
    var weekStart = startOfWeek(today);
    var weekEnd = addDays(weekStart, 7);
    var list = (tasks || []).filter(Boolean);

    var doneThisWeek = 0;
    var minutesThisWeek = 0;
    var doneToday = 0;
    var minutesToday = 0;
    var totalDone = 0;
    var totalMinutes = 0;
    var activeDays = {};
    var bySubjectMap = {};

    list.forEach(function (task) {
      if (!task.done) return;
      var d = doneDate(task);
      var mins = taskMinutes(task);
      totalDone += 1;
      totalMinutes += mins;
      if (!d) return;
      activeDays[toISODate(d)] = true;
      if (toISODate(d) === toISODate(today)) {
        doneToday += 1;
        minutesToday += mins;
      }
      if (d.getTime() >= weekStart.getTime() && d.getTime() < weekEnd.getTime()) {
        doneThisWeek += 1;
        minutesThisWeek += mins;
        var subject = cleanText(task.subject, LIMITS.subject) || 'Other';
        bySubjectMap[subject] = (bySubjectMap[subject] || 0) + mins;
      }
    });

    /* Streak: consecutive days with at least one completed task, ending today (or yesterday). */
    var streak = 0;
    var cursor = today;
    if (!activeDays[toISODate(cursor)]) cursor = addDays(cursor, -1);
    while (activeDays[toISODate(cursor)]) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }

    /* Last 7 days, oldest first. */
    var last7 = [];
    for (var i = 6; i >= 0; i--) {
      var date = addDays(today, -i);
      var iso = toISODate(date);
      var minutes = 0;
      var done = 0;
      list.forEach(function (task) {
        if (!task.done) return;
        var d = doneDate(task);
        if (d && toISODate(d) === iso) {
          done += 1;
          minutes += taskMinutes(task);
        }
      });
      last7.push({ date: iso, minutes: minutes, done: done });
    }

    var bySubject = Object.keys(bySubjectMap).map(function (subject) {
      return { subject: subject, minutes: bySubjectMap[subject] };
    }).sort(function (a, b) {
      return b.minutes - a.minutes || a.subject.localeCompare(b.subject);
    });

    return {
      doneToday: doneToday,
      minutesToday: minutesToday,
      doneThisWeek: doneThisWeek,
      minutesThisWeek: minutesThisWeek,
      streak: streak,
      totalDone: totalDone,
      totalMinutes: totalMinutes,
      last7: last7,
      bySubject: bySubject
    };
  }

  /* ------------------------------------------------------------------ *
   * Labels (English + simple Hinglish)
   * ------------------------------------------------------------------ */

  function formatDue(dueDate, now, lang) {
    var hi = lang === 'hi';
    if (!dueDate || !isISODate(dueDate)) return hi ? 'Koi due date nahi' : 'No due date';
    var d = daysUntil(dueDate, now || new Date());
    if (hi) {
      if (d < 0) return (-d) + ' din late';
      if (d === 0) return 'Aaj due';
      if (d === 1) return 'Kal due';
      return d + ' din me due';
    }
    if (d < 0) return 'Overdue by ' + (-d) + ' day' + (d === -1 ? '' : 's');
    if (d === 0) return 'Due today';
    if (d === 1) return 'Due tomorrow';
    return 'Due in ' + d + ' days';
  }

  function formatCountdown(dateStr, now, lang) {
    var hi = lang === 'hi';
    var d = daysUntil(dateStr, now || new Date());
    if (hi) {
      if (d < 0) return 'Ho gaya';
      if (d === 0) return 'Aaj hai!';
      if (d === 1) return 'Kal hai';
      return d + ' din bache';
    }
    if (d < 0) return 'Passed';
    if (d === 0) return 'Today!';
    if (d === 1) return 'Tomorrow';
    return d + ' days left';
  }

  /* ------------------------------------------------------------------ *
   * State shape, import / export
   * ------------------------------------------------------------------ */

  function defaultSettings() {
    return { dailyGoal: LIMITS.defaultGoal, lang: 'en', theme: 'dark' };
  }

  function defaultState() {
    return { version: 1, tasks: [], exams: [], settings: defaultSettings() };
  }

  function normalizeTask(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var title = cleanText(raw.title, LIMITS.title);
    if (!title) return null;
    var done = !!raw.done;
    var doneAt = null;
    if (done) {
      var t = new Date(raw.doneAt || Date.now());
      doneAt = isNaN(t.getTime()) ? new Date().toISOString() : t.toISOString();
    }
    return {
      id: cleanText(raw.id, 40) || uid('t'),
      title: title,
      subject: cleanText(raw.subject, LIMITS.subject) || 'Other',
      dueDate: isISODate(raw.dueDate) ? raw.dueDate : '',
      estMinutes: clampNum(raw.estMinutes, LIMITS.estMinutes[0], LIMITS.estMinutes[1], LIMITS.defaultMinutes),
      priority: PRIORITIES.indexOf(raw.priority) >= 0 ? raw.priority : 'medium',
      done: done,
      doneAt: doneAt,
      createdAt: isValidDateString(raw.createdAt) ? raw.createdAt : new Date().toISOString()
    };
  }

  function normalizeExam(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var name = cleanText(raw.name || raw.title, LIMITS.name);
    if (!name || !isISODate(raw.date)) return null;
    return {
      id: cleanText(raw.id, 40) || uid('e'),
      name: name,
      subject: cleanText(raw.subject, LIMITS.subject) || 'Other',
      date: raw.date,
      createdAt: isValidDateString(raw.createdAt) ? raw.createdAt : new Date().toISOString()
    };
  }

  function normalizeSettings(raw) {
    var src = (raw && typeof raw === 'object') ? raw : {};
    return {
      dailyGoal: clampNum(src.dailyGoal, LIMITS.dailyGoal[0], LIMITS.dailyGoal[1], LIMITS.defaultGoal),
      lang: LANGS.indexOf(src.lang) >= 0 ? src.lang : 'en',
      theme: THEMES.indexOf(src.theme) >= 0 ? src.theme : 'dark'
    };
  }

  /* Accepts any object that looks like a backup. Returns {ok, state} or {ok:false, error}. */
  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ok: false, error: 'Backup must be a JSON object.' };
    }
    if (!Array.isArray(raw.tasks) || !Array.isArray(raw.exams)) {
      return { ok: false, error: 'Backup needs "tasks" and "exams" lists.' };
    }
    var seenIds = {};
    function uniqueId(item) {
      if (seenIds[item.id]) item.id = uid('x');
      seenIds[item.id] = true;
      return item;
    }
    var tasks = raw.tasks.map(normalizeTask).filter(Boolean).map(uniqueId);
    var exams = raw.exams.map(normalizeExam).filter(Boolean).map(uniqueId);
    return {
      ok: true,
      state: {
        version: 1,
        tasks: tasks,
        exams: exams,
        settings: normalizeSettings(raw.settings)
      }
    };
  }

  function serializeState(state) {
    var clean = normalizeState(state);
    var out = clean.ok ? clean.state : defaultState();
    return JSON.stringify(out, null, 2) + '\n';
  }

  function parseImport(text) {
    if (typeof text !== 'string' || !text.trim()) {
      return { ok: false, error: 'File is empty.' };
    }
    var raw;
    try {
      raw = JSON.parse(text);
    } catch (err) {
      return { ok: false, error: 'File is not valid JSON.' };
    }
    return normalizeState(raw);
  }

  /* ------------------------------------------------------------------ *
   * Sample data (dates are relative to `now`, so the demo always looks live)
   * ------------------------------------------------------------------ */

  function createSampleData(now) {
    var day = now || new Date();
    var today = startOfDay(day);
    var stamp = new Date().toISOString();
    var doneToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), Math.max(8, day.getHours()), 0, 0).toISOString();
    var doneYesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 18, 30, 0).toISOString();
    var doneTwoDays = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2, 17, 0, 0).toISOString();

    function task(title, subject, dueOffset, minutes, priority, doneAt) {
      return {
        id: uid('t'),
        title: title,
        subject: subject,
        dueDate: toISODate(addDays(today, dueOffset)),
        estMinutes: minutes,
        priority: priority,
        done: !!doneAt,
        doneAt: doneAt || null,
        createdAt: stamp
      };
    }

    function exam(name, subject, offset) {
      return {
        id: uid('e'),
        name: name,
        subject: subject,
        date: toISODate(addDays(today, offset)),
        createdAt: stamp
      };
    }

    return {
      tasks: [
        task('Revise Chapter 4 formulas', 'Maths', 0, 30, 'high', doneToday),
        task('Learn 20 English words', 'English', 0, 20, 'low', doneToday),
        task('Science notes: Light and Reflection', 'Science', 0, 25, 'medium', doneYesterday),
        task('Hindi worksheet', 'Hindi', -1, 20, 'medium', doneTwoDays),
        task('History chapter 3 reading', 'Social Science', -1, 25, 'medium', null),
        task('Maths homework: Trigonometry Ex 8.2', 'Maths', 0, 45, 'high', null),
        task('Science: Ray diagram practice', 'Science', 1, 30, 'high', null),
        task('English essay draft', 'English', 2, 40, 'medium', null),
        task('Social Science map work', 'Social Science', 4, 30, 'low', null),
        task('Computer practical file', 'Computer', 6, 60, 'medium', null)
      ],
      exams: [
        exam('Maths Unit Test 2', 'Maths', 3),
        exam('Science Half-Yearly', 'Science', 9),
        exam('English Oral', 'English', 14),
        exam('Hindi Test 1', 'Hindi', -4)
      ]
    };
  }

  return {
    PRIORITIES: PRIORITIES,
    LANGS: LANGS,
    THEMES: THEMES,
    LIMITS: LIMITS,
    uid: uid,
    startOfDay: startOfDay,
    addDays: addDays,
    toISODate: toISODate,
    isISODate: isISODate,
    parseISODate: parseISODate,
    daysUntil: daysUntil,
    startOfWeek: startOfWeek,
    urgencyScore: urgencyScore,
    nearestExamDays: nearestExamDays,
    sortByDueDate: sortByDueDate,
    sortByUrgency: sortByUrgency,
    taskMinutes: taskMinutes,
    generateDailyPlan: generateDailyPlan,
    computeStats: computeStats,
    formatDue: formatDue,
    formatCountdown: formatCountdown,
    defaultState: defaultState,
    normalizeTask: normalizeTask,
    normalizeExam: normalizeExam,
    normalizeState: normalizeState,
    serializeState: serializeState,
    parseImport: parseImport,
    createSampleData: createSampleData,
    byId: byId
  };
});
