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
