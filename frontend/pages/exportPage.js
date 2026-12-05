(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Pages = AttendX.Pages || {};

  let isDeletingEvent = false;
  let isChangingEventPassword = false;

  function renderExportTab() {
    const mount = document.getElementById('panel-export');
    if (!mount) return;

    const secondaryBtnCls =
      'w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer';

    mount.innerHTML = `
      <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg lg:p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 class="font-headline text-title-lg text-light-on-surface">Export Attendance Sheet</h2>
        </div>
        <button
          type="button"
          id="btn-download-excel"
          onclick="exportExcel()"
          class="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-11 rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
          <span>Download Attendance Folder (.zip)</span>
        </button>
      </div>

      <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-sm">
        <div class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Branch Summary (All Entries)</div>
        <div id="branch-summary" class="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden"></div>
      </div>

      <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
        <div class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Event &amp; Session Management</div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
          <button
            type="button"
            id="btn-open-change-ev-pwd"
            onclick="openModal('modal-change-event-password')"
            class="${secondaryBtnCls}"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">key</span>
            <span>Change Password</span>
          </button>
          <button type="button" onclick="leaveAttendanceScreen()" class="${secondaryBtnCls}">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
            <span>Back to Menu</span>
          </button>
          <button type="button" onclick="confirmLogout()" class="${secondaryBtnCls}">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
            <span>Sign Out</span>
          </button>
        </div>

        <div class="pt-gutter-md border-t border-light-outline-variant">
          <button
            type="button"
            onclick="openModal('modal-delete-event')"
            class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-error-container text-light-on-error-container border border-light-error/30 hover:opacity-90 font-label text-label-lg transition-colors duration-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete_forever</span>
            <span>Discard Event &amp; All Data</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderBranchSummary() {
    const container = document.getElementById('branch-summary');
    if (!container) return;

    const { groupByBranch, groupByYear } = AttendX.Utils.Exporter;
    const { escapeHtml } = AttendX.Utils.Sanitizer;

    const allRecords = Array.isArray(AttendX.State.attendance) ? AttendX.State.attendance : [];
    const branches = groupByBranch(allRecords);
    const entries = Object.entries(branches).sort((a, b) => {
      const attA = a[1].filter(r => r.status === 'attended').length;
      const attB = b[1].filter(r => r.status === 'attended').length;
      if (attB !== attA) return attB - attA;
      if (b[1].length !== a[1].length) return b[1].length - a[1].length;
      return a[0].localeCompare(b[0]);
    });

    if (entries.length === 0) {
      container.innerHTML =
        '<p class="p-gutter-md font-body text-body-md text-light-on-surface-variant">No attendance data recorded yet.</p>';
      return;
    }

    container.innerHTML = entries
      .map(([branch, students]) => {
        const safeBranch = escapeHtml(branch);
        const yearsStr = escapeHtml(Object.keys(groupByYear(students)).join(', '));
        const attendedCount = students.filter(s => s.status === 'attended').length;
        const preregCount = students.filter(s => s.status === 'preregistered').length;
        const totalCount = students.length;

        const attendedPill =
          attendedCount > 0
            ? `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">${attendedCount} Attended</span>`
            : '';
        const preregPill =
          preregCount > 0
            ? `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums">${preregCount} Pre-reg</span>`
            : '';

        return `
          <div class="flex flex-wrap justify-between items-center gap-gutter-sm py-gutter-sm px-gutter-md border-b border-light-outline-variant last:border-b-0">
            <div class="min-w-0">
              <div class="font-title text-title-md text-light-on-surface">${safeBranch}</div>
              <div class="font-body text-body-sm text-light-on-surface-variant">${yearsStr}</div>
            </div>
            <div class="flex items-center gap-gutter-sm flex-wrap">
              ${attendedPill}
              ${preregPill}
              <div class="font-mono text-title-lg text-light-primary font-semibold tabular-nums min-w-[2ch] text-right">${totalCount}</div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function exportExcel() {
    const { SecurityConfig, AuditService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const state = AttendX.State;

    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id)
    ) {
      AuditService.logAction('UNAUTHORIZED_EXPORT_BLOCKED', { role: SecurityConfig.getSessionRole() });
      toast('Access denied: Export is restricted to Coordinators & Staff.', 'error');
      return;
    }

    const { exportBranchWiseExcel } = AttendX.Utils.Exporter;
    exportBranchWiseExcel(state.attendance, state.currentEvent, toast);
  }

  async function executeChangeEventPassword() {
    if (isChangingEventPassword) return;
    const state = AttendX.State;
    const { toast } = AttendX.Components.Toast;
    const { EventService, SecurityConfig, AuditService } = AttendX.Backend;

    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id)
    ) {
      AuditService.logAction('UNAUTHORIZED_CHANGE_EVENT_PWD_BLOCKED', {});
      AttendX.Components.Modals.closeModal('modal-change-event-password');
      toast('Access denied: Unauthorized password change attempt.', 'error');
      return;
    }

    const currentPass = document.getElementById('change-ev-current-pass')?.value || '';
    const newPass = document.getElementById('change-ev-new-pass')?.value || '';

    if (!currentPass || !newPass) {
      toast('Please fill in both password fields', 'error');
      return;
    }

    if (newPass.length < 4) {
      toast('Event password must be at least 4 characters', 'error');
      return;
    }

    const btn = document.getElementById('btn-submit-change-ev-pwd');
    isChangingEventPassword = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Updating...';
    }

    try {
      const res = await EventService.changeEventPassword(
        state.currentEvent.id,
        currentPass,
        newPass
      );

      if (!res.success) {
        toast(res.error || 'Unable to change event password', 'error');
        return;
      }

      AttendX.Components.Modals.closeModal('modal-change-event-password');
      toast('Event password updated!', 'success');
    } finally {
      isChangingEventPassword = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Update Password';
      }
    }
  }

  async function executeDeleteEvent() {
    if (isDeletingEvent) return;
    const state = AttendX.State;
    const { toast } = AttendX.Components.Toast;
    const { EventService, AttendanceService, SecurityConfig, AuditService } = AttendX.Backend;

    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id)
    ) {
      AuditService.logAction('UNAUTHORIZED_EVENT_DELETE_MODAL_BLOCKED', {});
      AttendX.Components.Modals.closeModal('modal-delete-event');
      toast('Access denied: Student accounts cannot delete events.', 'error');
      return;
    }

    const passInput = document.getElementById('delete-event-pass');
    const pass = passInput ? passInput.value : '';

    if (!pass) {
      toast('Enter the event password', 'error');
      return;
    }

    const { valid, error: pwdErr } = await EventService.verifyActiveEventPassword(state.currentEvent, pass);
    if (!valid) {
      toast(pwdErr || 'Incorrect password', 'error');
      return;
    }

    const eventId = state.currentEvent.id;
    const btn = document.getElementById('btn-execute-delete-event');
    isDeletingEvent = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Deleting...';
    }

    try {
      const { error, stage } = await EventService.deleteEventAndRecords(eventId);
      if (error) {
        toast(
          stage === 'attendance'
            ? 'Unable to delete attendance records. Please try again.'
            : 'Unable to delete event. Please try again.',
          'error'
        );
        return;
      }

      if (AttendX.Pages?.Attendance?.stopExpirationMonitor) {
        AttendX.Pages.Attendance.stopExpirationMonitor();
      }
      if (AttendX.Pages?.ViewList?.clearRecentlyRemoved) {
        AttendX.Pages.ViewList.clearRecentlyRemoved(eventId);
      }
      AttendanceService.unsubscribeRealtime();
      state.currentEvent = null;
      state.attendance = [];
      state.editAuthorized = false;
      state.pendingDeleteId = null;
      state.pendingDeleteRoll = null;
      state.pendingBulkDelete = false;
      state.events = (state.events || []).filter(e => e.id !== eventId);
      if (AttendX.App?.clearPersistedActiveEvent) {
        AttendX.App.clearPersistedActiveEvent();
      }

      AttendX.Components.Modals.closeModal('modal-delete-event');
      if (passInput) passInput.value = '';
      toast('Event and all data permanently deleted', 'success');
      AttendX.App.showScreen('screen-menu');
    } finally {
      isDeletingEvent = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Delete Everything';
      }
    }
  }

  global.renderBranchSummary = renderBranchSummary;
  global.exportExcel = exportExcel;
  global.executeChangeEventPassword = executeChangeEventPassword;
  global.executeDeleteEvent = executeDeleteEvent;

  AttendX.Pages.ExportPage = {
    renderExportTab,
    renderBranchSummary,
    exportExcel,
    executeChangeEventPassword,
    executeDeleteEvent
  };
})(window);
