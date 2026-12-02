(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Pages = AttendX.Pages || {};

  function renderMenuPage() {
    const mount = document.getElementById('page-menu-mount');
    if (!mount) return;

    mount.innerHTML = `
      <section id="screen-role" class="screen hidden flex-1 flex-col gap-gutter-xl">
        <!-- Welcome Header -->
        <div class="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
          <div>
            <p class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider mb-gutter-xs">Workspace</p>
            <h1 class="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface text-balance">
              Welcome, <span id="role-user-name" class="text-light-primary">User</span>
            </h1>
            <p class="font-body text-body-lg text-light-on-surface-variant mt-gutter-xs text-pretty">
              Choose a portal to manage live events or view your student attendance record.
            </p>
          </div>
          <button
            type="button"
            onclick="quickCreateFromPortal()"
            class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-10 rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span class="font-label text-label-lg">Create Event</span>
          </button>
        </div>

        <!-- Portal Selection Cards -->
        <div aria-label="Portals" class="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          <button
            type="button"
            id="btn-role-coordinator"
            onclick="selectRole('coordinator')"
            class="group h-full flex items-center justify-between gap-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl hover:border-light-primary hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer text-left w-full"
          >
            <div class="flex items-start gap-gutter-md">
              <div class="w-12 h-12 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[24px]" aria-hidden="true">verified_user</span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <h2 class="font-headline text-title-lg text-light-on-surface">Coordinator / Staff</h2>
                <p class="font-body text-body-md text-light-on-surface-variant text-pretty">Create campus events, manage pre-registrations, and mark live attendance.</p>
              </div>
            </div>
            <span class="material-symbols-outlined text-[22px] text-light-on-surface-variant group-hover:text-light-primary shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5" aria-hidden="true">chevron_right</span>
          </button>

          <button
            type="button"
            id="btn-role-student"
            onclick="selectRole('student')"
            class="group h-full flex items-center justify-between gap-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl hover:border-light-primary hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer text-left w-full"
          >
            <div class="flex items-start gap-gutter-md">
              <div class="w-12 h-12 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[24px]" aria-hidden="true">school</span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <h2 class="font-headline text-title-lg text-light-on-surface">Student Portal</h2>
                <p class="font-body text-body-md text-light-on-surface-variant text-pretty">Check upcoming campus sessions, verify attendance status, and view records.</p>
              </div>
            </div>
            <span class="material-symbols-outlined text-[22px] text-light-on-surface-variant group-hover:text-light-primary shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5" aria-hidden="true">chevron_right</span>
          </button>
        </div>

        <!-- Active & Upcoming Events -->
        <div class="flex flex-col gap-gutter-md">
          <div class="flex items-center justify-between">
            <h2 class="font-headline text-headline-md text-light-on-surface">Active &amp; Upcoming Events</h2>
            <span id="portal-events-count" class="font-label text-label-md text-light-on-surface-variant tabular-nums">0 sessions</span>
          </div>
          <div id="portal-recent-events-list" class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
            <div class="col-span-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
              Loading recent campus sessions...
            </div>
          </div>
        </div>
      </section>

      <section id="screen-menu" class="screen hidden flex-1 flex-col gap-gutter-xl">
        <!-- Coordinator Header -->
        <div class="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
          <div>
            <p class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider mb-gutter-xs">Coordinator Workspace</p>
            <h1 class="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface text-balance">
              Welcome back, <span id="user-name" class="text-light-primary">Coordinator</span>
            </h1>
            <p class="font-body text-body-lg text-light-on-surface-variant mt-gutter-xs text-pretty">
              Start a new campus event session or join an existing one to record attendance.
            </p>
          </div>
          <button
            type="button"
            onclick="showScreen('screen-create')"
            class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-10 rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span class="font-label text-label-lg">Create Event</span>
          </button>
        </div>

        <!-- Coordinator Action Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          <button
            type="button"
            onclick="showScreen('screen-create')"
            class="group h-full flex items-center justify-between gap-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl hover:border-light-primary hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer text-left w-full"
          >
            <div class="flex items-start gap-gutter-md">
              <div class="w-12 h-12 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[24px]" aria-hidden="true">event_available</span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <h2 class="font-headline text-title-lg text-light-on-surface">Create New Event</h2>
                <p class="font-body text-body-md text-light-on-surface-variant text-pretty">Configure schedule, venue, and password to generate a unique session code.</p>
              </div>
            </div>
            <span class="material-symbols-outlined text-[22px] text-light-on-surface-variant group-hover:text-light-primary shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5" aria-hidden="true">chevron_right</span>
          </button>

          <button
            type="button"
            onclick="showScreen('screen-join')"
            class="group h-full flex items-center justify-between gap-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl hover:border-light-primary hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer text-left w-full"
          >
            <div class="flex items-start gap-gutter-md">
              <div class="w-12 h-12 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[24px]" aria-hidden="true">fact_check</span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <h2 class="font-headline text-title-lg text-light-on-surface">Join Existing Event</h2>
                <p class="font-body text-body-md text-light-on-surface-variant text-pretty">Enter an Event ID and coordinator password to resume marking attendance.</p>
              </div>
            </div>
            <span class="material-symbols-outlined text-[22px] text-light-on-surface-variant group-hover:text-light-primary shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5" aria-hidden="true">chevron_right</span>
          </button>
        </div>

        <!-- Active & Upcoming Events -->
        <div class="flex flex-col gap-gutter-md">
          <div class="flex items-center justify-between">
            <h2 class="font-headline text-headline-md text-light-on-surface">Active &amp; Upcoming Events</h2>
            <span id="coordinator-events-count" class="font-label text-label-md text-light-on-surface-variant tabular-nums">0 sessions</span>
          </div>
          <div id="coordinator-recent-events-list" class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
            <div class="col-span-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
              Loading recent campus sessions...
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function quickCreateFromPortal() {
    const state = AttendX.State;
    const { SecurityConfig } = AttendX.Backend;
    if (!state.user) {
      AttendX.App.showScreen('screen-login');
      return;
    }
    if (!SecurityConfig.isCoordinator()) {
      SecurityConfig.setSessionRole('coordinator', state.user.id);
    }
    AttendX.App.showScreen('screen-create');
  }

  function selectRole(role) {
    const state = AttendX.State;
    const { SecurityConfig, AuditService, AttendanceService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;

    if (!state.user) {
      AttendX.App.showScreen('screen-login');
      return;
    }

    const normalized = role === 'student' ? 'student' : 'coordinator';

    if (AttendX.Pages?.Attendance?.stopExpirationMonitor) {
      AttendX.Pages.Attendance.stopExpirationMonitor();
    }
    AttendanceService.unsubscribeRealtime();
    state.currentEvent = null;
    state.attendance = [];
    state.editAuthorized = false;
    state.pendingDeleteId = null;
    state.pendingDeleteRoll = null;
    state.pendingBulkDelete = false;
    state.studentSearchQuery = '';
    if (AttendX.App?.clearPersistedActiveEvent) {
      AttendX.App.clearPersistedActiveEvent();
    }

    SecurityConfig.setSessionRole(normalized, state.user.id);

    if (normalized === 'student') {
      AuditService.logAction('ROLE_SELECTED_STUDENT', { email: state.user.email });
      toast('Student portal active', 'info');
      AttendX.App.showScreen('screen-student-events');
    } else {
      AuditService.logAction('ROLE_SELECTED_COORDINATOR', { email: state.user.email });
      toast('Coordinator / Staff portal active', 'success');
      AttendX.App.showScreen('screen-menu');
    }
  }

  function switchRoleScreen() {
    const state = AttendX.State;
    const { SecurityConfig, AttendanceService } = AttendX.Backend;

    if (!state.user) {
      AttendX.App.showScreen('screen-login');
      return;
    }

    if (AttendX.Components?.Modals?.closeAllModals) {
      AttendX.Components.Modals.closeAllModals();
    }

    if (AttendX.Pages?.Attendance?.stopExpirationMonitor) {
      AttendX.Pages.Attendance.stopExpirationMonitor();
    }
    AttendanceService.unsubscribeRealtime();
    state.currentEvent = null;
    state.attendance = [];
    state.editAuthorized = false;
    state.pendingDeleteId = null;
    state.pendingDeleteRoll = null;
    state.pendingBulkDelete = false;
    state.studentSearchQuery = '';
    if (AttendX.App?.clearPersistedActiveEvent) {
      AttendX.App.clearPersistedActiveEvent();
    }

    SecurityConfig.clearSessionRole();
    AttendX.App.showScreen('screen-role');
  }

  global.selectRole = selectRole;
  global.switchRoleScreen = switchRoleScreen;
  global.quickCreateFromPortal = quickCreateFromPortal;

  AttendX.Pages.Menu = {
    renderMenuPage,
    selectRole,
    switchRoleScreen,
    quickCreateFromPortal
  };
})(window);
