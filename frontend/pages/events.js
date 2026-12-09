(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Pages = AttendX.Pages || {};

  let isCreatingEvent = false;
  let isJoiningEvent = false;
  let isStudentLoadingEvent = false;
  let isSubmittingForgotPwd = false;

  function buildHourOptions(defaultHour = 9) {
    let html = '';
    for (let h = 1; h <= 12; h++) {
      const label = String(h).padStart(2, '0');
      const selected = h === defaultHour ? ' selected' : '';
      html += `<option value="${label}"${selected}>${label}</option>`;
    }
    return html;
  }

  function buildMinuteOptions(defaultMinute = 0) {
    let html = '';
    for (let m = 0; m < 60; m++) {
      const label = String(m).padStart(2, '0');
      const selected = m === defaultMinute ? ' selected' : '';
      html += `<option value="${label}"${selected}>${label}</option>`;
    }
    return html;
  }

  function renderEventsPages() {
    const mount = document.getElementById('page-events-mount');
    if (!mount) return;

    const fieldCls =
      'w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm min-h-11 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change';
    const backBtnCls =
      'inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer';
    const primaryBtnCls =
      'w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-11 rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none';
    const secondaryBtnCls =
      'w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer';

    mount.innerHTML = `
      <!-- Create Event Screen -->
      <section id="screen-create" class="screen hidden flex-1 flex-col">
        <div class="max-w-2xl mx-auto w-full flex flex-col gap-gutter-lg py-gutter-xs">
          <!-- Contextual Top Bar -->
          <div class="flex items-center justify-between gap-gutter-md">
            <button type="button" onclick="showScreen('screen-menu')" class="${backBtnCls}">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              <span class="font-label text-label-md">Back to Menu</span>
            </button>

            <span role="status" class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              <span class="font-label text-label-md">Coordinator / Staff</span>
            </span>
          </div>

          <div>
            <h1 class="font-headline text-headline-lg text-light-on-surface">Create Event</h1>
          </div>

          <!-- Event Creation Form Card -->
          <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
            <label class="flex flex-col gap-gutter-xs w-full">
              <span class="font-label text-label-md text-light-on-surface">Event Name <span class="text-light-error">*</span></span>
              <input type="text" id="ev-name" maxlength="120" placeholder="Tech Symposium 2026" class="${fieldCls}">
            </label>

            <label class="inline-flex items-center gap-gutter-sm cursor-pointer select-none w-fit">
              <input
                type="checkbox"
                id="ev-single-day"
                checked
                onchange="toggleSingleDayEvent(this.checked)"
                class="w-4 h-4 rounded-sm border-light-outline text-light-primary-container focus:ring-light-primary cursor-pointer"
              >
              <span class="font-label text-label-lg text-light-on-surface">Single-day event</span>
            </label>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div id="ev-start-date-wrap" class="sm:col-span-2 flex flex-col gap-gutter-xs">
                <label for="ev-date" id="ev-date-label" class="font-label text-label-md text-light-on-surface">
                  Start Date <span class="text-light-error">*</span>
                </label>
                <input
                  type="date"
                  id="ev-date"
                  onchange="handleStartDateChange(this.value)"
                  class="${fieldCls} tabular-nums"
                >
              </div>

              <div id="ev-end-date-wrap" class="hidden flex-col gap-gutter-xs">
                <label for="ev-end-date" class="font-label text-label-md text-light-on-surface">
                  End Date <span class="text-light-error">*</span>
                </label>
                <input
                  type="date"
                  id="ev-end-date"
                  class="${fieldCls} tabular-nums"
                >
              </div>
            </div>

            <!-- Start Time & End Time -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div class="flex flex-col gap-gutter-xs">
                <label for="ev-start-hour" class="font-label text-label-md text-light-on-surface">
                  Start Time <span class="text-light-error">*</span>
                </label>
                <input type="hidden" id="ev-time" value="09:00 AM">
                <div class="flex items-center gap-gutter-xs rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs min-h-11 focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                  <select
                    id="ev-start-hour"
                    aria-label="Start Hour"
                    onchange="syncTimePickerValue('start')"
                    class="border-0 bg-transparent font-body text-body-md text-light-on-surface tabular-nums focus:ring-0 py-0 pl-1 pr-6 cursor-pointer"
                  >
                    ${buildHourOptions(9)}
                  </select>
                  <span class="text-light-on-surface-variant select-none">:</span>
                  <select
                    id="ev-start-min"
                    aria-label="Start Minute"
                    onchange="syncTimePickerValue('start')"
                    class="border-0 bg-transparent font-body text-body-md text-light-on-surface tabular-nums focus:ring-0 py-0 pl-1 pr-6 cursor-pointer"
                  >
                    ${buildMinuteOptions(0)}
                  </select>
                  <div class="ml-auto inline-flex rounded-full bg-light-surface-container p-gutter-xs">
                    <button
                      type="button"
                      id="ev-start-am"
                      onclick="setTimePeriod('start', 'AM')"
                      class="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                    >
                      AM
                    </button>
                    <button
                      type="button"
                      id="ev-start-pm"
                      onclick="setTimePeriod('start', 'PM')"
                      class="px-gutter-sm py-gutter-xs rounded-full text-light-on-surface-variant font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                    >
                      PM
                    </button>
                  </div>
                </div>
              </div>

              <div class="flex flex-col gap-gutter-xs">
                <label for="ev-end-hour" class="font-label text-label-md text-light-on-surface">
                  End Time <span class="text-light-error">*</span>
                </label>
                <input type="hidden" id="ev-end-time" value="11:00 AM">
                <div class="flex items-center gap-gutter-xs rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs min-h-11 focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                  <select
                    id="ev-end-hour"
                    aria-label="End Hour"
                    onchange="syncTimePickerValue('end')"
                    class="border-0 bg-transparent font-body text-body-md text-light-on-surface tabular-nums focus:ring-0 py-0 pl-1 pr-6 cursor-pointer"
                  >
                    ${buildHourOptions(11)}
                  </select>
                  <span class="text-light-on-surface-variant select-none">:</span>
                  <select
                    id="ev-end-min"
                    aria-label="End Minute"
                    onchange="syncTimePickerValue('end')"
                    class="border-0 bg-transparent font-body text-body-md text-light-on-surface tabular-nums focus:ring-0 py-0 pl-1 pr-6 cursor-pointer"
                  >
                    ${buildMinuteOptions(0)}
                  </select>
                  <div class="ml-auto inline-flex rounded-full bg-light-surface-container p-gutter-xs">
                    <button
                      type="button"
                      id="ev-end-am"
                      onclick="setTimePeriod('end', 'AM')"
                      class="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                    >
                      AM
                    </button>
                    <button
                      type="button"
                      id="ev-end-pm"
                      onclick="setTimePeriod('end', 'PM')"
                      class="px-gutter-sm py-gutter-xs rounded-full text-light-on-surface-variant font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                    >
                      PM
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Venue & Organization -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label class="flex flex-col gap-gutter-xs">
                <span class="font-label text-label-md text-light-on-surface">Venue (optional)</span>
                <input type="text" id="ev-venue" maxlength="120" placeholder="Auditorium B" class="${fieldCls}">
              </label>

              <label class="flex flex-col gap-gutter-xs">
                <span class="font-label text-label-md text-light-on-surface">Organization / Club (optional)</span>
                <input type="text" id="ev-org" maxlength="120" placeholder="ACM Student Chapter" class="${fieldCls}">
              </label>
            </div>

            <!-- Event Password -->
            <div class="flex flex-col gap-gutter-xs">
              <label for="ev-pass" class="font-label text-label-md text-light-on-surface">
                Event Password <span class="text-light-error">*</span>
              </label>
              <div class="relative flex items-center">
                <input
                  type="password"
                  id="ev-pass"
                  placeholder="Min. 4 characters"
                  onkeydown="if(event.key==='Enter') createNewEvent()"
                  class="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant pl-gutter-md pr-12 py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
                >
                <button
                  type="button"
                  onclick="togglePwd('ev-pass', this)"
                  aria-label="Toggle event password visibility"
                  class="absolute right-1 inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
                </button>
              </div>
            </div>

            <!-- Submit Action -->
            <div class="pt-gutter-xs">
              <button type="button" id="btn-create-event" onclick="createNewEvent()" class="${primaryBtnCls}">
                Create Event
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Event Created Screen -->
      <section id="screen-event-created" class="screen hidden flex-1 flex-col">
        <div class="max-w-xl mx-auto w-full flex flex-col gap-gutter-lg py-gutter-md">
          <div class="text-center">
            <div class="w-12 h-12 rounded-full bg-success-container text-on-success-container inline-flex items-center justify-center mb-gutter-sm">
              <span class="material-symbols-outlined text-[24px]" aria-hidden="true">check_circle</span>
            </div>
            <h1 class="font-headline text-headline-lg text-light-on-surface">Event Created</h1>
          </div>

          <div class="bg-light-secondary-container/35 border border-dashed border-light-primary rounded-xl p-gutter-lg text-center">
            <p class="font-label text-label-md text-light-primary uppercase tracking-wider mb-gutter-xs">Event ID</p>
            <div id="display-event-id" class="font-mono text-display-md text-light-on-surface tracking-widest">EV0000</div>
          </div>

          <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
            <div>
              <p class="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Event Name</p>
              <div id="display-event-name" class="font-headline text-title-lg text-light-on-surface mt-0.5 break-words"></div>
            </div>
            <div class="pt-gutter-sm border-t border-light-outline-variant">
              <p class="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Schedule</p>
              <div id="display-event-dt" class="font-body text-body-md text-light-primary font-medium mt-0.5 tabular-nums"></div>
            </div>
          </div>

          <div id="display-email-confirmation" class="bg-success-container border border-success/30 rounded-lg py-gutter-sm px-gutter-md font-body text-body-sm text-on-success-container">
            Confirmation email sent to <strong id="display-creator-email" class="font-semibold"></strong>.
          </div>

          <div class="flex flex-col gap-gutter-sm">
            <button type="button" onclick="enterAttendance()" class="${primaryBtnCls}">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">fact_check</span>
              <span>Open Event Session</span>
            </button>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <button type="button" onclick="copyEventId()" class="${secondaryBtnCls}">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">content_copy</span>
                <span>Copy Event ID</span>
              </button>
              <button type="button" onclick="showScreen('screen-menu')" class="${secondaryBtnCls}">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
                <span>Back to Menu</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Join Event Screen (Coordinator) -->
      <section id="screen-join" class="screen hidden flex-1 flex-col">
        <div class="max-w-2xl mx-auto w-full flex flex-col gap-gutter-lg py-gutter-xs">
          <div class="flex items-center justify-between gap-gutter-md">
            <button type="button" onclick="showScreen('screen-menu')" class="${backBtnCls}">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              <span class="font-label text-label-md">Back to Menu</span>
            </button>
            <span role="status" class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              <span class="font-label text-label-md">Coordinator / Staff</span>
            </span>
          </div>

          <div>
            <h1 class="font-headline text-headline-lg text-light-on-surface">Join Event</h1>
          </div>

          <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
            <div class="flex flex-col gap-gutter-xs">
              <label for="join-id" class="font-label text-label-md text-light-on-surface">Event ID</label>
              <input
                type="text"
                id="join-id"
                placeholder="e.g. EV2405"
                oninput="this.value=this.value.toUpperCase()"
                onkeydown="if(event.key==='Enter') joinEvent()"
                class="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm min-h-11 font-mono text-mono-md text-light-on-surface uppercase tracking-wider placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
              >
            </div>

            <div class="flex flex-col gap-gutter-xs">
              <div class="flex items-center justify-between">
                <label for="join-pass" class="font-label text-label-md text-light-on-surface">Event Password</label>
                <button
                  type="button"
                  id="btn-forgot-event-pwd"
                  onclick="openForgotEventPasswordModal()"
                  class="bg-transparent border-0 text-light-primary font-label text-label-md cursor-pointer p-0 hover:underline"
                >
                  Forgot event password?
                </button>
              </div>
              <div class="relative flex items-center">
                <input
                  type="password"
                  id="join-pass"
                  placeholder="Enter event password"
                  onkeydown="if(event.key==='Enter') joinEvent()"
                  class="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant pl-gutter-md pr-12 py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
                >
                <button
                  type="button"
                  onclick="togglePwd('join-pass', this)"
                  aria-label="Toggle password visibility"
                  class="absolute right-1 inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
                </button>
              </div>
            </div>

            <button type="button" id="btn-join-event" onclick="joinEvent()" class="${primaryBtnCls}">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">login</span>
              <span>Join Event</span>
            </button>
          </div>

          <div class="flex flex-col gap-gutter-md">
            <div class="flex items-center justify-between">
              <h2 class="font-headline text-headline-md text-light-on-surface">Recent Events</h2>
            </div>
            <div id="recent-events-list" class="flex flex-col gap-gutter-sm"></div>
          </div>
        </div>
      </section>

      <!-- Student Portal Events Screen -->
      <section id="screen-student-events" class="screen hidden flex-1 flex-col">
        <div class="max-w-2xl mx-auto w-full flex flex-col gap-gutter-lg py-gutter-xs">
          <div class="flex items-center justify-between gap-gutter-md">
            <button type="button" onclick="switchRoleScreen()" class="${backBtnCls}">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              <span class="font-label text-label-md">Portal Menu</span>
            </button>
            <span role="status" class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              <span class="font-label text-label-md">Student Portal</span>
            </span>
          </div>

          <div>
            <h1 class="font-headline text-headline-lg text-light-on-surface">Check Event Attendance</h1>
          </div>

          <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
            <div class="flex flex-col gap-gutter-xs">
              <label for="student-join-id" class="font-label text-label-md text-light-on-surface">Event ID</label>
              <input
                type="text"
                id="student-join-id"
                placeholder="e.g. EV2405"
                maxlength="20"
                oninput="this.value=this.value.toUpperCase()"
                onkeydown="if(event.key==='Enter') joinEventAsStudent()"
                class="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm min-h-11 font-mono text-mono-md text-light-on-surface uppercase tracking-wider placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
              >
            </div>

            <button type="button" id="btn-student-view-event" onclick="joinEventAsStudent()" class="${primaryBtnCls}">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
              <span>View Attendance List</span>
            </button>
          </div>

          <div class="flex flex-col gap-gutter-md">
            <div class="flex items-center justify-between gap-gutter-sm">
              <h2 class="font-headline text-headline-md text-light-on-surface">Active &amp; Upcoming Events</h2>
              <span id="student-events-count" class="font-label text-label-md text-light-on-surface-variant tabular-nums shrink-0">0 sessions</span>
            </div>
            <div id="student-recent-events-list" class="flex flex-col gap-gutter-sm"></div>
          </div>
        </div>
      </section>

      <!-- Closed Events Screen -->
      <section id="screen-closed-events" class="screen hidden flex-1 flex-col gap-gutter-lg">
        <div class="flex flex-col gap-gutter-md pt-gutter-xs">
          <div class="flex items-center justify-between gap-gutter-sm">
            <button type="button" onclick="switchRoleScreen()" class="${backBtnCls}">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              <span class="font-label text-label-md">Portal Menu</span>
            </button>
            <span id="closed-events-count" class="font-label text-label-md text-light-on-surface-variant tabular-nums shrink-0">0 sessions</span>
          </div>
          <h1 class="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">Closed Events</h1>
        </div>

        <div id="closed-events-list" class="flex flex-col gap-gutter-sm">
          <div class="col-span-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
            No closed events yet
          </div>
        </div>
      </section>
    `;
  }

  let startPeriodState = 'AM';
  let endPeriodState = 'AM';

  function toggleSingleDayEvent(isSingleDay) {
    const singleDay = Boolean(isSingleDay);
    const startWrap = document.getElementById('ev-start-date-wrap');
    const endWrap = document.getElementById('ev-end-date-wrap');
    const startDateInput = document.getElementById('ev-date');
    const endDateInput = document.getElementById('ev-end-date');

    if (singleDay) {
      if (endWrap) {
        endWrap.classList.add('hidden');
        endWrap.classList.remove('flex');
      }
      if (startWrap) startWrap.className = 'sm:col-span-2 flex flex-col gap-gutter-xs';
      if (endDateInput && startDateInput) {
        endDateInput.value = startDateInput.value;
      }
    } else {
      if (endWrap) {
        endWrap.classList.remove('hidden');
        endWrap.classList.add('flex');
      }
      if (startWrap) startWrap.className = 'flex flex-col gap-gutter-xs';
      if (endDateInput && startDateInput) {
        endDateInput.min = startDateInput.value || '';
        if (!endDateInput.value || endDateInput.value < startDateInput.value) {
          endDateInput.value = startDateInput.value;
        }
      }
    }
  }

  function handleStartDateChange(newStartDate) {
    const singleDayCheckbox = document.getElementById('ev-single-day');
    const endDateInput = document.getElementById('ev-end-date');
    if (!endDateInput) return;

    endDateInput.min = newStartDate || '';
    if (!singleDayCheckbox || singleDayCheckbox.checked) {
      endDateInput.value = newStartDate;
    } else if (endDateInput.value && endDateInput.value < newStartDate) {
      endDateInput.value = newStartDate;
    }
  }

  function setTimePeriod(which, period) {
    const normalized = period === 'PM' ? 'PM' : 'AM';
    if (which === 'start') {
      startPeriodState = normalized;
    } else {
      endPeriodState = normalized;
    }

    const amBtn = document.getElementById(`ev-${which}-am`);
    const pmBtn = document.getElementById(`ev-${which}-pm`);
    const activeCls =
      'px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer';
    const inactiveCls =
      'px-gutter-sm py-gutter-xs rounded-full text-light-on-surface-variant font-label text-label-sm transition-colors duration-state-change cursor-pointer';

    if (amBtn && pmBtn) {
      amBtn.className = normalized === 'AM' ? activeCls : inactiveCls;
      pmBtn.className = normalized === 'PM' ? activeCls : inactiveCls;
    }
    syncTimePickerValue(which);
  }

  function syncTimePickerValue(which) {
    const hourEl = document.getElementById(`ev-${which}-hour`);
    const minEl = document.getElementById(`ev-${which}-min`);
    const hiddenEl = document.getElementById(which === 'start' ? 'ev-time' : 'ev-end-time');
    if (!hourEl || !minEl || !hiddenEl) return;

    const hr = String(hourEl.value || '09').padStart(2, '0');
    const mn = String(minEl.value || '00').padStart(2, '0');
    const period = which === 'start' ? startPeriodState : endPeriodState;
    hiddenEl.value = `${hr}:${mn} ${period}`;
  }

  function applyTimeToPickerUI(which, rawTimeStr) {
    const { parseTimeString } = AttendX.Utils.Sanitizer;
    const parsed = parseTimeString(rawTimeStr);
    if (!parsed) return;

    const hourEl = document.getElementById(`ev-${which}-hour`);
    const minEl = document.getElementById(`ev-${which}-min`);
    if (hourEl) hourEl.value = String(parsed.hours12).padStart(2, '0');
    if (minEl) minEl.value = String(parsed.minutes).padStart(2, '0');
    setTimePeriod(which, parsed.period);
  }

  async function fetchRecentEvents() {
    const { Supabase, EventService } = AttendX.Backend;
    if (!Supabase.isConfigured()) return;

    const { data, error } = await EventService.fetchRecentEvents(25);
    if (!error && data) {
      AttendX.State.events = data;
      renderRecentEvents();
      renderStudentRecentEvents();
      renderPortalOverviewEvents();
      renderClosedEvents();
    }
  }

  function formatEventScheduleSnippet(ev) {
    const { escapeHtml, formatTime12h } = AttendX.Utils.Sanitizer;
    const safeStartDate = escapeHtml(ev.date || '');
    const safeEndDate = escapeHtml(ev.end_date || ev.date || '');
    const start12 = ev.time ? formatTime12h(ev.time) : '';
    const end12 = ev.end_time ? formatTime12h(ev.end_time) : '';

    if (safeEndDate && safeEndDate !== safeStartDate) {
      return `${safeStartDate} (${escapeHtml(start12)}) – ${safeEndDate} (${escapeHtml(end12)})`;
    }
    if (start12 && end12 && end12 !== '-') {
      return `${safeStartDate} · ${escapeHtml(start12)} – ${escapeHtml(end12)}`;
    }
    if (start12 && start12 !== '-') {
      return `${safeStartDate} · ${escapeHtml(start12)}`;
    }
    return safeStartDate;
  }

  function buildEventStatusBadgeHtml(expired) {
    if (expired) {
      return `<span role="status" class="inline-flex items-center px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm leading-none whitespace-nowrap shrink-0">Closed</span>`;
    }
    return `<span role="status" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container leading-none whitespace-nowrap shrink-0"><span class="w-2 h-2 rounded-full bg-success shrink-0" aria-hidden="true"></span><span class="font-label text-label-sm">Live Session</span></span>`;
  }

  function renderPortalOverviewEvents() {
    const events = AttendX.State.events || [];
    const { escapeHtml } = AttendX.Utils.Sanitizer;
    const { isEventExpired } = AttendX.Backend.EventService;
    const activeEvents = events.filter(ev => !isEventExpired(ev));

    const targets = [
      { listId: 'portal-recent-events-list', countId: 'portal-events-count', mode: 'portal' },
      { listId: 'coordinator-recent-events-list', countId: 'coordinator-events-count', mode: 'coordinator' }
    ];

    targets.forEach(({ listId, countId, mode }) => {
      const container = document.getElementById(listId);
      const countEl = document.getElementById(countId);
      if (countEl) {
        countEl.textContent = `${activeEvents.length} ${activeEvents.length === 1 ? 'session' : 'sessions'}`;
      }
      if (!container) return;

      if (activeEvents.length === 0) {
        container.innerHTML =
          '<div class="col-span-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">No active or upcoming events right now.</div>';
        return;
      }

      container.innerHTML = activeEvents
        .map(ev => {
          const safeId = escapeHtml(ev.id);
          const safeName = escapeHtml(ev.name);
          const scheduleStr = formatEventScheduleSnippet(ev);
          const safeVenue = ev.venue ? ' · ' + escapeHtml(ev.venue) : '';
          const statusBadge = buildEventStatusBadgeHtml(false);

          return `
            <button
              type="button"
              data-overview-event-id="${safeId}"
              data-overview-mode="${mode}"
              class="portal-overview-event-card group w-full text-left bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-lowest rounded-xl p-4 sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-gutter-md transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <div class="flex flex-col gap-1.5 min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2 sm:justify-start sm:items-center sm:flex-wrap">
                  <h3 class="font-title text-title-md text-light-on-surface break-words min-w-0">${safeName}</h3>
                  <span class="sm:hidden inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary shrink-0">
                    <span class="font-mono text-mono-sm">${safeId}</span>
                  </span>
                  <span class="hidden sm:inline-flex">${statusBadge}</span>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="sm:hidden inline-flex">${statusBadge}</span>
                  <p class="font-body text-body-sm text-light-on-surface-variant tabular-nums break-words leading-snug">${scheduleStr}${safeVenue}</p>
                </div>
              </div>
              <span class="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary shrink-0">
                <span class="font-mono text-mono-sm">${safeId}</span>
              </span>
            </button>
          `;
        })
        .join('');

      container.querySelectorAll('.portal-overview-event-card').forEach(btn => {
        btn.addEventListener('click', () => {
          const evId = btn.getAttribute('data-overview-event-id');
          if (!evId) return;
          if (!AttendX.Backend.SecurityConfig.isCoordinator() && AttendX.State.user) {
            AttendX.Backend.SecurityConfig.setSessionRole('coordinator', AttendX.State.user.id);
          }
          AttendX.App.showScreen('screen-join');
          quickJoin(evId);
        });
      });
    });
  }

  async function exportClosedEventZip(eventId, btnEl, evt) {
    if (evt && typeof evt.stopPropagation === 'function') {
      evt.stopPropagation();
    }
    const { AttendanceService, EventService } = AttendX.Backend;
    const { exportBranchWiseExcel } = AttendX.Utils.Exporter;
    const { toast } = AttendX.Components.Toast;

    const targetEv =
      (AttendX.State.events || []).find(ev => ev.id === eventId) ||
      (await EventService.getPublicEventById(eventId)).event;

    if (!targetEv) {
      toast('Event not found.', 'error');
      return;
    }

    const origHtml = btnEl ? btnEl.innerHTML : '';
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = 'Exporting...';
    }

    try {
      const { data, error } = await AttendanceService.fetchByEvent(targetEv.id);
      if (error) {
        toast('Could not load attendance records for export.', 'error');
        return;
      }
      await exportBranchWiseExcel(data || [], targetEv, toast);
    } catch (_e) {
      toast('Error exporting attendance ZIP.', 'error');
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.innerHTML = origHtml;
      }
    }
  }

  function renderClosedEvents() {
    const container = document.getElementById('closed-events-list');
    const countEl = document.getElementById('closed-events-count');
    const events = AttendX.State.events || [];
    const { escapeHtml } = AttendX.Utils.Sanitizer;
    const { isEventExpired } = AttendX.Backend.EventService;
    const closedEvents = events.filter(ev => isEventExpired(ev));

    if (countEl) {
      countEl.textContent = `${closedEvents.length} ${closedEvents.length === 1 ? 'session' : 'sessions'}`;
    }
    if (!container) return;

    if (closedEvents.length === 0) {
      container.innerHTML =
        '<div class="col-span-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">No closed events yet</div>';
      return;
    }

    container.innerHTML = closedEvents
      .map(ev => {
        const safeId = escapeHtml(ev.id);
        const safeName = escapeHtml(ev.name);
        const scheduleStr = formatEventScheduleSnippet(ev);
        const safeVenue = ev.venue ? ' · ' + escapeHtml(ev.venue) : '';
        const statusBadge = buildEventStatusBadgeHtml(true);

        return `
          <div
            data-closed-event-id="${safeId}"
            role="button"
            tabindex="0"
            class="closed-event-card group w-full text-left bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-lowest rounded-lg p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <div class="flex flex-col gap-1.5 min-w-0 flex-1">
              <div class="flex items-center gap-gutter-sm flex-wrap">
                <h3 class="font-title text-title-md text-light-on-surface break-words">${safeName}</h3>
                ${statusBadge}
              </div>
              <p class="font-body text-body-sm text-light-on-surface-variant tabular-nums break-words leading-snug">${scheduleStr}${safeVenue}</p>
            </div>
            <div class="self-start sm:self-center flex items-center gap-gutter-sm shrink-0">
              <span class="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary">
                <span class="font-mono text-mono-sm">${safeId}</span>
              </span>
              <button
                type="button"
                data-export-closed-id="${safeId}"
                onclick="exportClosedEventZip('${safeId}', this, event)"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">download</span>
                <span>Export</span>
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('.closed-event-card').forEach(card => {
      const openCard = () => {
        const evId = card.getAttribute('data-closed-event-id');
        if (!evId) return;
        const { SecurityConfig } = AttendX.Backend;
        if (SecurityConfig.isCoordinator()) {
          AttendX.App.showScreen('screen-join');
          quickJoin(evId);
        } else {
          if (!SecurityConfig.isStudent() && AttendX.State.user) {
            SecurityConfig.setSessionRole('student', AttendX.State.user.id);
          }
          joinEventAsStudent(evId);
        }
      };
      card.addEventListener('click', openCard);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCard();
        }
      });
    });
  }

  function renderRecentEvents() {
    const container = document.getElementById('recent-events-list');
    if (!container) return;

    const events = AttendX.State.events || [];
    const { escapeHtml } = AttendX.Utils.Sanitizer;
    const { isEventExpired } = AttendX.Backend.EventService;
    const activeEvents = events.filter(ev => !isEventExpired(ev));

    if (activeEvents.length === 0) {
      container.innerHTML =
        '<p class="font-body text-body-md text-light-on-surface-variant text-center p-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-lg">No active events found</p>';
      return;
    }

    container.innerHTML = activeEvents
      .map(ev => {
        const safeId = escapeHtml(ev.id);
        const safeName = escapeHtml(ev.name);
        const scheduleStr = formatEventScheduleSnippet(ev);
        const statusBadge = buildEventStatusBadgeHtml(false);
        return `
          <button
            type="button"
            data-event-id="${safeId}"
            class="recent-event-item w-full text-left flex flex-col sm:flex-row sm:items-center justify-between py-gutter-md px-gutter-md sm:px-gutter-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-lowest rounded-lg gap-gutter-sm sm:gap-gutter-md transition-colors duration-state-change ease-state-change cursor-pointer animate-slide-in"
          >
            <div class="min-w-0 flex-1 flex flex-col gap-1.5">
              <div class="flex items-center gap-gutter-sm flex-wrap">
                <span class="font-title text-title-md text-light-on-surface break-words">${safeName}</span>
                ${statusBadge}
              </div>
              <div class="font-body text-body-sm text-light-on-surface-variant tabular-nums break-words leading-snug">${scheduleStr}</div>
            </div>
            <span class="self-start sm:self-center inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-mono text-mono-sm shrink-0">
              ${safeId}
            </span>
          </button>
        `;
      })
      .join('');

    container.querySelectorAll('.recent-event-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const evId = btn.getAttribute('data-event-id');
        if (evId) quickJoin(evId);
      });
    });
  }

  function renderStudentRecentEvents() {
    const container = document.getElementById('student-recent-events-list');
    const countEl = document.getElementById('student-events-count');
    const events = AttendX.State.events || [];
    const { escapeHtml } = AttendX.Utils.Sanitizer;
    const { isEventExpired } = AttendX.Backend.EventService;
    const activeEvents = events.filter(ev => !isEventExpired(ev));

    if (countEl) {
      countEl.textContent = `${activeEvents.length} ${activeEvents.length === 1 ? 'session' : 'sessions'}`;
    }
    if (!container) return;

    if (activeEvents.length === 0) {
      container.innerHTML =
        '<p class="font-body text-body-md text-light-on-surface-variant text-center p-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-lg">No active or upcoming events right now.</p>';
      return;
    }

    container.innerHTML = activeEvents
      .map(ev => {
        const safeId = escapeHtml(ev.id);
        const safeName = escapeHtml(ev.name);
        const scheduleStr = formatEventScheduleSnippet(ev);
        const safeVenue = ev.venue ? ' · ' + escapeHtml(ev.venue) : '';
        const statusBadge = buildEventStatusBadgeHtml(false);
        return `
          <button
            type="button"
            data-student-event-id="${safeId}"
            class="student-recent-event-item w-full text-left flex flex-col sm:flex-row sm:items-center justify-between py-gutter-md px-gutter-md sm:px-gutter-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-lowest rounded-lg gap-gutter-sm sm:gap-gutter-md transition-colors duration-state-change ease-state-change cursor-pointer animate-slide-in"
          >
            <div class="min-w-0 flex-1 flex flex-col gap-1.5">
              <div class="flex items-center gap-gutter-sm flex-wrap">
                <span class="font-title text-title-md text-light-on-surface break-words">${safeName}</span>
                ${statusBadge}
              </div>
              <div class="font-body text-body-sm text-light-on-surface-variant tabular-nums break-words leading-snug">${scheduleStr}${safeVenue}</div>
            </div>
            <span class="self-start sm:self-center inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-mono text-mono-sm shrink-0">
              ${safeId}
            </span>
          </button>
        `;
      })
      .join('');

    container.querySelectorAll('.student-recent-event-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const evId = btn.getAttribute('data-student-event-id');
        if (evId) {
          const idInput = document.getElementById('student-join-id');
          if (idInput) idInput.value = evId;
          joinEventAsStudent(evId);
        }
      });
    });
  }

  async function createNewEvent() {
    if (isCreatingEvent) return;
    const { Supabase, EventService, SecurityConfig } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const { formatEventDateTime, escapeHtml } = AttendX.Utils.Sanitizer;
    const state = AttendX.State;

    if (!SecurityConfig.isCoordinator()) {
      toast('Access denied: Student accounts cannot create events.', 'error');
      return;
    }

    if (!Supabase.isConfigured()) {
      toast('Service configuration missing. Check config.js.', 'error');
      return;
    }

    const name = document.getElementById('ev-name')?.value.trim() || '';
    const date = document.getElementById('ev-date')?.value || '';
    const singleDayEl = document.getElementById('ev-single-day');
    const isSingleDay = singleDayEl ? Boolean(singleDayEl.checked) : true;
    const endDate = isSingleDay
      ? date
      : (document.getElementById('ev-end-date')?.value || '');
    const time = document.getElementById('ev-time')?.value.trim() || '';
    const endTime = document.getElementById('ev-end-time')?.value.trim() || '';
    const venue = document.getElementById('ev-venue')?.value.trim() || null;
    const org = document.getElementById('ev-org')?.value.trim() || null;
    const pass = document.getElementById('ev-pass')?.value || '';

    if (!name || !date || (!isSingleDay && !endDate) || !time || !endTime || !pass) {
      toast('Fill in all required fields', 'error');
      return;
    }

    const scheduleCheck = EventService.validateEventSchedule({
      date,
      endDate,
      isSingleDay,
      startTimeRaw: time,
      endTimeRaw: endTime,
      checkNotPast: true
    });

    if (!scheduleCheck.valid) {
      toast(scheduleCheck.error, 'error');
      return;
    }

    if (pass.length < 4) {
      toast('Event password must be at least 4 characters', 'error');
      return;
    }

    const btn = document.getElementById('btn-create-event');
    isCreatingEvent = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Creating...';
    }

    try {
      const { data, emailResult, error } = await EventService.createEvent({
        name,
        date: scheduleCheck.date,
        endDate: scheduleCheck.endDate,
        isSingleDay: scheduleCheck.isSingleDay,
        time: scheduleCheck.startTime24,
        endTime: scheduleCheck.endTime24,
        venue,
        organization: org,
        password: pass,
        createdBy: state.user?.name,
        creatorEmail: state.user?.email
      });

      if (error || !data) {
        toast(error?.message || 'Unable to create event right now. Please try again.', 'error');
        return;
      }

      state.currentEvent = data;
      state.events = [data, ...(state.events || []).filter(e => e.id !== data.id)];
      state.attendance = [];
      state.editAuthorized = true;
      state.pendingDeleteId = null;
      state.pendingDeleteRoll = null;
      state.pendingBulkDelete = false;

      document.getElementById('display-event-id').textContent = data.id;
      document.getElementById('display-event-name').textContent = data.name;
      document.getElementById('display-event-dt').textContent = formatEventDateTime(
        data.date,
        data.time,
        data.end_time,
        data.end_date,
        data.is_single_day
      );

      const emailBox = document.getElementById('display-email-confirmation');
      const targetEmail = escapeHtml(data.creator_email || state.user?.email || 'your registered email');
      if (emailBox) {
        if (emailResult && emailResult.sent) {
          emailBox.className = 'bg-success-bg border border-theme rounded-xl py-3 px-4 mb-5 text-[0.8rem] text-success leading-relaxed';
          emailBox.innerHTML = `Confirmation email sent to <strong id="display-creator-email" class="font-semibold">${targetEmail}</strong>.`;
        } else {
          emailBox.className = 'bg-warning-bg border border-theme rounded-xl py-3 px-4 mb-5 text-[0.8rem] text-warning leading-relaxed';
          emailBox.innerHTML = `Event saved (<strong id="display-creator-email" class="font-semibold">${targetEmail}</strong>). Email delivery notice: ${escapeHtml(emailResult?.error || 'Check email provider configuration.')}`;
        }
      }

      document.getElementById('ev-pass').value = '';

      AttendX.App.showScreen('screen-event-created');
      if (emailResult && !emailResult.sent && emailResult.error) {
        toast('Event created, but email failed: ' + emailResult.error, 'error');
      } else {
        toast('Event created!', 'success');
      }
    } finally {
      isCreatingEvent = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Create Event';
      }
    }
  }

  function copyEventId() {
    const { toast } = AttendX.Components.Toast;
    const idText = AttendX.State.currentEvent?.id || '';
    if (!idText) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(idText).catch(() => {});
    }
    toast('Event ID copied!', 'info');
  }

  async function joinEvent() {
    if (isJoiningEvent) return;
    const { Supabase, EventService, AttendanceService, SecurityConfig } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const state = AttendX.State;

    if (!SecurityConfig.isCoordinator()) {
      toast('Access denied: Please use Student Portal for view-only access.', 'error');
      return;
    }

    if (!Supabase.isConfigured()) {
      toast('Service configuration missing. Check config.js.', 'error');
      return;
    }

    const id = document.getElementById('join-id')?.value.trim().toUpperCase() || '';
    const pass = document.getElementById('join-pass')?.value || '';

    if (!id || !pass) {
      toast('Enter both Event ID and Event Password', 'error');
      return;
    }

    const btn = document.getElementById('btn-join-event');
    isJoiningEvent = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Verifying...';
    }

    try {
      const { event: ev, error } = await EventService.verifyAndGetEvent(id, pass);
      if (error || !ev) {
        toast(error || 'Unable to join event', 'error');
        return;
      }

      state.currentEvent = ev;
      state.editAuthorized = false;
      state.pendingDeleteId = null;
      state.pendingDeleteRoll = null;
      state.pendingBulkDelete = false;
      state.studentSearchQuery = '';

      const { data: attList } = await AttendanceService.fetchByEvent(ev.id);
      state.attendance = attList;

      document.getElementById('join-pass').value = '';
      AttendX.Pages.Attendance.enterAttendance();
      toast('Joined ' + ev.name, 'success');
    } finally {
      isJoiningEvent = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Join Event';
      }
    }
  }

  async function joinEventAsStudent(explicitId) {
    if (isStudentLoadingEvent) return;
    const { Supabase, EventService, AttendanceService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const state = AttendX.State;

    if (!Supabase.isConfigured()) {
      toast('Service configuration missing. Check config.js.', 'error');
      return;
    }

    const idInput = document.getElementById('student-join-id');
    const rawId = explicitId || (idInput ? idInput.value : '');
    const cleanId = String(rawId || '').trim().toUpperCase();

    if (!cleanId) {
      toast('Enter an Event ID or select an event from the list below', 'error');
      return;
    }

    const btn = document.getElementById('btn-student-view-event');
    isStudentLoadingEvent = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Loading Attendance...';
    }

    try {
      const { event: ev, error } = await EventService.getPublicEventById(cleanId);
      if (error || !ev) {
        toast(error || 'Event not found', 'error');
        return;
      }

      state.currentEvent = ev;
      state.editAuthorized = false;
      state.pendingDeleteId = null;
      state.pendingDeleteRoll = null;
      state.pendingBulkDelete = false;
      state.studentSearchQuery = '';

      const { data: attList } = await AttendanceService.fetchByEvent(ev.id);
      state.attendance = attList;

      AttendX.Pages.Attendance.enterAttendance();
      toast('Viewing ' + ev.name, 'info');
    } finally {
      isStudentLoadingEvent = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'View Attendance List';
      }
    }
  }

  function quickJoin(id) {
    const { toast } = AttendX.Components.Toast;
    const ev = (AttendX.State.events || []).find(e => e.id === id);
    if (!ev) return;
    document.getElementById('join-id').value = ev.id;
    document.getElementById('join-pass').value = '';
    document.getElementById('join-pass').focus();
    toast(`Please enter password for ${ev.name}`, 'info');
  }

  function openForgotEventPasswordModal(prefillEventId) {
    const joinIdVal = prefillEventId || document.getElementById('join-id')?.value.trim().toUpperCase() || '';
    const input = document.getElementById('forgot-ev-id-input');
    const emailInput = document.getElementById('forgot-ev-email-input');
    const statusBox = document.getElementById('forgot-ev-status-box');

    if (input) input.value = joinIdVal;
    if (emailInput) emailInput.value = '';
    if (statusBox) {
      statusBox.className = 'hidden';
      statusBox.innerHTML = '';
    }

    AttendX.Components.Modals.closeModal('modal-edit-auth');
    AttendX.Components.Modals.openModal('modal-forgot-event-password');
  }

  async function submitForgotEventPassword() {
    if (isSubmittingForgotPwd) return;
    const { EventService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const { escapeHtml } = AttendX.Utils.Sanitizer;

    const input = document.getElementById('forgot-ev-id-input');
    const emailInput = document.getElementById('forgot-ev-email-input');
    const statusBox = document.getElementById('forgot-ev-status-box');
    const btn = document.getElementById('btn-submit-forgot-ev-pwd');
    const rawId = input ? input.value.trim().toUpperCase() : '';
    const rawEmail = emailInput ? emailInput.value.trim().toLowerCase() : '';

    if (!rawId) {
      toast('Please enter the Event ID', 'error');
      return;
    }

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      toast('Please enter a valid creator email address', 'error');
      return;
    }

    isSubmittingForgotPwd = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Sending...';
    }

    try {
      const res = await EventService.requestEventPasswordReset(rawId, rawEmail);
      if (!res.success) {
        if (statusBox) {
          statusBox.className = 'mb-4 py-3 px-3.5 rounded-xl text-[0.8rem] leading-relaxed border border-theme bg-danger-bg text-danger';
          statusBox.textContent = res.error || 'Unable to process password request.';
        }
        toast(res.error || 'Unable to process password request', 'error');
        return;
      }

      if (res.emailSent === false && res.emailError) {
        if (statusBox) {
          statusBox.className = 'mb-4 py-3 px-3.5 rounded-xl text-[0.8rem] leading-relaxed border border-theme bg-warning-bg text-warning';
          statusBox.innerHTML = `Delivery error: ${escapeHtml(res.emailError)}`;
        }
        toast('Email delivery error: ' + res.emailError, 'error');
        return;
      }

      if (statusBox) {
        statusBox.className = 'mb-4 py-3 px-3.5 rounded-xl text-[0.8rem] leading-relaxed border border-theme bg-success-bg text-success';
        statusBox.textContent = 'If the details match, the password has been emailed.';
      }
      toast('If the details match, the password has been emailed.', 'success');
    } finally {
      isSubmittingForgotPwd = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Send Password';
      }
    }
  }

  global.toggleSingleDayEvent = toggleSingleDayEvent;
  global.handleStartDateChange = handleStartDateChange;
  global.setTimePeriod = setTimePeriod;
  global.syncTimePickerValue = syncTimePickerValue;
  global.applyTimeToPickerUI = applyTimeToPickerUI;
  global.createNewEvent = createNewEvent;
  global.copyEventId = copyEventId;
  global.joinEvent = joinEvent;
  global.joinEventAsStudent = joinEventAsStudent;
  global.quickJoin = quickJoin;
  global.exportClosedEventZip = exportClosedEventZip;
  global.openForgotEventPasswordModal = openForgotEventPasswordModal;
  global.submitForgotEventPassword = submitForgotEventPassword;

  AttendX.Pages.Events = {
    renderEventsPages,
    toggleSingleDayEvent,
    handleStartDateChange,
    setTimePeriod,
    syncTimePickerValue,
    applyTimeToPickerUI,
    fetchRecentEvents,
    renderRecentEvents,
    renderStudentRecentEvents,
    createNewEvent,
    copyEventId,
    joinEvent,
    joinEventAsStudent,
    quickJoin,
    openForgotEventPasswordModal,
    submitForgotEventPassword
  };
})(window);
