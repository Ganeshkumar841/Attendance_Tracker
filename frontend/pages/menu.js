(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Pages = AttendX.Pages || {};

  function renderMenuPage() {
    const mount = document.getElementById('page-menu-mount');
    if (!mount) return;

    mount.innerHTML = `
      <section id="screen-role" class="screen hidden flex-1 flex-col gap-5 sm:gap-gutter-xl">
        <!-- Welcome Header (Compact inline on mobile, full row on desktop) -->
        <div class="flex items-center justify-between gap-3 sm:gap-gutter-md pt-gutter-xs">
          <div class="min-w-0">
            <p class="sm:hidden font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider mb-0.5">Welcome</p>
            <h1 class="font-headline text-headline-md sm:text-display-md text-light-on-surface truncate">
              <span class="hidden sm:inline">Welcome, </span><span id="role-user-name" class="text-light-primary">User</span>
            </h1>
          </div>
          <button
            type="button"
            onclick="quickCreateFromPortal()"
            class="shrink-0 inline-flex items-center justify-center gap-1.5 sm:gap-gutter-sm px-4 sm:px-gutter-lg py-2 sm:py-gutter-sm min-h-[42px] sm:min-h-[44px] rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span class="font-label text-label-md sm:text-label-lg">Create Event</span>
          </button>
        </div>

        <!-- Portal Selection Cards (2-col tiles on mobile, horizontal cards on desktop) -->
        <div aria-label="Portals" class="grid grid-cols-2 gap-3 sm:gap-gutter-md lg:gap-gutter-lg items-stretch">
          <button
            type="button"
            id="btn-role-coordinator"
            onclick="selectRole('coordinator')"
            class="group h-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 sm:p-gutter-lg lg:p-gutter-xl min-h-[112px] sm:min-h-0 hover:border-light-primary hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer text-left w-full"
          >
            <div class="w-full flex items-center justify-between sm:w-auto sm:justify-start sm:gap-gutter-md">
              <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[20px] sm:text-[22px]" aria-hidden="true">verified_user</span>
              </div>
              <span class="sm:hidden material-symbols-outlined text-[20px] text-light-on-surface-variant group-hover:text-light-primary shrink-0" aria-hidden="true">arrow_forward</span>
              <h2 class="hidden sm:block font-headline text-title-lg text-light-on-surface">Coordinator / Staff</h2>
            </div>
            <h2 class="sm:hidden font-headline text-title-sm text-light-on-surface leading-snug">Coordinator / Staff</h2>
            <span class="hidden sm:inline-flex material-symbols-outlined text-[22px] text-light-on-surface-variant group-hover:text-light-primary shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5" aria-hidden="true">chevron_right</span>
          </button>

          <button
            type="button"
            id="btn-role-student"
            onclick="selectRole('student')"
            class="group h-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 sm:p-gutter-lg lg:p-gutter-xl min-h-[112px] sm:min-h-0 hover:border-light-primary hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer text-left w-full"
          >
            <div class="w-full flex items-center justify-between sm:w-auto sm:justify-start sm:gap-gutter-md">
              <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[20px] sm:text-[22px]" aria-hidden="true">school</span>
              </div>
              <span class="sm:hidden material-symbols-outlined text-[20px] text-light-on-surface-variant group-hover:text-light-primary shrink-0" aria-hidden="true">arrow_forward</span>
              <h2 class="hidden sm:block font-headline text-title-lg text-light-on-surface">Student Portal</h2>
            </div>
            <h2 class="sm:hidden font-headline text-title-sm text-light-on-surface leading-snug">Student Portal</h2>
            <span class="hidden sm:inline-flex material-symbols-outlined text-[22px] text-light-on-surface-variant group-hover:text-light-primary shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5" aria-hidden="true">chevron_right</span>
          </button>
        </div>

        <!-- Active & Upcoming Events -->
        <div class="flex flex-col gap-3 sm:gap-gutter-md pt-2 sm:pt-0 border-t border-light-outline-variant/60 sm:border-t-0">
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-headline text-title-lg sm:text-headline-md text-light-on-surface">Active &amp; Upcoming Events</h2>
            <span id="portal-events-count" class="font-label text-label-sm sm:text-label-md text-light-on-surface-variant tabular-nums shrink-0">0 sessions</span>
          </div>
          <div id="portal-recent-events-list" class="flex flex-col gap-3 sm:gap-gutter-sm">
            <div class="col-span-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
              Loading recent campus sessions...
            </div>
          </div>
        </div>
      </section>

      <section id="screen-menu" class="screen hidden flex-1 flex-col gap-5 sm:gap-gutter-xl">
        <!-- Coordinator Header -->
        <div class="flex items-center justify-between gap-3 sm:gap-gutter-md pt-gutter-xs">
          <div class="min-w-0">
            <p class="sm:hidden font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider mb-0.5">Welcome back</p>
            <h1 class="font-headline text-headline-md sm:text-display-md text-light-on-surface truncate">
              <span class="hidden sm:inline">Welcome back, </span><span id="user-name" class="text-light-primary">Coordinator</span>
            </h1>
          </div>
          <button
            type="button"
            onclick="showScreen('screen-create')"
            class="shrink-0 inline-flex items-center justify-center gap-1.5 sm:gap-gutter-sm px-4 sm:px-gutter-lg py-2 sm:py-gutter-sm min-h-[42px] sm:min-h-[44px] rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span class="font-label text-label-md sm:text-label-lg">Create Event</span>
          </button>
        </div>

        <!-- Coordinator Action Cards -->
        <div class="grid grid-cols-2 gap-3 sm:gap-gutter-md lg:gap-gutter-lg items-stretch">
          <button
            type="button"
            onclick="showScreen('screen-create')"
            class="group h-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 sm:p-gutter-lg lg:p-gutter-xl min-h-[112px] sm:min-h-0 hover:border-light-primary hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer text-left w-full"
          >
            <div class="w-full flex items-center justify-between sm:w-auto sm:justify-start sm:gap-gutter-md">
              <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[20px] sm:text-[22px]" aria-hidden="true">event_available</span>
              </div>
              <span class="sm:hidden material-symbols-outlined text-[20px] text-light-on-surface-variant group-hover:text-light-primary shrink-0" aria-hidden="true">arrow_forward</span>
              <h2 class="hidden sm:block font-headline text-title-lg text-light-on-surface">Create New Event</h2>
            </div>
            <h2 class="sm:hidden font-headline text-title-sm text-light-on-surface leading-snug">Create New Event</h2>
            <span class="hidden sm:inline-flex material-symbols-outlined text-[22px] text-light-on-surface-variant group-hover:text-light-primary shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5" aria-hidden="true">chevron_right</span>
          </button>

          <button
            type="button"
            onclick="showScreen('screen-join')"
            class="group h-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 sm:p-gutter-lg lg:p-gutter-xl min-h-[112px] sm:min-h-0 hover:border-light-primary hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer text-left w-full"
          >
            <div class="w-full flex items-center justify-between sm:w-auto sm:justify-start sm:gap-gutter-md">
              <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[20px] sm:text-[22px]" aria-hidden="true">fact_check</span>
              </div>
              <span class="sm:hidden material-symbols-outlined text-[20px] text-light-on-surface-variant group-hover:text-light-primary shrink-0" aria-hidden="true">arrow_forward</span>
              <h2 class="hidden sm:block font-headline text-title-lg text-light-on-surface">Join Existing Event</h2>
            </div>
            <h2 class="sm:hidden font-headline text-title-sm text-light-on-surface leading-snug">Join Existing Event</h2>
            <span class="hidden sm:inline-flex material-symbols-outlined text-[22px] text-light-on-surface-variant group-hover:text-light-primary shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5" aria-hidden="true">chevron_right</span>
          </button>
        </div>

        <!-- Active & Upcoming Events -->
        <div class="flex flex-col gap-3 sm:gap-gutter-md pt-2 sm:pt-0 border-t border-light-outline-variant/60 sm:border-t-0">
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-headline text-title-lg sm:text-headline-md text-light-on-surface">Active &amp; Upcoming Events</h2>
            <span id="coordinator-events-count" class="font-label text-label-sm sm:text-label-md text-light-on-surface-variant tabular-nums shrink-0">0 sessions</span>
          </div>
          <div id="coordinator-recent-events-list" class="flex flex-col gap-3 sm:gap-gutter-sm">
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
