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
