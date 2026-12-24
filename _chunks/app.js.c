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
