/* PadhaiPlan — UI layer: rendering, events, localStorage, PWA hooks.
 * All planning and statistics logic lives in js/core.js (window.PadhaiCore).
 */
(function () {
  'use strict';

  var Core = window.PadhaiCore;
  var STORAGE_KEY = 'padhaiplan.v1';

  /* ------------------------------------------------------------------ *
   * Small DOM helpers
   * ------------------------------------------------------------------ */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var ICON = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10.5-10.5-4-4L4 16v4z"/><path d="M12.5 6l4 4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/></svg>',
    upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5m0 0L8 9m4-4l4 4M5 20h14"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/></svg>',
    clipboard: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5h6v3H9zM9 11h6M9 15h4"/></svg>',
    cap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5L2 9z"/><path d="M6 11.5V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.5"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3.4 2-4.5.3 1.5 1 2.3 2 2.8C10.6 8.5 11 5.5 12 3z"/></svg>',
    target: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H5v1.5A3 3 0 008 10.5M16 6h3v1.5a3 3 0 01-3 3M12 13v4M8.5 20h7M10 17h4"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 004 21.5v-16z"/><path d="M4 19a2.5 2.5 0 012.5-2.5H20M8 8h8M8 11.5h5"/></svg>'
  };

  /* ------------------------------------------------------------------ *
   * Text (English + simple Hinglish). Add a key here to add a label.
   * ------------------------------------------------------------------ */

  var I18N = {
    'app.tagline': { en: 'Study smart, offline.', hi: 'Padho smart, offline.' },

    'header.offline': { en: 'Offline', hi: 'Offline' },
    'header.install': { en: 'Install', hi: 'Install karo' },

    'nav.today': { en: 'Today', hi: 'Aaj' },
    'nav.tasks': { en: 'Tasks', hi: 'Kaam' },
    'nav.exams': { en: 'Exams', hi: 'Exam' },
    'nav.stats': { en: 'Progress', hi: 'Progress' },
    'nav.more': { en: 'More', hi: 'More' },

    'greet.morning': { en: 'Good morning', hi: 'Good morning' },
    'greet.afternoon': { en: 'Good afternoon', hi: 'Good afternoon' },
    'greet.evening': { en: 'Good evening', hi: 'Good evening' },
    'today.sub': { en: 'Here is your study plan for today.', hi: 'Yeh rahi aaj ki study plan.' },
    'today.doneToday': { en: 'Done today', hi: 'Aaj done' },
    'today.minToday': { en: 'Minutes today', hi: 'Aaj ke minutes' },
    'today.streak': { en: 'Day streak', hi: 'Streak' },
    'today.planTitle': { en: "Today's plan", hi: 'Aaj ka plan' },
    'today.examsTitle': { en: 'Exam countdown', hi: 'Exam countdown' },
    'today.planFor': { en: 'Plan for {n} of {g} min', hi: '{g} min me se {n} min ka plan' },
    'today.min': { en: 'min', hi: 'min' },
    'today.goalReached': { en: 'Daily goal reached. Great work!', hi: 'Aaj ka goal pura! Badhiya kaam!' },
    'today.goalReachedSub': { en: 'You can still tick extra tasks in the Tasks tab.', hi: 'Aur kaam ho to Tasks tab me tick karo.' },
    'today.noOpen': { en: 'No open tasks. Add one or load sample data.', hi: 'Koi open task nahi. Naya task add karo ya sample data load karo.' },
    'today.emptyPlan': { en: 'Nothing fits the time left today. Try again tomorrow or raise your daily goal in More.', hi: 'Aaj ke bache time me kuch fit nahi hota. Kal try karo ya More me goal badhao.' },
    'today.sample': { en: 'Try sample data', hi: 'Sample data try karo' },
    'today.how': { en: 'How it works', hi: 'Kaise chalta hai' },
    'today.seeAll': { en: 'All tasks', hi: 'Sab tasks' },
    'today.welcomeTitle': { en: 'Welcome to PadhaiPlan', hi: 'PadhaiPlan me swagat hai' },
    'today.welcomeSub': { en: 'A free study planner that works offline. Try it in 10 seconds:', hi: 'Free study planner jo offline chalta hai. 10 second me try karo:' },
    'today.welcome1': { en: 'Add tasks with a due date and time.', hi: 'Task add karo: due date aur time ke saath.' },
    'today.welcome2': { en: 'Add exam dates to see a countdown.', hi: 'Exam dates add karo, countdown dekho.' },
    'today.welcome3': { en: 'Tick tasks to build your streak.', hi: 'Task tick karo, streak banao.' },

    'tasks.title': { en: 'Tasks', hi: 'Kaam' },
    'tasks.add': { en: 'Add task', hi: 'Naya task' },
    'tasks.todo': { en: 'To do', hi: 'Karna hai' },
    'tasks.done': { en: 'Done', hi: 'Ho gaya' },
    'tasks.empty': { en: 'No tasks yet.', hi: 'Abhi koi task nahi.' },
    'tasks.emptySub': { en: 'Add homework, revision or a project step.', hi: 'Homework, revision ya project step add karo.' },
    'tasks.emptyDone': { en: 'No completed tasks yet.', hi: 'Abhi koi task pura nahi hua.' },
    'tasks.clearDone': { en: 'Clear done tasks', hi: 'Done tasks hatao' },
    'tasks.deleteConfirm': { en: 'Delete this task?', hi: 'Task delete karna hai?' },

    'exams.title': { en: 'Exams', hi: 'Exam' },
    'exams.add': { en: 'Add exam', hi: 'Exam add karo' },
    'exams.upcoming': { en: 'Upcoming', hi: 'Aane wale' },
    'exams.past': { en: 'Past', hi: 'Purane' },
    'exams.empty': { en: 'No exams added.', hi: 'Koi exam add nahi hai.' },
    'exams.emptySub': { en: 'Add exam dates to see a countdown. Tasks for that subject move up in your plan.', hi: 'Exam dates add karo, countdown dekho. Us subject ke tasks plan me upar aate hain.' },
    'exams.daysLeft': { en: 'days left', hi: 'din bache' },
    'exams.today': { en: 'today', hi: 'aaj' },
    'exams.passed': { en: 'passed', hi: 'ho gaya' },
    'exams.deleteConfirm': { en: 'Delete this exam?', hi: 'Exam delete karna hai?' },

    'stats.title': { en: 'Progress', hi: 'Progress' },
    'stats.weekDone': { en: 'Tasks done this week', hi: 'Is hafte done tasks' },
    'stats.weekMinutes': { en: 'Study minutes this week', hi: 'Is hafte ke minutes' },
    'stats.streak': { en: 'Day streak', hi: 'Streak' },
    'stats.days': { en: 'days', hi: 'din' },
    'stats.weekLabel': { en: 'this week', hi: 'is hafte' },
    'stats.totalDone': { en: 'Tasks done in total', hi: 'Total done tasks' },
    'stats.last7': { en: 'Last 7 days', hi: 'Pichle 7 din' },
    'stats.bySubject': { en: 'This week by subject', hi: 'Is hafte subject wise' },
    'stats.noData': { en: 'Complete a task to see your progress here.', hi: 'Ek task pura karo, progress yahan dikhega.' },
    'stats.min': { en: 'min', hi: 'min' },

    'more.title': { en: 'More', hi: 'More' },
    'more.settings': { en: 'Settings', hi: 'Settings' },
    'more.goal': { en: 'Daily study goal', hi: 'Roz ka study goal' },
    'more.goalHint': { en: 'Minutes per day (15 to 720)', hi: 'Roz ke minutes (15 se 720)' },
    'more.lang': { en: 'Language', hi: 'Bhasha' },
    'more.langEn': { en: 'English', hi: 'English' },
    'more.langHi': { en: 'Hinglish', hi: 'Hinglish' },
    'more.theme': { en: 'Theme', hi: 'Theme' },
    'more.themeDark': { en: 'Dark', hi: 'Dark' },
    'more.themeLight': { en: 'Light', hi: 'Light' },
    'more.data': { en: 'Your data', hi: 'Aapka data' },
    'more.dataHint': { en: 'Saved in this browser only. No server, no login.', hi: 'Sirf isi browser me saved. Koi server nahi, koi login nahi.' },
    'more.export': { en: 'Export data (JSON)', hi: 'Data export karo (JSON)' },
    'more.import': { en: 'Import data (JSON)', hi: 'Data import karo (JSON)' },
    'more.sample': { en: 'Load sample data', hi: 'Sample data load karo' },
    'more.clear': { en: 'Clear all tasks and exams', hi: 'Sab tasks aur exams hatao' },
    'more.install': { en: 'Install app', hi: 'App install karo' },
    'more.installHint': { en: 'Add PadhaiPlan to your home screen and use it offline.', hi: 'PadhaiPlan ko home screen pe add karo aur offline chalao.' },
    'more.installed': { en: 'PadhaiPlan is installed on this device.', hi: 'PadhaiPlan is device pe installed hai.' },
    'more.online': { en: 'You are online', hi: 'Aap online ho' },
    'more.offlineReady': { en: 'Ready to work offline', hi: 'Offline chalne ke liye taiyar' },
    'more.offlineNotReady': { en: 'Offline mode starts after the first load', hi: 'Pehli load ke baad offline mode chalu hota hai' },
    'more.how': { en: 'How it works', hi: 'Kaise chalta hai' },
    'more.sampleConfirm': { en: 'Replace current tasks and exams with sample data?', hi: 'Sample data se current tasks aur exams replace karein?' },
    'more.clearConfirm': { en: 'Remove all tasks and exams? Settings stay.', hi: 'Sab tasks aur exams hatane hain? Settings rahengi.' },

    'modal.addTask': { en: 'Add task', hi: 'Naya task' },
    'modal.editTask': { en: 'Edit task', hi: 'Task badlo' },
    'modal.addExam': { en: 'Add exam', hi: 'Naya exam' },
    'form.title': { en: 'Task', hi: 'Kaam' },
    'form.titlePh': { en: 'e.g. Chapter 5 homework', hi: 'jaise: Chapter 5 homework' },
    'form.subject': { en: 'Subject', hi: 'Subject' },
    'form.subjectPh': { en: 'e.g. Maths', hi: 'jaise: Maths' },
    'form.minutes': { en: 'Estimated minutes', hi: 'Kitne minute' },
    'form.due': { en: 'Due date', hi: 'Due date' },
    'form.priority': { en: 'Priority', hi: 'Priority' },
    'form.date': { en: 'Date', hi: 'Date' },
    'form.examName': { en: 'Exam name', hi: 'Exam ka naam' },
    'form.examPh': { en: 'e.g. Unit Test 2', hi: 'jaise: Unit Test 2' },
    'form.save': { en: 'Save', hi: 'Save karo' },
    'form.cancel': { en: 'Cancel', hi: 'Cancel' },
    'form.titleError': { en: 'Please enter a task name.', hi: 'Task ka naam likho.' },
    'form.examNameError': { en: 'Please enter an exam name.', hi: 'Exam ka naam likho.' },
    'form.dateError': { en: 'Please choose a date.', hi: 'Date chuno.' },
    'prio.high': { en: 'High', hi: 'High' },
    'prio.medium': { en: 'Medium', hi: 'Medium' },
    'prio.low': { en: 'Low', hi: 'Low' },

    'how.title': { en: 'How PadhaiPlan works', hi: 'PadhaiPlan kaise chalta hai' },
    'how.close': { en: 'Got it', hi: 'Samajh gaya' },
    'how.s1t': { en: 'Add your work', hi: 'Apna kaam add karo' },
    'how.s1b': { en: 'Add homework and revision tasks. Give each one a subject, a due date, an estimated time and a priority.', hi: 'Homework aur revision tasks add karo. Har task ko subject, due date, time aur priority do.' },
    'how.s2t': { en: 'Add exam dates', hi: 'Exam dates add karo' },
    'how.s2b': { en: 'PadhaiPlan shows a countdown for every exam. Tasks for a subject with a nearby exam get a boost in the plan.', hi: 'Har exam ka countdown dikhta hai. Jis subject ka exam paas hai, uske tasks plan me upar aate hain.' },
    'how.s3t': { en: "Get today's plan", hi: 'Aaj ka plan pao' },
    'how.s3b': { en: 'The plan is built automatically. Overdue and near-due tasks come first, then priority and exam urgency. It fits your daily minute goal.', hi: 'Plan apne aap banta hai. Late aur paas wale tasks pehle, phir priority aur exam. Plan aapke daily minute goal me fit hota hai.' },
    'how.s4t': { en: 'Tick tasks and watch progress', hi: 'Task tick karo, progress dekho' },
    'how.s4b': { en: 'Mark a task done to add its minutes. Progress shows your week, your streak and your last 7 days.', hi: 'Task done karo, uske minutes add ho jate hain. Progress me hafta, streak aur pichle 7 din dikhte hain.' },
    'how.s5t': { en: 'Works offline, your data stays with you', hi: 'Offline chalta hai, data aapke paas rehta hai' },
    'how.s5b': { en: 'No login, no server, no internet needed. Data is saved in this browser. Export a JSON backup or import it on another device.', hi: 'Koi login nahi, server nahi, internet nahi. Data isi browser me saved hai. JSON backup export karo ya dusre device pe import karo.' },

    'aria.markDone': { en: 'Mark as done', hi: 'Done mark karo' },
    'aria.markUndone': { en: 'Move back to to do', hi: 'Wapas to-do me daalo' },
    'aria.edit': { en: 'Edit task', hi: 'Task edit karo' },
    'aria.deleteTask': { en: 'Delete task', hi: 'Task delete karo' },
    'aria.deleteExam': { en: 'Delete exam', hi: 'Exam delete karo' },

    'toast.taskSaved': { en: 'Task saved.', hi: 'Task save ho gaya.' },
    'toast.taskDeleted': { en: 'Task deleted.', hi: 'Task delete ho gaya.' },
    'toast.taskDone': { en: 'Nice! Minutes added.', hi: 'Badhiya! Minutes add ho gaye.' },
    'toast.taskUndone': { en: 'Task moved back to to do.', hi: 'Task wapas to-do me.' },
    'toast.examSaved': { en: 'Exam saved.', hi: 'Exam save ho gaya.' },
    'toast.examDeleted': { en: 'Exam deleted.', hi: 'Exam delete ho gaya.' },
    'toast.exported': { en: 'Backup file downloaded.', hi: 'Backup file download ho gayi.' },
    'toast.imported': { en: 'Data imported.', hi: 'Data import ho gaya.' },
    'toast.importFailed': { en: 'Import failed: {msg}', hi: 'Import fail: {msg}' },
    'toast.sampleLoaded': { en: 'Sample data loaded.', hi: 'Sample data load ho gaya.' },
    'toast.cleared': { en: 'All tasks and exams removed.', hi: 'Sab tasks aur exams hata diye.' },
    'toast.doneCleared': { en: 'Done tasks removed.', hi: 'Done tasks hata diye.' },
    'toast.goalSaved': { en: 'Daily goal saved.', hi: 'Daily goal save ho gaya.' },
    'toast.installed': { en: 'PadhaiPlan installed. Open it from your home screen.', hi: 'PadhaiPlan install ho gaya. Home screen se kholo.' },
    'toast.offline': { en: 'You are offline. PadhaiPlan still works.', hi: 'Aap offline ho. PadhaiPlan phir bhi chalta hai.' },
    'toast.online': { en: 'Back online.', hi: 'Online ho gaye.' },
    'toast.storageError': { en: 'Could not save. Browser storage is full or blocked.', hi: 'Save nahi hua. Browser storage full ya blocked hai.' }
  };

  /* ------------------------------------------------------------------ *
   * App state
   * ------------------------------------------------------------------ */

  var state = loadState();
  var currentView = 'today';
  var deferredPrompt = null;
  var swReady = false;

  function t(key, vars) {
    var entry = I18N[key];
    var lang = state.settings.lang === 'hi' ? 'hi' : 'en';
    var text = entry ? (entry[lang] || entry.en) : key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        text = text.split('{' + name + '}').join(String(vars[name]));
      });
    }
    return text;
  }

  function defaultState() {
    return { version: 1, tasks: [], exams: [], settings: Core.defaultState().settings };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = Core.parseImport(raw);
      return parsed.ok ? parsed.state : defaultState();
    } catch (err) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      toast(t('toast.storageError'));
      return false;
    }
  }

  /* ------------------------------------------------------------------ *
   * Formatting helpers
   * ------------------------------------------------------------------ */

  function shortDate(iso) {
    if (!iso || !Core.isISODate(iso)) return '';
    var d = Core.parseISODate(iso);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function weekdayShort(iso) {
    return Core.parseISODate(iso).toLocaleDateString('en-IN', { weekday: 'short' });
  }

  function dueChipClass(task, now) {
    if (!task.dueDate) return '';
    var d = Core.daysUntil(task.dueDate, now);
    if (d < 0) return 'chip-late';
    if (d === 0) return 'chip-today';
    if (d <= 2) return 'chip-soon';
    return '';
  }

  function minutesHtml(total) {
    var m = Math.max(0, Math.round(Number(total) || 0));
    if (m >= 60) {
      var h = Math.floor(m / 60);
      var rest = m % 60;
      return esc(h) + '<small>h</small>' + (rest ? ' ' + esc(rest) + '<small>m</small>' : '');
    }
    return esc(m) + '<small>' + esc(t('stats.min')) + '</small>';
  }

  function plainMinutes(total) {
    var m = Math.max(0, Math.round(Number(total) || 0));
    if (m >= 60) {
      var h = Math.floor(m / 60);
      var rest = m % 60;
      return h + 'h' + (rest ? ' ' + rest + 'm' : '');
    }
    return m + ' ' + t('stats.min');
  }

  function chipsHtml(task, now, includePriority) {
    var lang = state.settings.lang;
    var html = '<div class="chips">';
    html += '<span class="chip chip-subject">' + esc(task.subject || 'Other') + '</span>';
    if (task.dueDate) {
      html += '<span class="chip ' + dueChipClass(task, now) + '">' + esc(Core.formatDue(task.dueDate, now, lang)) + '</span>';
    } else {
      html += '<span class="chip">' + esc(Core.formatDue('', now, lang)) + '</span>';
    }
    html += '<span class="chip">' + esc(Core.taskMinutes(task)) + ' ' + esc(t('today.min')) + '</span>';
    if (includePriority) {
      html += '<span class="chip chip-prio-' + esc(task.priority) + '">' + esc(t('prio.' + task.priority)) + '</span>';
    }
    html += '</div>';
    return html;
  }

  /* ------------------------------------------------------------------ *
   * Rendering: Today
   * ------------------------------------------------------------------ */

  function upcomingExams(now) {
    return state.exams.filter(function (e) { return Core.daysUntil(e.date, now) >= 0; })
      .sort(function (a, b) { return a.date.localeCompare(b.date); });
  }

  function renderToday() {
    var now = new Date();
    var lang = state.settings.lang;
    var goal = state.settings.dailyGoal;
    var stats = Core.computeStats(state.tasks, now);
    var openCount = state.tasks.filter(function (task) { return !task.done; }).length;
    var remainingBudget = Math.max(0, goal - stats.minutesToday);
    var hour = now.getHours();
    var greeting = hour < 12 ? t('greet.morning') : (hour < 17 ? t('greet.afternoon') : t('greet.evening'));
    var dateLine = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    var pct = goal > 0 ? Math.min(100, Math.round(stats.minutesToday / goal * 100)) : 0;

    var html = '';

    /* Hero */
    html += '<section class="hero">'
      + '<p class="hero-date">' + esc(dateLine) + '</p>'
      + '<h2 class="hero-title">' + esc(greeting) + ' 👋</h2>'
      + '<p class="hero-sub">' + esc(t('today.sub')) + '</p>'
      + '<div class="hero-stats">'
      + '<div class="hero-stat"><strong>' + esc(stats.doneToday) + '</strong><span>' + esc(t('today.doneToday')) + '</span></div>'
      + '<div class="hero-stat"><strong>' + esc(stats.minutesToday) + ' / ' + esc(goal) + '</strong><span>' + esc(t('today.minToday')) + '</span></div>'
      + '<div class="hero-stat"><strong>' + esc(stats.streak) + ' 🔥</strong><span>' + esc(t('today.streak')) + '</span></div>'
      + '</div>'
      + '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + esc(goal) + '" aria-valuenow="' + esc(Math.min(stats.minutesToday, goal)) + '">'
      + '<div class="bar-fill" style="width:' + pct + '%"></div>'
      + '</div>'
      + '</section>';

    /* First-run welcome */
    if (state.tasks.length === 0 && state.exams.length === 0) {
      html += '<section class="card welcome">'
        + '<h2>' + esc(t('today.welcomeTitle')) + '</h2>'
        + '<p class="muted small">' + esc(t('today.welcomeSub')) + '</p>'
        + '<ol>'
        + '<li>' + esc(t('today.welcome1')) + '</li>'
        + '<li>' + esc(t('today.welcome2')) + '</li>'
        + '<li>' + esc(t('today.welcome3')) + '</li>'
        + '</ol>'
        + '<div class="welcome-actions">'
        + '<button type="button" class="btn btn-primary" data-action="sample">' + ICON.sparkle + '<span>' + esc(t('today.sample')) + '</span></button>'
        + '<button type="button" class="btn" data-action="add-task">' + ICON.plus + '<span>' + esc(t('tasks.add')) + '</span></button>'
        + '<button type="button" class="btn btn-ghost" data-action="open-how">' + ICON.book + '<span>' + esc(t('today.how')) + '</span></button>'
        + '</div>'
        + '</section>';
    }

    /* Exam countdown strip */
    var exams = upcomingExams(now).slice(0, 4);
    if (exams.length > 0) {
      html += '<section aria-label="' + esc(t('today.examsTitle')) + '">'
        + '<h2 class="section-title">' + esc(t('today.examsTitle')) + '<span class="count">' + esc(exams.length) + '</span></h2>'
        + '<div class="exam-strip">'
        + exams.map(function (exam) {
          var d = Core.daysUntil(exam.date, now);
          var cls = d <= 1 ? 'is-now' : (d <= 4 ? 'is-soon' : '');
          return '<div class="exam-mini ' + cls + '">'
            + '<span class="chip chip-subject">' + esc(exam.subject || 'Other') + '</span>'
            + '<p class="exam-name">' + esc(exam.name) + '</p>'
            + '<p class="exam-count">' + esc(Core.formatCountdown(exam.date, now, lang)) + '</p>'
            + '<p class="exam-date">' + esc(shortDate(exam.date)) + '</p>'
            + '</div>';
        }).join('')
        + '</div></section>';
    }

    /* Today's plan */
    html += '<section class="card">'
      + '<div class="card-head">'
      + '<h2>' + esc(t('today.planTitle')) + '</h2>'
      + (openCount > 0 ? '<span class="muted small">' + esc(t('today.planFor', { n: Math.min(remainingBudget, goal), g: goal })) + '</span>' : '')
      + '</div>';

    if (openCount === 0) {
      if (state.tasks.length === 0) {
        html += '<div class="empty">'
          + '<div class="empty-icon">' + ICON.clipboard + '</div>'
          + '<h3>' + esc(t('tasks.empty')) + '</h3>'
          + '<p>' + esc(t('tasks.emptySub')) + '</p>'
          + '</div>';
      } else {
        html += '<div class="empty">'
          + '<div class="empty-icon">' + ICON.trophy + '</div>'
          + '<h3>' + esc(t('today.goalReached')) + '</h3>'
          + '<p>' + esc(t('today.goalReachedSub')) + '</p>'
          + '</div>';
      }
    } else if (remainingBudget <= 0) {
      html += '<div class="empty">'
        + '<div class="empty-icon">' + ICON.trophy + '</div>'
        + '<h3>' + esc(t('today.goalReached')) + '</h3>'
        + '<p>' + esc(t('today.goalReachedSub')) + '</p>'
        + '</div>';
    } else {
      var plan = Core.generateDailyPlan(state.tasks, state.exams, { now: now, availableMinutes: remainingBudget });
      if (plan.items.length === 0) {
        html += '<p class="muted small">' + esc(t('today.emptyPlan')) + '</p>';
      } else {
        html += '<ul class="item-list">';
        plan.items.forEach(function (entry) {
          var task = entry.task;
          html += '<li class="plan-item">'
            + '<button type="button" class="check" data-action="toggle-task" data-id="' + esc(task.id) + '" aria-label="' + esc(t('aria.markDone')) + '">' + ICON.check + '</button>'
            + '<div class="plan-main">'
            + '<p class="item-title">' + esc(task.title) + '</p>'
            + chipsHtml(task, now, true)
            + '</div>'
            + '</li>';
        });
        html += '</ul>';
      }
    }
    html += '</section>';

    if (state.tasks.length > 0) {
      html += '<div class="welcome-actions">'
        + '<button type="button" class="btn btn-ghost btn-small" data-action="open-how">' + ICON.book + '<span>' + esc(t('today.how')) + '</span></button>'
        + '<button type="button" class="btn btn-ghost btn-small" data-nav="tasks">' + ICON.list + '<span>' + esc(t('today.seeAll')) + '</span></button>'
        + '</div>';
    }

    $('#view-today').innerHTML = html;
  }

  /* ------------------------------------------------------------------ *
   * Rendering: Tasks
   * ------------------------------------------------------------------ */

  function renderTasks() {
    var now = new Date();
    var open = Core.sortByDueDate(state.tasks.filter(function (x) { return !x.done; }), now);
    var done = Core.sortByDueDate(state.tasks.filter(function (x) { return x.done; }), now);

    var html = '<button type="button" class="btn btn-primary btn-block" data-action="add-task">' + ICON.plus + '<span>' + esc(t('tasks.add')) + '</span></button>';

    html += '<h2 class="section-title">' + esc(t('tasks.todo')) + '<span class="count">' + esc(open.length) + '</span></h2>';

    if (open.length === 0) {
      html += '<div class="card"><div class="empty">'
        + '<div class="empty-icon">' + ICON.clipboard + '</div>'
        + '<h3>' + esc(t('tasks.empty')) + '</h3>'
        + '<p>' + esc(t('tasks.emptySub')) + '</p>'
        + '</div></div>';
    } else {
      html += '<ul class="item-list">' + open.map(function (task) {
        return '<li class="task-card">'
          + '<button type="button" class="check" data-action="toggle-task" data-id="' + esc(task.id) + '" aria-label="' + esc(t('aria.markDone')) + '">' + ICON.check + '</button>'
          + '<div class="task-main">'
          + '<p class="item-title">' + esc(task.title) + '</p>'
          + chipsHtml(task, now, true)
          + '</div>'
          + '<div class="task-actions">'
          + '<button type="button" class="icon-btn" data-action="edit-task" data-id="' + esc(task.id) + '" aria-label="' + esc(t('aria.edit')) + '">' + ICON.edit + '</button>'
          + '<button type="button" class="icon-btn is-danger" data-action="delete-task" data-id="' + esc(task.id) + '" aria-label="' + esc(t('aria.deleteTask')) + '">' + ICON.trash + '</button>'
          + '</div>'
          + '</li>';
      }).join('') + '</ul>';
    }

    html += '<h2 class="section-title">' + esc(t('tasks.done')) + '<span class="count">' + esc(done.length) + '</span></h2>';

    if (done.length === 0) {
      html += '<div class="card"><p class="muted small">' + esc(t('tasks.emptyDone')) + '</p></div>';
    } else {
      html += '<ul class="item-list">' + done.map(function (task) {
        var doneDay = task.doneAt ? new Date(task.doneAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '';
        return '<li class="task-card is-done">'
          + '<button type="button" class="check" data-action="toggle-task" data-id="' + esc(task.id) + '" aria-label="' + esc(t('aria.markUndone')) + '">' + ICON.check + '</button>'
          + '<div class="task-main">'
          + '<p class="item-title">' + esc(task.title) + '</p>'
          + '<div class="chips">'
          + '<span class="chip chip-subject">' + esc(task.subject || 'Other') + '</span>'
          + '<span class="chip">' + esc(Core.taskMinutes(task)) + ' ' + esc(t('today.min')) + '</span>'
          + (doneDay ? '<span class="chip chip-ok">✓ ' + esc(doneDay) + '</span>' : '')
          + '</div>'
          + '</div>'
          + '<div class="task-actions">'
          + '<button type="button" class="icon-btn is-danger" data-action="delete-task" data-id="' + esc(task.id) + '" aria-label="' + esc(t('aria.deleteTask')) + '">' + ICON.trash + '</button>'
          + '</div>'
          + '</li>';
      }).join('') + '</ul>'
        + '<button type="button" class="btn btn-ghost btn-small" data-action="clear-done">' + ICON.trash + '<span>' + esc(t('tasks.clearDone')) + '</span></button>';
    }

    $('#view-tasks').innerHTML = html;
  }

  /* ------------------------------------------------------------------ *
   * Rendering: Exams
   * ------------------------------------------------------------------ */

  function renderExams() {
    var now = new Date();
    var lang = state.settings.lang;
    var upcoming = upcomingExams(now);
    var past = state.exams.filter(function (e) { return Core.daysUntil(e.date, now) < 0; })
      .sort(function (a, b) { return b.date.localeCompare(a.date); });

    function examCard(exam, isPast) {
      var d = Core.daysUntil(exam.date, now);
      var cls = isPast ? 'is-past' : (d <= 1 ? 'is-now' : (d <= 4 ? 'is-soon' : ''));
      return '<li class="task-card exam-card ' + cls + '">'
        + '<div class="exam-days"><strong>' + (isPast ? '✓' : esc(d)) + '</strong><span>' + esc(isPast ? t('exams.passed') : t('exams.daysLeft')) + '</span></div>'
        + '<div class="exam-main">'
        + '<p class="item-title">' + esc(exam.name) + '</p>'
        + '<div class="chips">'
        + '<span class="chip chip-subject">' + esc(exam.subject || 'Other') + '</span>'
        + '<span class="chip">' + esc(shortDate(exam.date)) + '</span>'
        + (isPast ? '' : '<span class="chip ' + (d <= 1 ? 'chip-late' : (d <= 4 ? 'chip-soon' : 'chip-ok')) + '">' + esc(Core.formatCountdown(exam.date, now, lang)) + '</span>')
        + '</div>'
        + '</div>'
        + '<div class="task-actions">'
        + '<button type="button" class="icon-btn is-danger" data-action="delete-exam" data-id="' + esc(exam.id) + '" aria-label="' + esc(t('aria.deleteExam')) + '">' + ICON.trash + '</button>'
        + '</div>'
        + '</li>';
    }

    var html = '<button type="button" class="btn btn-primary btn-block" data-action="add-exam">' + ICON.plus + '<span>' + esc(t('exams.add')) + '</span></button>';

    html += '<h2 class="section-title">' + esc(t('exams.upcoming')) + '<span class="count">' + esc(upcoming.length) + '</span></h2>';
    if (upcoming.length === 0) {
      html += '<div class="card"><div class="empty">'
        + '<div class="empty-icon">' + ICON.cap + '</div>'
        + '<h3>' + esc(t('exams.empty')) + '</h3>'
        + '<p>' + esc(t('exams.emptySub')) + '</p>'
        + '</div></div>';
    } else {
      html += '<ul class="item-list">' + upcoming.map(function (e) { return examCard(e, false); }).join('') + '</ul>';
    }

    if (past.length > 0) {
      html += '<h2 class="section-title">' + esc(t('exams.past')) + '<span class="count">' + esc(past.length) + '</span></h2>'
        + '<ul class="item-list">' + past.map(function (e) { return examCard(e, true); }).join('') + '</ul>';
    }

    $('#view-exams').innerHTML = html;
  }

  /* ------------------------------------------------------------------ *
   * Rendering: Progress
   * ------------------------------------------------------------------ */

  function renderStats() {
    var now = new Date();
    var stats = Core.computeStats(state.tasks, now);
    var maxMin = 1;
    stats.last7.forEach(function (d) { if (d.minutes > maxMin) maxMin = d.minutes; });
    var subjectMax = stats.bySubject.length ? stats.bySubject[0].minutes : 1;

    var html = '<h2 class="section-title">' + esc(t('stats.title')) + '</h2>';

    html += '<div class="stat-grid">'
      + '<div class="stat-card is-green"><div class="stat-icon">' + ICON.check + '</div><div class="stat-value">' + esc(stats.doneThisWeek) + '</div><div class="stat-label">' + esc(t('stats.weekDone')) + '</div></div>'
      + '<div class="stat-card"><div class="stat-icon">' + ICON.clock + '</div><div class="stat-value">' + minutesHtml(stats.minutesThisWeek) + '</div><div class="stat-label">' + esc(t('stats.weekMinutes')) + '</div></div>'
      + '<div class="stat-card is-amber"><div class="stat-icon">' + ICON.flame + '</div><div class="stat-value">' + esc(stats.streak) + '<small>' + esc(t('stats.days')) + '</small></div><div class="stat-label">' + esc(t('stats.streak')) + '</div></div>'
      + '<div class="stat-card is-red"><div class="stat-icon">' + ICON.trophy + '</div><div class="stat-value">' + esc(stats.totalDone) + '</div><div class="stat-label">' + esc(t('stats.totalDone')) + '</div></div>'
      + '</div>';

    /* Last 7 days chart */
    html += '<section class="card">'
      + '<div class="card-head"><h2>' + esc(t('stats.last7')) + '</h2><span class="muted small">' + esc(plainMinutes(stats.minutesThisWeek)) + ' ' + esc(t('stats.weekLabel')) + '</span></div>';
    if (stats.totalDone === 0) {
      html += '<p class="muted small">' + esc(t('stats.noData')) + '</p>';
    } else {
      html += '<div class="chart">' + stats.last7.map(function (day, idx) {
        var height = day.minutes > 0 ? Math.max(10, Math.round(day.minutes / maxMin * 100)) : 0;
        var isToday = idx === stats.last7.length - 1;
        return '<div class="chart-col' + (isToday ? ' is-today' : '') + '" title="' + esc(shortDate(day.date) + ' — ' + day.minutes + ' ' + t('today.min')) + '">'
          + '<span class="chart-val">' + (day.minutes ? esc(day.minutes) : '') + '</span>'
          + '<div class="chart-track"><div class="chart-bar" style="height:' + height + '%"></div></div>'
          + '<span class="chart-label">' + esc(weekdayShort(day.date)) + '</span>'
          + '</div>';
      }).join('') + '</div>';
    }
    html += '</section>';

    /* By subject */
    html += '<section class="card"><div class="card-head"><h2>' + esc(t('stats.bySubject')) + '</h2></div>';
    if (stats.bySubject.length === 0) {
      html += '<p class="muted small">' + esc(t('stats.noData')) + '</p>';
    } else {
      html += '<div class="subject-rows">' + stats.bySubject.slice(0, 6).map(function (row) {
        var pct = Math.max(6, Math.round(row.minutes / subjectMax * 100));
        return '<div class="subject-row">'
          + '<div class="subject-row-head"><strong>' + esc(row.subject) + '</strong><span>' + esc(row.minutes) + ' ' + esc(t('stats.min')) + '</span></div>'
          + '<div class="bar"><div class="bar-fill" style="width:' + pct + '%"></div></div>'
          + '</div>';
      }).join('') + '</div>';
    }
    html += '</section>';

    $('#view-stats').innerHTML = html;
  }

  /* ------------------------------------------------------------------ *
   * Rendering: More (settings, data, install, how it works)
   * ------------------------------------------------------------------ */

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      || window.navigator.standalone === true;
  }

  function renderMore() {
    var s = state.settings;
    var online = navigator.onLine !== false;

    var installHtml;
    if (isStandalone()) {
      installHtml = '<p class="status-line"><span class="dot"></span>' + esc(t('more.installed')) + '</p>';
    } else if (deferredPrompt) {
      installHtml = '<button type="button" class="btn btn-primary btn-block" data-action="install">' + ICON.download + '<span>' + esc(t('more.install')) + '</span></button>';
    } else {
      installHtml = '<p class="muted small">' + esc(t('more.installHint')) + '</p>';
    }

    var steps = [1, 2, 3, 4, 5].map(function (i) {
      return '<li><span class="how-num">' + i + '</span><div><h3>' + esc(t('how.s' + i + 't')) + '</h3><p>' + esc(t('how.s' + i + 'b')) + '</p></div></li>';
    }).join('');

    var html = '';

    html += '<section class="card">'
      + '<div class="card-head"><h2>' + esc(t('more.settings')) + '</h2></div>'
      + '<div class="setting-row">'
      + '<div><span class="setting-label">' + esc(t('more.goal')) + '</span><span class="setting-hint">' + esc(t('more.goalHint')) + '</span></div>'
      + '<input id="goal-input" type="number" min="15" max="720" step="5" value="' + esc(s.dailyGoal) + '" inputmode="numeric" aria-label="' + esc(t('more.goal')) + '">'
      + '</div>'
      + '<div class="setting-row">'
      + '<label for="lang-select">' + esc(t('more.lang')) + '</label>'
      + '<select id="lang-select">'
      + '<option value="en"' + (s.lang === 'en' ? ' selected' : '') + '>' + esc(t('more.langEn')) + '</option>'
      + '<option value="hi"' + (s.lang === 'hi' ? ' selected' : '') + '>' + esc(t('more.langHi')) + '</option>'
      + '</select>'
      + '</div>'
      + '<div class="setting-row">'
      + '<label for="theme-select">' + esc(t('more.theme')) + '</label>'
      + '<select id="theme-select">'
      + '<option value="dark"' + (s.theme === 'dark' ? ' selected' : '') + '>' + esc(t('more.themeDark')) + '</option>'
      + '<option value="light"' + (s.theme === 'light' ? ' selected' : '') + '>' + esc(t('more.themeLight')) + '</option>'
      + '</select>'
      + '</div>'
      + '</section>';

    html += '<section class="card">'
      + '<div class="card-head"><h2>' + esc(t('more.data')) + '</h2></div>'
      + '<p class="muted small mb-2">' + esc(t('more.dataHint')) + '</p>'
      + '<div class="action-list">'
      + '<button type="button" class="btn" data-action="export">' + ICON.download + '<span>' + esc(t('more.export')) + '</span></button>'
      + '<button type="button" class="btn" data-action="import">' + ICON.upload + '<span>' + esc(t('more.import')) + '</span></button>'
      + '<button type="button" class="btn" data-action="sample">' + ICON.sparkle + '<span>' + esc(t('more.sample')) + '</span></button>'
      + '<button type="button" class="btn btn-danger" data-action="clear">' + ICON.trash + '<span>' + esc(t('more.clear')) + '</span></button>'
      + '</div>'
      + '</section>';

    html += '<section class="card">'
      + '<div class="card-head"><h2>' + esc(t('more.install')) + '</h2></div>'
      + '<div class="mb-2">' + installHtml + '</div>'
      + '<p class="status-line' + (online ? '' : ' is-offline') + '"><span class="dot"></span>' + esc(online ? t('more.online') : t('header.offline')) + '</p>'
      + '<p class="status-line mt-1"><span class="dot"></span>' + esc(swReady ? t('more.offlineReady') : t('more.offlineNotReady')) + '</p>'
      + '</section>';

    html += '<section class="card">'
      + '<div class="card-head"><h2>' + esc(t('more.how')) + '</h2></div>'
      + '<ol class="how-steps">' + steps + '</ol>'
      + '</section>';

    html += '<p class="footnote">PadhaiPlan v1.0 · Made for Cosmo Hacks 2026<br>MIT License · No server, no login, no tracking</p>';

    $('#view-more').innerHTML = html;
  }

  /* ------------------------------------------------------------------ *
   * Rendering: header + applying settings
   * ------------------------------------------------------------------ */

  function applySettings() {
    var root = document.documentElement;
    root.dataset.theme = state.settings.theme === 'light' ? 'light' : 'dark';
    root.lang = state.settings.lang === 'hi' ? 'hi' : 'en';
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.settings.theme === 'light' ? '#f2f5fc' : '#0a0f1f');
  }

  function applyStaticText() {
    $$('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    $$('[data-i18n-ph]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    });
  }

  function renderHeader() {
    var badge = $('#offline-badge');
    if (badge) badge.hidden = navigator.onLine !== false;
    var installBtn = $('#install-btn');
    if (installBtn) installBtn.hidden = !deferredPrompt || isStandalone();
  }

  function renderAll() {
    applyStaticText();
    applySettings();
    renderHeader();
    renderToday();
    renderTasks();
    renderExams();
    renderStats();
    renderMore();
  }

  function showView(name) {
    currentView = name;
    $$('.view').forEach(function (section) {
      section.hidden = section.dataset.view !== name;
    });
    $$('.nav-btn').forEach(function (btn) {
      var active = btn.dataset.nav === name;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------------ *
   * Toast
   * ------------------------------------------------------------------ */

  function toast(message) {
    var wrap = $('#toast-wrap');
    if (!wrap) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(function () { el.classList.add('is-out'); }, 2300);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
  }

  /* ------------------------------------------------------------------ *
   * Task / exam actions
   * ------------------------------------------------------------------ */

  function toggleTask(id) {
    var task = Core.byId(state.tasks, id);
    if (!task) return;
    task.done = !task.done;
    task.doneAt = task.done ? new Date().toISOString() : null;
    if (saveState()) {
      renderAll();
      toast(task.done ? t('toast.taskDone') : t('toast.taskUndone'));
    }
  }

  function openTaskDialog(id) {
    var dialog = $('#task-dialog');
    var task = id ? Core.byId(state.tasks, id) : null;
    $('#task-dialog-title').textContent = task ? t('modal.editTask') : t('modal.addTask');
    $('#task-id').value = task ? task.id : '';
    $('#task-title').value = task ? task.title : '';
    $('#task-subject').value = task ? task.subject : '';
    $('#task-minutes').value = task ? task.estMinutes : 30;
    $('#task-due').value = task ? task.dueDate : '';
    $('#task-priority').value = task ? task.priority : 'medium';
    hideError('#task-error');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    setTimeout(function () { $('#task-title').focus(); }, 30);
  }

  function openExamDialog() {
    var dialog = $('#exam-dialog');
    $('#exam-name').value = '';
    $('#exam-subject').value = '';
    $('#exam-date').value = '';
    hideError('#exam-error');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    setTimeout(function () { $('#exam-name').focus(); }, 30);
  }

  function showError(sel, message) {
    var el = $(sel);
    el.textContent = message;
    el.hidden = false;
  }

  function hideError(sel) {
    var el = $(sel);
    el.textContent = '';
    el.hidden = true;
  }

  function closeDialog(id) {
    var dialog = $('#' + id);
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  function submitTaskForm(event) {
    event.preventDefault();
    var title = $('#task-title').value.trim();
    if (!title) {
      showError('#task-error', t('form.titleError'));
      $('#task-title').focus();
      return;
    }
    var id = $('#task-id').value;
    var patch = {
      title: title,
      subject: $('#task-subject').value.trim() || 'Other',
      dueDate: $('#task-due').value || '',
      estMinutes: $('#task-minutes').value,
      priority: $('#task-priority').value
    };
    if (id) {
      var existing = Core.byId(state.tasks, id);
      if (existing) {
        patch.id = existing.id;
        patch.done = existing.done;
        patch.doneAt = existing.doneAt;
        patch.createdAt = existing.createdAt;
        var updated = Core.normalizeTask(patch);
        if (updated) state.tasks[state.tasks.indexOf(existing)] = updated;
      }
    } else {
      patch.id = Core.uid('t');
      patch.createdAt = new Date().toISOString();
      var created = Core.normalizeTask(patch);
      if (created) state.tasks.push(created);
    }
    if (saveState()) {
      closeDialog('task-dialog');
      renderAll();
      toast(t('toast.taskSaved'));
    }
  }

  function submitExamForm(event) {
    event.preventDefault();
    var name = $('#exam-name').value.trim();
    var date = $('#exam-date').value;
    if (!name) {
      showError('#exam-error', t('form.examNameError'));
      $('#exam-name').focus();
      return;
    }
    if (!date || !Core.isISODate(date)) {
      showError('#exam-error', t('form.dateError'));
      $('#exam-date').focus();
      return;
    }
    var exam = Core.normalizeExam({
      id: Core.uid('e'),
      name: name,
      subject: $('#exam-subject').value.trim() || 'Other',
      date: date,
      createdAt: new Date().toISOString()
    });
    if (exam) state.exams.push(exam);
    if (saveState()) {
      closeDialog('exam-dialog');
      renderAll();
      toast(t('toast.examSaved'));
    }
  }

  function deleteTask(id) {
    if (!window.confirm(t('tasks.deleteConfirm'))) return;
    state.tasks = state.tasks.filter(function (task) { return task.id !== id; });
    if (saveState()) {
      renderAll();
      toast(t('toast.taskDeleted'));
    }
  }

  function deleteExam(id) {
    if (!window.confirm(t('exams.deleteConfirm'))) return;
    state.exams = state.exams.filter(function (exam) { return exam.id !== id; });
    if (saveState()) {
      renderAll();
      toast(t('toast.examDeleted'));
    }
  }

  function clearDone() {
    state.tasks = state.tasks.filter(function (task) { return !task.done; });
    if (saveState()) {
      renderAll();
      toast(t('toast.doneCleared'));
    }
  }

  /* ------------------------------------------------------------------ *
   * Data actions (export / import / sample / clear)
   * ------------------------------------------------------------------ */

  function exportData() {
    var text = Core.serializeState(state);
    var blob = new Blob([text], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'padhaiplan-backup-' + Core.toISODate(new Date()) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    toast(t('toast.exported'));
  }

  function importFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var result = Core.parseImport(String(reader.result || ''));
      if (!result.ok) {
        toast(t('toast.importFailed', { msg: result.error }));
        return;
      }
      state = result.state;
      if (saveState()) {
        renderAll();
        showView(currentView);
        toast(t('toast.imported'));
      }
    };
    reader.onerror = function () {
      toast(t('toast.importFailed', { msg: 'Could not read file.' }));
    };
    reader.readAsText(file);
  }

  function loadSample() {
    var hasData = state.tasks.length > 0 || state.exams.length > 0;
    if (hasData && !window.confirm(t('more.sampleConfirm'))) return;
    var sample = Core.createSampleData(new Date());
    state.tasks = sample.tasks;
    state.exams = sample.exams;
    if (saveState()) {
      renderAll();
      showView('today');
      toast(t('toast.sampleLoaded'));
    }
  }

  function clearAll() {
    if (!window.confirm(t('more.clearConfirm'))) return;
    state.tasks = [];
    state.exams = [];
    if (saveState()) {
      renderAll();
      toast(t('toast.cleared'));
    }
  }

  /* ------------------------------------------------------------------ *
   * PWA install + offline status
   * ------------------------------------------------------------------ */

  function doInstall() {
    if (!deferredPrompt) return;
    var promptEvent = deferredPrompt;
    deferredPrompt = null;
    renderHeader();
    renderMore();
    promptEvent.prompt();
    if (promptEvent.userChoice && typeof promptEvent.userChoice.then === 'function') {
      promptEvent.userChoice.then(function (choice) {
        if (choice && choice.outcome === 'accepted') toast(t('toast.installed'));
      });
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('./sw.js').then(function () {
      return navigator.serviceWorker.ready;
    }).then(function () {
      swReady = true;
      if (currentView === 'more') renderMore();
    }).catch(function (err) {
      /* file:// or a blocked context: the app still works, just without offline cache */
      if (window.console) console.warn('PadhaiPlan: service worker not registered.', err);
    });
  }

  /* ------------------------------------------------------------------ *
   * Event wiring
   * ------------------------------------------------------------------ */

  function handleAction(action, el) {
    var id = el.getAttribute('data-id');
    switch (action) {
      case 'toggle-task': toggleTask(id); break;
      case 'add-task': openTaskDialog(null); break;
      case 'edit-task': openTaskDialog(id); break;
      case 'delete-task': deleteTask(id); break;
      case 'clear-done': clearDone(); break;
      case 'add-exam': openExamDialog(); break;
      case 'delete-exam': deleteExam(id); break;
      case 'export': exportData(); break;
      case 'import': { var input = $('#import-file'); if (input) { input.value = ''; input.click(); } break; }
      case 'sample': loadSample(); break;
      case 'clear': clearAll(); break;
      case 'install': doInstall(); break;
      case 'open-how': {
        var dlg = $('#how-dialog');
        if (typeof dlg.showModal === 'function') dlg.showModal();
        else dlg.setAttribute('open', '');
        break;
      }
      default: break;
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (event) {
      var closeBtn = event.target.closest('[data-close]');
      if (closeBtn) {
        closeDialog(closeBtn.getAttribute('data-close'));
        return;
      }
      var actionEl = event.target.closest('[data-action]');
      if (actionEl) {
        handleAction(actionEl.getAttribute('data-action'), actionEl);
        return;
      }
      var navEl = event.target.closest('[data-nav]');
      if (navEl) {
        showView(navEl.getAttribute('data-nav'));
      }
    });

    /* Close a dialog when the backdrop is clicked */
    ['task-dialog', 'exam-dialog', 'how-dialog'].forEach(function (id) {
      var dialog = $('#' + id);
      if (!dialog) return;
      dialog.addEventListener('click', function (event) {
        if (event.target === dialog) closeDialog(id);
      });
    });

    $('#task-form').addEventListener('submit', submitTaskForm);
    $('#exam-form').addEventListener('submit', submitExamForm);

    document.addEventListener('change', function (event) {
      var target = event.target;
      if (!target) return;
      if (target.id === 'goal-input') {
        var goal = Number(target.value);
        if (!isFinite(goal)) goal = state.settings.dailyGoal;
        goal = Math.min(720, Math.max(15, Math.round(goal)));
        state.settings.dailyGoal = goal;
        if (saveState()) {
          renderAll();
          toast(t('toast.goalSaved'));
        }
      } else if (target.id === 'lang-select') {
        state.settings.lang = target.value === 'hi' ? 'hi' : 'en';
        if (saveState()) { renderAll(); showView(currentView); }
      } else if (target.id === 'theme-select') {
        state.settings.theme = target.value === 'light' ? 'light' : 'dark';
        if (saveState()) renderAll();
      } else if (target.id === 'import-file') {
        importFile(target.files && target.files[0]);
      }
    });

    window.addEventListener('online', function () {
      renderHeader();
      toast(t('toast.online'));
      if (currentView === 'more') renderMore();
    });
    window.addEventListener('offline', function () {
      renderHeader();
      toast(t('toast.offline'));
      if (currentView === 'more') renderMore();
    });

    window.addEventListener('beforeinstallprompt', function (event) {
      event.preventDefault();
      deferredPrompt = event;
      renderHeader();
      renderMore();
    });
    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      renderHeader();
      renderMore();
      toast(t('toast.installed'));
    });
  }

  /* ------------------------------------------------------------------ *
   * Start
   * ------------------------------------------------------------------ */

  function init() {
    renderAll();
    showView('today');
    bindEvents();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
