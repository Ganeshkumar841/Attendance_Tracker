(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Pages = AttendX.Pages || {};

  let isSubmittingEntry = false;
  let expirationTimer = null;
  let wasExpiredState = false;

  function renderAttendancePage() {
    const mount = document.getElementById('page-attendance-mount');
    if (!mount) return;

    mount.innerHTML = `
      <section id="screen-attendance" class="screen hidden flex-1 flex-col">
        <div class="max-w-4xl mx-auto w-full flex flex-col gap-gutter-lg py-gutter-xs">
          <!-- Event Session Header -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-lg border-b border-light-outline-variant">
            <div class="flex items-center gap-gutter-md min-w-0">
              <button
                type="button"
                id="hdr-back-btn"
                onclick="leaveAttendanceScreen()"
                class="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer shrink-0"
              >
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                <span id="hdr-back-label">Menu</span>
              </button>
              <div class="min-w-0">
                <h1 id="hdr-event-name" class="font-headline text-headline-md text-light-on-surface break-words">Event</h1>
                <p id="hdr-event-schedule" class="font-body text-body-sm text-light-on-surface-variant tabular-nums break-words leading-snug"></p>
              </div>
            </div>

            <div class="flex items-center gap-gutter-sm shrink-0">
              <span id="hdr-session-badge" role="status" class="hidden inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-md"></span>
              <span role="status" class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary">
                <span id="hdr-event-id" class="font-mono text-mono-sm"></span>
              </span>
            </div>
          </div>

          <div
            id="session-expired-banner"
            class="hidden py-gutter-sm px-gutter-md rounded-lg border border-warning/30 bg-warning-container text-on-warning-container font-body text-body-md leading-relaxed"
          ></div>

          <!-- 3 Equal-Height Metric Cards (Pre-Reg, Manual, Attended) -->
          <div aria-label="Attendance summary" class="grid grid-cols-3 gap-gutter-sm sm:gap-gutter-md items-stretch">
            <article class="h-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md sm:p-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-xs">
              <p id="stat-prereg" class="font-headline text-display-md-mobile sm:text-display-md text-light-primary tabular-nums">0</p>
              <p class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Pre-Reg</p>
            </article>

            <article class="h-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md sm:p-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-xs">
              <p id="stat-attended" class="font-headline text-display-md-mobile sm:text-display-md text-success tabular-nums">0</p>
              <p class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Manual</p>
            </article>

            <article class="h-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md sm:p-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-xs">
              <p id="stat-total" class="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface tabular-nums">0</p>
              <p class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Attended</p>
            </article>
          </div>

          <!-- Segmented Pill Tabs -->
          <div id="attendance-tabs-bar" role="tablist" aria-label="Attendance workspace views" class="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant">
            <button
              type="button"
              role="tab"
              id="tab-entry"
              aria-selected="true"
              onclick="switchTab('entry')"
              class="nav-tab px-gutter-sm sm:px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-primary-container text-light-on-primary font-label text-label-md sm:text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              Mark
            </button>
            <button
              type="button"
              role="tab"
              id="tab-list"
              aria-selected="false"
              onclick="switchTab('list')"
              class="nav-tab px-gutter-sm sm:px-gutter-lg py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high font-label text-label-md sm:text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              View List
            </button>
            <button
              type="button"
              role="tab"
              id="tab-export"
              aria-selected="false"
              onclick="switchTab('export')"
              class="nav-tab px-gutter-sm sm:px-gutter-lg py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high font-label text-label-md sm:text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              Export
            </button>
          </div>

          <!-- Active Tab Panel: Take Attendance -->
          <div id="panel-entry" class="flex flex-col gap-gutter-lg">
            <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
              <!-- Select Year -->
              <div class="flex flex-col gap-gutter-sm">
                <span class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Select Year</span>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm items-stretch">
                  <button
                    type="button"
                    onclick="selectYear(1)"
                    class="year-btn h-full flex flex-col items-center justify-center gap-gutter-xs p-gutter-sm sm:p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span class="font-title text-title-md">1st</span>
                    <span id="y1-prefix" class="prefix font-mono text-mono-sm text-light-on-surface-variant"></span>
                  </button>
                  <button
                    type="button"
                    onclick="selectYear(2)"
                    class="year-btn h-full flex flex-col items-center justify-center gap-gutter-xs p-gutter-sm sm:p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span class="font-title text-title-md">2nd</span>
                    <span id="y2-prefix" class="prefix font-mono text-mono-sm text-light-on-surface-variant"></span>
                  </button>
                  <button
                    type="button"
                    onclick="selectYear(3)"
                    class="year-btn h-full flex flex-col items-center justify-center gap-gutter-xs p-gutter-sm sm:p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span class="font-title text-title-md">3rd</span>
                    <span id="y3-prefix" class="prefix font-mono text-mono-sm text-light-on-surface-variant"></span>
                  </button>
                  <button
                    type="button"
                    onclick="selectYear(4)"
                    class="year-btn h-full flex flex-col items-center justify-center gap-gutter-xs p-gutter-sm sm:p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span class="font-title text-title-md">4th</span>
                    <span id="y4-prefix" class="prefix font-mono text-mono-sm text-light-on-surface-variant"></span>
                  </button>
                </div>
              </div>

              <!-- Roll Number Input -->
              <div class="flex flex-col gap-gutter-xs">
                <label for="roll-input" class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Roll Number</label>
                <div
                  id="roll-wrap"
                  class="flex items-stretch rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20 transition-colors duration-state-change"
                >
                  <span
                    id="roll-prefix"
                    class="px-gutter-md flex items-center justify-center bg-light-surface-container text-light-primary font-mono text-mono-md border-r border-light-outline-variant whitespace-nowrap"
                  >
                    Y??
                  </span>
                  <input
                    type="text"
                    id="roll-input"
                    placeholder="e.g. ACS424"
                    maxlength="16"
                    onkeydown="if(event.key==='Enter') addEntry()"
                    oninput="this.value=this.value.toUpperCase()"
                    class="flex-1 min-w-0 border-0 bg-transparent px-gutter-md py-gutter-sm min-h-12 font-mono text-mono-md text-light-on-surface uppercase placeholder:text-light-outline focus:ring-0 focus:outline-none"
                  >
                </div>
              </div>

              <!-- Primary Action -->
              <button
                type="button"
                id="btn-mark-attendance"
                onclick="addEntry()"
                class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-11 rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
              >
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
                <span>Mark Attendance</span>
              </button>
            </div>

            <!-- Pre-Registration CSV Format Sample -->
            <div id="prereg-card" class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
              <div class="flex flex-wrap items-center justify-between gap-gutter-md">
                <div>
                  <h2 class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Pre-Registration</h2>
                  <p class="font-body text-body-md text-light-on-surface mt-gutter-xs">CSV / Excel Format Sample</p>
                </div>
                <input type="file" id="prereg-file" accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" class="hidden" onchange="loadPreregCSV(this)">
                <button
                  type="button"
                  id="btn-upload-prereg"
                  onclick="document.getElementById('prereg-file').click()"
                  class="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
                >
                  <span class="material-symbols-outlined text-[16px]" aria-hidden="true">upload_file</span>
                  <span>Upload CSV / Excel</span>
                </button>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <pre class="m-0 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md font-mono text-mono-sm text-light-on-surface tabular-nums leading-relaxed overflow-x-auto">Y24ACS424
Y24ACM424
Y24AIT424</pre>
                <pre class="m-0 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md font-mono text-mono-sm text-light-on-surface tabular-nums leading-relaxed overflow-x-auto"><span class="text-light-on-surface-variant">roll_no</span>
Y24ACS424
Y24AEC424</pre>
              </div>
            </div>
          </div>

          <div id="panel-list" class="hidden flex-col gap-gutter-md"></div>
          <div id="panel-export" class="hidden flex-col gap-gutter-md"></div>
        </div>
      </section>
    `;

    AttendX.Pages.ViewList.renderViewListTab();
    AttendX.Pages.ExportPage.renderExportTab();
  }

  function syncAttendanceRoleUI() {
    const { SecurityConfig, EventService } = AttendX.Backend;
    const { formatEventDateTime, formatTime12h, escapeHtml } = AttendX.Utils.Sanitizer;
    const state = AttendX.State;
    const ev = state.currentEvent;

    const isCoord =
      SecurityConfig.isCoordinator() &&
      SecurityConfig.isEventCoordinatorVerified(ev?.id);

    const isExpired = EventService.isEventExpired(ev);

    const tabsBar = document.getElementById('attendance-tabs-bar');
    const tabEntry = document.getElementById('tab-entry');
    const tabList = document.getElementById('tab-list');
    const tabExport = document.getElementById('tab-export');
    const panelEntry = document.getElementById('panel-entry');
    const panelExport = document.getElementById('panel-export');
    const backLabel = document.getElementById('hdr-back-label');
    const scheduleEl = document.getElementById('hdr-event-schedule');
    const sessionBadge = document.getElementById('hdr-session-badge');
    const expiredBanner = document.getElementById('session-expired-banner');
    const markBtn = document.getElementById('btn-mark-attendance');
    const uploadBtn = document.getElementById('btn-upload-prereg');
    const rollInput = document.getElementById('roll-input');

    if (scheduleEl && ev) {
      scheduleEl.textContent = formatEventDateTime(
        ev.date,
        ev.time,
        ev.end_time,
        ev.end_date,
        ev.is_single_day
      );
    }

    if (sessionBadge && ev) {
      if (isExpired) {
        sessionBadge.innerHTML =
          '<span class="w-2 h-2 rounded-full bg-warning" aria-hidden="true"></span><span>Session Closed</span>';
        sessionBadge.className =
          'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-md';
      } else {
        sessionBadge.innerHTML =
          '<span class="w-2 h-2 rounded-full bg-success" aria-hidden="true"></span><span>Live Session</span>';
        sessionBadge.className =
          'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-md';
      }
    }

    if (expiredBanner && ev) {
      if (isExpired) {
        const endFormatted = escapeHtml(formatTime12h(ev.end_time));
        const endDateFormatted = escapeHtml(ev.end_date || ev.date || '');
        expiredBanner.classList.remove('hidden');
        if (isCoord) {
          expiredBanner.innerHTML =
            `<strong>Attendance Session Closed (${endDateFormatted} ${endFormatted}):</strong> Taking new attendance is disabled. Only <strong>Delete Participants</strong> and <strong>Export Attendance Data</strong> are available.`;
        } else {
          expiredBanner.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span><strong>Attendance Session Closed (${endDateFormatted} ${endFormatted})</strong></span>
              <button
                type="button"
                onclick="exportClosedEventZip('${escapeHtml(ev.id)}', this, event)"
                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-md transition-colors cursor-pointer"
              >
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
                <span>Export</span>
              </button>
            </div>`;
        }
      } else {
        expiredBanner.classList.add('hidden');
        expiredBanner.innerHTML = '';
      }
    }

    if (!isCoord) {
      if (tabsBar) {
        tabsBar.classList.add('hidden');
        tabsBar.style.display = 'none';
      }
      if (tabEntry) {
        tabEntry.classList.add('hidden');
        tabEntry.style.display = 'none';
      }
      if (tabExport) {
        tabExport.classList.add('hidden');
        tabExport.style.display = 'none';
      }
      if (panelEntry) {
        panelEntry.classList.add('hidden');
        panelEntry.style.display = 'none';
      }
      if (panelExport) {
        panelExport.classList.add('hidden');
        panelExport.style.display = 'none';
      }
      if (backLabel) {
        backLabel.textContent = 'Events';
      }
    } else {
      if (tabsBar) {
        tabsBar.classList.remove('hidden');
        tabsBar.style.display = 'grid';
        tabsBar.classList.toggle('grid-cols-2', isExpired);
        tabsBar.classList.toggle('grid-cols-3', !isExpired);
      }
      if (isExpired) {
        if (tabEntry) {
          tabEntry.classList.add('hidden');
          tabEntry.style.display = 'none';
        }
        if (panelEntry) {
          panelEntry.classList.add('hidden');
          panelEntry.style.display = 'none';
        }
        if (markBtn) markBtn.disabled = true;
        if (uploadBtn) uploadBtn.disabled = true;
        if (rollInput) rollInput.disabled = true;
        if (tabList) {
          tabList.textContent = 'Delete Participants';
        }
        if (tabExport) {
          tabExport.classList.remove('hidden');
          tabExport.style.display = '';
          tabExport.textContent = 'Export Attendance Data';
        }
      } else {
        if (tabEntry) {
          tabEntry.classList.remove('hidden');
          tabEntry.style.display = '';
        }
        if (markBtn && !isSubmittingEntry) markBtn.disabled = false;
        if (uploadBtn) uploadBtn.disabled = false;
        if (rollInput) rollInput.disabled = false;
        if (tabList) {
          tabList.textContent = 'View List';
        }
        if (tabExport) {
          tabExport.classList.remove('hidden');
          tabExport.style.display = '';
          tabExport.textContent = 'Export';
        }
      }
      if (backLabel) {
        backLabel.textContent = 'Menu';
      }
    }
  }

  function switchTab(tab, options = {}) {
    const { SecurityConfig, EventService, AuditService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const state = AttendX.State;

    const isCoord =
      SecurityConfig.isCoordinator() &&
      SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id);

    const isExpired = EventService.isEventExpired(state.currentEvent);

    if (!isCoord && tab !== 'list') {
      AuditService.logAction('STUDENT_RESTRICTED_TAB_BLOCKED', { attemptedTab: tab });
      toast('Student login is restricted to viewing the attendance list.', 'info');
      tab = 'list';
    } else if (isCoord && isExpired && tab === 'entry') {
      AuditService.logAction('EXPIRED_EVENT_ENTRY_TAB_BLOCKED', { eventId: state.currentEvent?.id });
      toast('Session has ended. Only Delete Participants and Export Attendance Data are available.', 'info');
      tab = 'list';
    }

    state.activeAttendanceTab = tab;
    syncAttendanceRoleUI();

    const activeTabClass =
      'nav-tab px-gutter-sm sm:px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-primary-container text-light-on-primary font-label text-label-md sm:text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer';
    const inactiveTabClass =
      'nav-tab px-gutter-sm sm:px-gutter-lg py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high font-label text-label-md sm:text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer';

    ['entry', 'list', 'export'].forEach(t => {
      const tabBtn = document.getElementById('tab-' + t);
      const panel = document.getElementById('panel-' + t);

      if ((!isCoord && (t === 'entry' || t === 'export')) || (isExpired && t === 'entry')) {
        if (tabBtn) {
          tabBtn.classList.add('hidden');
          tabBtn.style.display = 'none';
        }
        if (panel) {
          panel.classList.add('hidden');
          panel.style.display = 'none';
        }
        return;
      }

      if (tabBtn) {
        tabBtn.className = t === tab ? activeTabClass : inactiveTabClass;
        tabBtn.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      }
      if (panel) {
        if (t === tab) {
          panel.classList.remove('hidden');
          panel.style.display = 'flex';
        } else {
          panel.classList.add('hidden');
          panel.style.display = 'none';
        }
      }
    });

    if (tab === 'list') {
      AttendX.Pages.ViewList.renderList();
    } else if (tab === 'export' && isCoord) {
      AttendX.Pages.ExportPage.renderBranchSummary();
    }

    if (!options.skipHistory && AttendX.App?.syncRouteForAttendanceTab) {
      AttendX.App.syncRouteForAttendanceTab(tab, options.subRoute);
    }
  }

  function stopExpirationMonitor() {
    if (expirationTimer) {
      clearInterval(expirationTimer);
      expirationTimer = null;
    }
  }

  function handleSessionExpiredTransition() {
    const state = AttendX.State;
    if (!state.currentEvent) return;
    if (AttendX.Pages?.ViewList?.clearRecentlyRemoved) {
      AttendX.Pages.ViewList.clearRecentlyRemoved(state.currentEvent.id);
    }
    syncAttendanceRoleUI();
    if (state.activeAttendanceTab === 'entry' || !state.activeAttendanceTab) {
      switchTab('list');
    } else {
      AttendX.Pages.ViewList.renderList();
    }
    AttendX.Components.Toast.toast(
      'Event end time reached. Attendance session is now closed.',
      'info'
    );
  }

  function startExpirationMonitor() {
    stopExpirationMonitor();
    const state = AttendX.State;
    const { EventService, AttendanceService } = AttendX.Backend;
    if (!state.currentEvent) return;

    wasExpiredState = EventService.isEventExpired(state.currentEvent);
    if (wasExpiredState && AttendX.Pages?.ViewList?.clearRecentlyRemoved) {
      AttendX.Pages.ViewList.clearRecentlyRemoved(state.currentEvent.id);
    }

    expirationTimer = setInterval(() => {
      if (!state.currentEvent) {
        stopExpirationMonitor();
        return;
      }
      const nowExpired = EventService.isEventExpired(state.currentEvent);
      if (nowExpired && !wasExpiredState) {
        wasExpiredState = true;
        AttendanceService.emitCrossTabEvent('EXPIRED', state.currentEvent.id, {});
        handleSessionExpiredTransition();
      }
    }, 1000);
  }

  function leaveAttendanceScreen() {
    const { SecurityConfig, AttendanceService } = AttendX.Backend;
    stopExpirationMonitor();
    AttendanceService.unsubscribeRealtime();
    if (AttendX.Pages?.ViewList?.resetSelectionState) {
      AttendX.Pages.ViewList.resetSelectionState();
    }
    if (AttendX.App?.clearPersistedActiveEvent) {
      AttendX.App.clearPersistedActiveEvent();
    }
    if (SecurityConfig.isStudent()) {
      AttendX.App.showScreen('screen-student-events');
    } else {
      AttendX.App.showScreen('screen-menu');
    }
  }

  function selectYear(y) {
    const { SecurityConfig, EventService } = AttendX.Backend;
    if (!SecurityConfig.isCoordinator()) return;
    if (EventService.isEventExpired(AttendX.State.currentEvent)) {
      AttendX.Components.Toast.toast('Session has ended. Taking attendance is disabled.', 'error');
      return;
    }
    AttendX.State.selectedYear = y;
    updateYearUI();
    const input = document.getElementById('roll-input');
    if (input) input.focus();
  }

  function updateYearUI() {
    const selectedYear = AttendX.State.selectedYear;
    const yearPrefixes = AttendX.State.yearPrefixes;

    const baseBtnClass =
      'year-btn h-full flex flex-col items-center justify-center gap-gutter-xs p-gutter-sm sm:p-gutter-md rounded-lg border transition-colors duration-state-change ease-state-change cursor-pointer ';
    const activeClass =
      'bg-light-secondary-container border-light-primary text-light-on-secondary-container';
    const inactiveClass =
      'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary';

    document.querySelectorAll('.year-btn').forEach((btn, i) => {
      const isSelected = i + 1 === selectedYear;
      btn.className = baseBtnClass + (isSelected ? activeClass : inactiveClass);
      const prefixSpan = btn.querySelector('.prefix');
      if (prefixSpan) {
        prefixSpan.className =
          'prefix font-mono text-mono-sm ' +
          (isSelected ? 'text-light-on-secondary-container' : 'text-light-on-surface-variant');
      }
    });

    const prefixEl = document.getElementById('roll-prefix');
    if (prefixEl) {
      prefixEl.textContent = selectedYear ? yearPrefixes[selectedYear] : 'Y??';
    }
  }

    function enterAttendance(initialTabOverride = null, routeOptions = {}) {
    const state = AttendX.State;
    const { SecurityConfig, EventService } = AttendX.Backend;
    if (!state.currentEvent) return;

    document.getElementById('hdr-event-name').textContent = state.currentEvent.name;
    document.getElementById('hdr-event-id').textContent = state.currentEvent.id;

    if (AttendX.App?.persistActiveEventSession) {
      AttendX.App.persistActiveEventSession(state.currentEvent);
    }

    if (AttendX.Pages?.ViewList?.resetSelectionState) {
      AttendX.Pages.ViewList.resetSelectionState();
    }

    state.selectedYear = null;
    updateYearUI();
    syncAttendanceRoleUI();
    startExpirationMonitor();

    const searchInput = document.getElementById('att-search-input');
    if (searchInput) {
      searchInput.value = state.studentSearchQuery || '';
    }

    AttendX.Backend.AttendanceService.subscribeToEventAttendance(state.currentEvent.id, {
      onInsert(record) {
        if (!record) return;
        if (AttendX.Pages?.ViewList?.removeRollFromRecentlyRemoved) {
          AttendX.Pages.ViewList.removeRollFromRecentlyRemoved(state.currentEvent.id, record.rollNo);
        }
        const exists = state.attendance.some(
          a => String(a.id) === String(record.id) || a.rollNo === record.rollNo
        );
        if (!exists) {
          state.attendance.push(record);
        }
        updateAttendanceUI();
      },
      onUpdate(record) {
        if (!record) return;
        const idx = state.attendance.findIndex(
          a => String(a.id) === String(record.id) || a.rollNo === record.rollNo
        );
        if (idx !== -1) {
          state.attendance[idx] = record;
        } else {
          state.attendance.push(record);
        }
        updateAttendanceUI();
      },
      onDelete(deletedId, deletedRollNo) {
        if (AttendX.Pages?.ViewList?.removeIdFromSelection) {
          AttendX.Pages.ViewList.removeIdFromSelection(deletedId);
          if (deletedRollNo) AttendX.Pages.ViewList.removeIdFromSelection(deletedRollNo);
        }
        const beforeLen = state.attendance.length;
        state.attendance = state.attendance.filter(a => {
          if (deletedRollNo && a.rollNo === String(deletedRollNo).toUpperCase()) return false;
          if (deletedId !== undefined && deletedId !== null && String(a.id) === String(deletedId)) return false;
          return true;
        });
        if (state.attendance.length !== beforeLen) {
          updateAttendanceUI();
        }
      },
      onSync(freshList) {
        if (Array.isArray(freshList)) {
          state.attendance = freshList;
          updateAttendanceUI();
        }
      },
      onExpired() {
        wasExpiredState = true;
        handleSessionExpiredTransition();
      }
    });

    AttendX.App.showScreen('screen-attendance', { skipHistory: true });

    const isCoord =
      SecurityConfig.isCoordinator() &&
      SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id);

    const isExpired = EventService.isEventExpired(state.currentEvent);
    const defaultTab = isCoord && !isExpired ? 'entry' : 'list';
    const targetTab = initialTabOverride || defaultTab;

    switchTab(targetTab, routeOptions);
  }

  async function addEntry(skipNonStandardConfirm = false) {
    if (isSubmittingEntry) return;
    const state = AttendX.State;
    const { toast } = AttendX.Components.Toast;
    const { parseRollSuffix, checkStandardCollegeRoll, YEAR_LABELS } = AttendX.Utils.Sanitizer;
    const { AttendanceService, EventService, SecurityConfig, AuditService } = AttendX.Backend;

    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id)
    ) {
      AuditService.logAction('UNAUTHORIZED_ADD_ENTRY_BLOCKED', { role: SecurityConfig.getSessionRole() });
      toast('Access denied: Student accounts cannot mark attendance.', 'error');
      return;
    }

    if (EventService.isEventExpired(state.currentEvent)) {
      AuditService.logAction('EXPIRED_ADD_ENTRY_BLOCKED', { eventId: state.currentEvent?.id });
      handleSessionExpiredTransition();
      toast('Session has ended. New attendance entries cannot be added.', 'error');
      return;
    }

    if (!state.selectedYear) {
      toast('Select a year first', 'error');
      return;
    }

    const rollInput = document.getElementById('roll-input');
    const parsed = parseRollSuffix(rollInput ? rollInput.value : '', state.yearPrefixes);
    if (!parsed.valid) {
      toast(parsed.error, 'error');
      return;
    }

    const effectiveYear = parsed.embeddedYear || state.selectedYear;
    const effectivePrefix = parsed.embeddedYearPrefix || state.yearPrefixes[effectiveYear];
    const fullRoll = (effectivePrefix + parsed.suffix).toUpperCase();
    const existing = state.attendance.find(a => a.rollNo === fullRoll);

    if (!skipNonStandardConfirm && !existing) {
      const stdCheck = checkStandardCollegeRoll(fullRoll, parsed.branch);
      if (!stdCheck.isStandard) {
        state.pendingNonStandardEntry = {
          fullRoll,
          branch: parsed.branch,
          num: parsed.num,
          embeddedYearPrefix: parsed.embeddedYearPrefix
        };
        const rollDisp = document.getElementById('nonstandard-roll-display');
        const branchBadge = document.getElementById('nonstandard-branch-badge');
        const reasonEl = document.getElementById('nonstandard-reason-text');
        if (rollDisp) rollDisp.textContent = fullRoll;
        if (branchBadge) branchBadge.textContent = parsed.branch || 'OTHER';
        if (reasonEl) reasonEl.textContent = stdCheck.reason;
        AttendX.Components.Modals.openModal('modal-confirm-nonstandard-roll');
        setTimeout(() => {
          document.getElementById('btn-confirm-nonstandard-entry')?.focus();
        }, 60);
        return;
      }
    }
    state.pendingNonStandardEntry = null;

    const btn = document.getElementById('btn-mark-attendance');
    isSubmittingEntry = true;
    if (btn) btn.disabled = true;

    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        toast('Network offline. Unable to mark attendance.', 'error');
        return;
      }

      if (existing) {
        if (existing.status === 'preregistered') {
          const { data, error } = await AttendanceService.markPresentFromPrereg(
            existing.id,
            state.currentEvent.id,
            fullRoll
          );
          if (!error && data) {
            const idx = state.attendance.findIndex(
              a => String(a.id) === String(existing.id) || a.rollNo === fullRoll
            );
            if (idx !== -1) state.attendance[idx] = data;
            updateAttendanceUI();
            toast('Pre-reg verified: ' + fullRoll, 'success');
            if (rollInput) rollInput.value = '';
          } else {
            if (EventService.isEventExpired(state.currentEvent)) {
              handleSessionExpiredTransition();
            }
            toast(error?.message || 'Unable to update pre-registered entry.', 'error');
          }
        } else {
          toast('Already marked: ' + fullRoll, 'error');
        }
        return;
      }

      const { data, error } = await AttendanceService.insertEntry({
        eventId: state.currentEvent.id,
        rollNo: fullRoll,
        year: effectiveYear,
        yearLabel: YEAR_LABELS[effectiveYear] || '1st',
        branch: parsed.branch,
        num: parsed.num,
        recordedBy: state.user?.name
      });

      if (error) {
        if (EventService.isEventExpired(state.currentEvent)) {
          handleSessionExpiredTransition();
        }
        if (error.code === '23505') {
          const { data: liveRow } = await AttendanceService.fetchSingleByRoll(state.currentEvent.id, fullRoll);
          if (liveRow && liveRow.status === 'preregistered') {
            const { data: promoted, error: promoErr } = await AttendanceService.markPresentFromPrereg(
              liveRow.id,
              state.currentEvent.id,
              fullRoll
            );
            if (!promoErr && promoted) {
              const idx = state.attendance.findIndex(a => a.rollNo === fullRoll);
              if (idx !== -1) state.attendance[idx] = promoted;
              else state.attendance.push(promoted);
              updateAttendanceUI();
              if (rollInput) { rollInput.value = ''; rollInput.focus(); }
              toast('Pre-reg verified: ' + fullRoll, 'success');
              return;
            }
          } else if (liveRow) {
            if (!state.attendance.some(a => a.rollNo === liveRow.rollNo)) {
              state.attendance.push(liveRow);
              updateAttendanceUI();
            }
          }
          toast('Already marked: ' + fullRoll, 'error');
        } else {
          toast(error.message || 'Unable to mark attendance. Please try again.', 'error');
        }
        return;
      }

      if (data) {
        if (AttendX.Pages?.ViewList?.removeRollFromRecentlyRemoved) {
          AttendX.Pages.ViewList.removeRollFromRecentlyRemoved(state.currentEvent.id, data.rollNo);
        }
        const alreadyAddedByRealtime = state.attendance.some(
          a => String(a.id) === String(data.id) || a.rollNo === data.rollNo
        );
        if (!alreadyAddedByRealtime) {
          state.attendance.push(data);
        }
        updateAttendanceUI();
      }

      if (rollInput) { rollInput.value = ''; rollInput.focus(); }
      toast(parsed.autoCorrected ? ('Marked: ' + fullRoll + ' (normalized)') : ('Marked: ' + fullRoll), 'success');
    } catch (_err) {
      toast('Network error. Unable to mark attendance.', 'error');
    } finally {
      isSubmittingEntry = false;
      if (btn && !EventService.isEventExpired(state.currentEvent)) {
        btn.disabled = false;
      }
    }
  }

  async function loadPreregCSV(input) {
    const file = input.files?.[0];
    if (!file) return;

    const { toast } = AttendX.Components.Toast;
    const { SecurityConfig, AttendanceService, EventService, AuditService } = AttendX.Backend;
    const { parseFullRollRow } = AttendX.Utils.Sanitizer;
    const state = AttendX.State;

    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id)
    ) {
      AuditService.logAction('UNAUTHORIZED_CSV_UPLOAD_BLOCKED', { role: SecurityConfig.getSessionRole() });
      toast('Access denied: Student accounts cannot upload pre-registration files.', 'error');
      input.value = '';
      return;
    }

    if (EventService.isEventExpired(state.currentEvent)) {
      handleSessionExpiredTransition();
      toast('Session has ended. Cannot upload new pre-registrations.', 'error');
      input.value = '';
      return;
    }

    const lowerName = String(file.name || '').toLowerCase();
    const isExcel = lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls');
    const isCsv = lowerName.endsWith('.csv') || file.type === 'text/csv';

    if (!isCsv && !isExcel) {
      toast('Only .csv, .xlsx, or .xls files are supported', 'error');
      input.value = '';
      return;
    }

    if (isExcel && typeof global.XLSX === 'undefined') {
      toast('Excel reader library failed to load. Check your internet connection.', 'error');
      input.value = '';
      return;
    }

    if (file.size > SecurityConfig.MAX_FILE_SIZE_BYTES) {
      toast('File exceeds the 5 MB size limit', 'error');
      input.value = '';
      return;
    }

    const btn = document.getElementById('btn-upload-prereg');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML =
        '<span class="inline-block w-[13px] h-[13px] border-2 border-light-outline-variant border-t-light-primary rounded-full animate-spin shrink-0 align-middle"></span><span>Uploading...</span>';
    }

    const resetBtn = () => {
      if (btn) {
        btn.disabled = EventService.isEventExpired(state.currentEvent);
        btn.innerHTML =
          '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">upload_file</span><span>Upload CSV / Excel</span>';
      }
    };

    const processExtractedLines = async lines => {
      try {
        if (lines.length > SecurityConfig.MAX_CSV_ROWS) {
          toast(`File exceeds maximum limit of ${SecurityConfig.MAX_CSV_ROWS} rows`, 'error');
          resetBtn();
          return;
        }

        const { checkStandardCollegeRoll } = AttendX.Utils.Sanitizer;
        const seenInBatch = new Set();
        const existingRolls = new Set((state.attendance || []).map(a => a.rollNo));
        const standardToInsert = [];
        const flaggedToReview = [];
        let skippedDuplicates = 0;

        lines.forEach(line => {
          const parsed = parseFullRollRow(line, state.yearPrefixes);
          if (!parsed) return;
          if (existingRolls.has(parsed.rollNo) || seenInBatch.has(parsed.rollNo)) {
            skippedDuplicates += 1;
            return;
          }

          seenInBatch.add(parsed.rollNo);
          const dbRecord = {
            event_id: state.currentEvent.id,
            roll_no: parsed.rollNo,
            year: parsed.year,
            year_label: parsed.yearLabel,
            branch: parsed.branch,
            num: parsed.num,
            status: 'preregistered',
            recorded_by: 'pre-registration setup'
          };

          const stdCheck = checkStandardCollegeRoll(parsed.rollNo, parsed.branch);
          if (stdCheck.isStandard) {
            standardToInsert.push(dbRecord);
          } else {
            flaggedToReview.push({
              ...dbRecord,
              originalRoll: parsed.rollNo,
              reason: stdCheck.reason,
              selected: true
            });
          }
        });

        if (standardToInsert.length === 0 && flaggedToReview.length === 0) {
          toast('No new valid roll numbers to add (duplicates/headers skipped)', 'info');
          resetBtn();
          return;
        }

        let standardAddedCount = 0;
        if (standardToInsert.length > 0) {
          const { data, error } = await AttendanceService.bulkInsertPrereg(standardToInsert);
          if (error) {
            toast(error.message || 'Error uploading pre-registrations', 'error');
            resetBtn();
            return;
          }
          const addedRows = Array.isArray(data) && data.length > 0
            ? data
            : standardToInsert.map(AttendX.Backend.AttendanceService.mapDbToLocal);
          addedRows.forEach(row => {
            if (row && !state.attendance.some(a => a.rollNo === row.rollNo)) {
              state.attendance.push(row);
            }
          });
          standardAddedCount = addedRows.length;
          updateAttendanceUI();
        }

        if (flaggedToReview.length > 0) {
          state.pendingFlaggedPrereg = flaggedToReview;
          if (standardAddedCount > 0) {
            toast(`${standardAddedCount} standard entries added · review ${flaggedToReview.length} non-standard`, 'info');
          }
          openPreregReviewModal(standardAddedCount);
        } else {
          const dupNote = skippedDuplicates > 0 ? ` (${skippedDuplicates} duplicate${skippedDuplicates === 1 ? '' : 's'} skipped)` : '';
          toast(`${standardAddedCount} pre-registered students added${dupNote}`, 'success');
        }
      } catch (_err) {
        toast('Error processing uploaded file', 'error');
      } finally {
        resetBtn();
      }
    };

    const reader = new FileReader();
    reader.onerror = () => {
      toast('Failed to read uploaded file', 'error');
      resetBtn();
    };

    reader.onload = async e => {
      try {
        let lines = [];
        if (isExcel) {
          const buffer = new Uint8Array(e.target?.result);
          const workbook = global.XLSX.read(buffer, { type: 'array' });
          const firstSheetName = workbook.SheetNames?.[0];
          const sheet = firstSheetName ? workbook.Sheets[firstSheetName] : null;
          if (!sheet) {
            toast('Excel workbook has no readable worksheet', 'error');
            resetBtn();
            return;
          }
          const rows = global.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
          lines = rows
            .map(row =>
              Array.isArray(row)
                ? row
                    .map(cell => (cell === null || cell === undefined ? '' : String(cell).trim()))
                    .join(',')
                : ''
            )
            .filter(l => l.replace(/,/g, '').trim().length > 0);
        } else {
          const text = String(e.target?.result || '');
          lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        }

        await processExtractedLines(lines);
      } catch (_err) {
        toast('Unable to parse Excel/CSV file', 'error');
        resetBtn();
      }
    };

    if (isExcel) {
      reader.readAsArrayBuffer(file);
    } else {
      reader.readAsText(file);
    }
    input.value = '';
  }

  function updateAttendanceUI() {
    const all = AttendX.State.attendance || [];
    const attended = all.filter(a => a.status === 'attended');
    const prereg = all.filter(a => a.status === 'preregistered');

    const totalEl = document.getElementById('stat-total');
    const attendedEl = document.getElementById('stat-attended');
    const preregEl = document.getElementById('stat-prereg');

    if (totalEl) totalEl.textContent = all.length;
    if (attendedEl) attendedEl.textContent = attended.length;
    if (preregEl) preregEl.textContent = prereg.length;

    syncAttendanceRoleUI();
    AttendX.Pages.ViewList.renderList();
    if (AttendX.State.activeAttendanceTab === 'export') {
      AttendX.Pages.ExportPage.renderBranchSummary();
    }
  }

  global.switchTab = switchTab;
  global.leaveAttendanceScreen = leaveAttendanceScreen;
  global.selectYear = selectYear;
  global.enterAttendance = enterAttendance;
  function confirmNonStandardEntry() {
    AttendX.Components.Modals.closeModal('modal-confirm-nonstandard-roll');
    addEntry(true);
  }

  function cancelNonStandardEntry() {
    AttendX.State.pendingNonStandardEntry = null;
    AttendX.Components.Modals.closeModal('modal-confirm-nonstandard-roll');
    const rollInput = document.getElementById('roll-input');
    if (rollInput) {
      rollInput.focus();
      rollInput.select();
    }
  }

  function applySuggestedBranch(branchCode) {
    const pending = AttendX.State.pendingNonStandardEntry;
    const rollInput = document.getElementById('roll-input');
    const cleanBranch = String(branchCode || '').trim().toUpperCase();
    if (rollInput && cleanBranch) {
      const numPart = pending?.num && /^\d+$/.test(pending.num) ? pending.num : (rollInput.value.match(/\d{1,4}$/)?.[0] || '');
      const prefixPart = pending?.embeddedYearPrefix ? pending.embeddedYearPrefix : '';
      rollInput.value = prefixPart + cleanBranch + numPart;
    }
    AttendX.State.pendingNonStandardEntry = null;
    AttendX.Components.Modals.closeModal('modal-confirm-nonstandard-roll');
    if (rollInput) {
      rollInput.focus();
    }
  }

  function openPreregReviewModal(standardAddedCount = 0) {
    const subEl = document.getElementById('prereg-review-subtitle');
    if (subEl) {
      subEl.textContent =
        standardAddedCount > 0
          ? `${standardAddedCount} standard entries already added. Review these non-standard rows:`
          : 'Confirm, fix branch, or discard non-standard roll numbers:';
    }
    renderPreregReviewList();
    AttendX.Components.Modals.openModal('modal-prereg-review');
  }

  function renderPreregReviewList() {
    const listEl = document.getElementById('prereg-review-list');
    const countBadge = document.getElementById('prereg-review-count-badge');
    const confirmBtn = document.getElementById('btn-confirm-prereg-review');
    const items = Array.isArray(AttendX.State.pendingFlaggedPrereg) ? AttendX.State.pendingFlaggedPrereg : [];
    const { escapeHtml, OFFICIAL_COLLEGE_BRANCHES } = AttendX.Utils.Sanitizer;

    const selectedCount = items.filter(it => it.selected).length;
    if (countBadge) {
      countBadge.textContent = `${items.length} to review`;
    }
    if (confirmBtn) {
      confirmBtn.textContent = selectedCount > 0 ? `Add Selected (${selectedCount})` : 'Add Selected';
      confirmBtn.disabled = selectedCount === 0;
    }
    if (!listEl) return;

    if (items.length === 0) {
      AttendX.Components.Modals.closeModal('modal-prereg-review');
      return;
    }

    const branchOptions = (OFFICIAL_COLLEGE_BRANCHES || ['ACS', 'AIT', 'AEC', 'AEE', 'ACM', 'ACB', 'ADS', 'ACE', 'AME'])
      .map(b => `<option value="${b}">Fix → ${b}</option>`)
      .join('');

    listEl.innerHTML = items
      .map((item, idx) => {
        const safeRoll = escapeHtml(item.roll_no);
        const safeBranch = escapeHtml(item.branch || 'OTHER');
        const safeReason = escapeHtml(item.reason || 'Non-standard format');
        const isYStyle = /^[YL]\d{2}[A-Z]{2,6}\d{1,4}$/.test(item.roll_no);
        const fixDropdownHtml = isYStyle
          ? `
            <select
              aria-label="Fix branch for ${safeRoll}"
              onchange="fixFlaggedPreregBranch(${idx}, this.value)"
              class="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-2 py-1 min-h-[36px] font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none cursor-pointer"
            >
              <option value="">Keep (${safeBranch})</option>
              ${branchOptions}
            </select>
          `
          : '';

        return `
          <div class="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-sm sm:p-gutter-md flex flex-col gap-gutter-xs">
            <div class="flex items-center justify-between gap-gutter-sm">
              <label class="flex items-center gap-gutter-sm min-w-0 cursor-pointer flex-1">
                <input
                  type="checkbox"
                  ${item.selected ? 'checked' : ''}
                  onchange="toggleFlaggedPreregItem(${idx}, this.checked)"
                  class="w-4 h-4 rounded-sm border-light-outline text-light-primary-container focus:ring-light-primary cursor-pointer shrink-0"
                >
                <span class="font-mono text-mono-md text-light-on-surface break-all">${safeRoll}</span>
                <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-mono text-label-sm shrink-0">${safeBranch}</span>
              </label>
              <button
                type="button"
                onclick="discardFlaggedPreregItem(${idx})"
                aria-label="Discard ${safeRoll}"
                title="Discard"
                class="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-error hover:bg-light-error-container transition-colors duration-state-change cursor-pointer shrink-0"
              >
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
              </button>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-gutter-sm pl-6">
              <span class="font-body text-body-sm text-light-on-surface-variant">${safeReason}</span>
              ${fixDropdownHtml}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function toggleFlaggedPreregItem(idx, checked) {
    const items = AttendX.State.pendingFlaggedPrereg;
    if (!Array.isArray(items) || !items[idx]) return;
    items[idx].selected = Boolean(checked);
    renderPreregReviewList();
  }

  function fixFlaggedPreregBranch(idx, newBranch) {
    const items = AttendX.State.pendingFlaggedPrereg;
    if (!Array.isArray(items) || !items[idx] || !newBranch) return;
    const cleanBranch = String(newBranch).trim().toUpperCase();
    const item = items[idx];
    const m = String(item.roll_no || '').match(/^([YL]\d{2})([A-Z]{2,6})(\d{1,4})$/);
    if (m) {
      item.branch = cleanBranch;
      item.roll_no = (m[1] + cleanBranch + m[3]).toUpperCase();
      item.reason = `Updated branch to ${cleanBranch}`;
      item.selected = true;
      renderPreregReviewList();
    }
  }

  function discardFlaggedPreregItem(idx) {
    const items = AttendX.State.pendingFlaggedPrereg;
    if (!Array.isArray(items)) return;
    items.splice(idx, 1);
    renderPreregReviewList();
  }

  function discardAllFlaggedPrereg() {
    AttendX.State.pendingFlaggedPrereg = [];
    AttendX.Components.Modals.closeModal('modal-prereg-review');
    AttendX.Components.Toast.toast('Non-standard entries discarded', 'info');
  }

  async function confirmSelectedFlaggedPrereg() {
    const state = AttendX.State;
    const { AttendanceService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const items = Array.isArray(state.pendingFlaggedPrereg) ? state.pendingFlaggedPrereg : [];
    const existingRolls = new Set((state.attendance || []).map(a => a.rollNo));
    const seen = new Set();

    const toInsert = [];
    items.forEach(item => {
      if (!item.selected) return;
      const rollUpper = String(item.roll_no || '').trim().toUpperCase();
      if (!rollUpper || existingRolls.has(rollUpper) || seen.has(rollUpper)) return;
      seen.add(rollUpper);
      toInsert.push({
        event_id: item.event_id,
        roll_no: rollUpper,
        year: item.year,
        year_label: item.year_label,
        branch: item.branch,
        num: item.num,
        status: 'preregistered',
        recorded_by: 'pre-registration setup'
      });
    });

    const btn = document.getElementById('btn-confirm-prereg-review');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Adding...';
    }

    try {
      if (toInsert.length === 0) {
        state.pendingFlaggedPrereg = [];
        AttendX.Components.Modals.closeModal('modal-prereg-review');
        toast('No new non-standard entries to add', 'info');
        return;
      }

      const { data, error } = await AttendanceService.bulkInsertPrereg(toInsert);
      if (error) {
        toast(error.message || 'Error adding reviewed entries', 'error');
        return;
      }
      const addedRows = Array.isArray(data) && data.length > 0
        ? data
        : toInsert.map(AttendanceService.mapDbToLocal);
      addedRows.forEach(row => {
        if (row && !state.attendance.some(a => a.rollNo === row.rollNo)) {
          state.attendance.push(row);
        }
      });
      updateAttendanceUI();
      state.pendingFlaggedPrereg = [];
      AttendX.Components.Modals.closeModal('modal-prereg-review');
      toast(`${addedRows.length} reviewed pre-registered entr${addedRows.length === 1 ? 'y' : 'ies'} added`, 'success');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  global.addEntry = addEntry;
  global.toggleFlaggedPreregItem = toggleFlaggedPreregItem;
  global.fixFlaggedPreregBranch = fixFlaggedPreregBranch;
  global.discardFlaggedPreregItem = discardFlaggedPreregItem;
  global.discardAllFlaggedPrereg = discardAllFlaggedPrereg;
  global.confirmSelectedFlaggedPrereg = confirmSelectedFlaggedPrereg;
  global.confirmNonStandardEntry = confirmNonStandardEntry;
  global.cancelNonStandardEntry = cancelNonStandardEntry;
  global.applySuggestedBranch = applySuggestedBranch;
  global.loadPreregCSV = loadPreregCSV;
  global.updateAttendanceUI = updateAttendanceUI;

  AttendX.Pages.Attendance = {
    renderAttendancePage,
    syncAttendanceRoleUI,
    switchTab,
    stopExpirationMonitor,
    startExpirationMonitor,
    leaveAttendanceScreen,
    selectYear,
    updateYearUI,
    enterAttendance,
    addEntry,
    loadPreregCSV,
    updateAttendanceUI
  };
})(window);
