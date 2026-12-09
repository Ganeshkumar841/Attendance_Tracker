(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Components = AttendX.Components || {};

  const COORDINATOR_ONLY_MODALS = new Set([
    'modal-edit-auth',
    'modal-delete-confirm',
    'modal-delete-event',
    'modal-change-event-password',
    'modal-confirm-nonstandard-roll',
    'modal-prereg-review'
  ]);

  const ALL_MODAL_IDS = [
    'modal-edit-auth',
    'modal-delete-confirm',
    'modal-delete-event',
    'modal-change-event-password',
    'modal-forgot-event-password',
    'modal-confirm-nonstandard-roll',
    'modal-prereg-review',
    'modal-support-message',
    'modal-display-name'
  ];

  function renderModals() {
    const mount = document.getElementById('app-modals-mount');
    if (!mount) return;

    const inputCls =
      'w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm min-h-11 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change';
    const pwdInputCls =
      'w-full rounded-md bg-light-surface-container-low border border-light-outline-variant pl-gutter-md pr-12 py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change';
    const eyeBtnCls =
      'absolute right-1 inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer';
    const secondaryBtnCls =
      'flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer';
    const primaryBtnCls =
      'flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none';
    const dangerBtnCls =
      'flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-full bg-light-error text-light-on-error hover:opacity-90 font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none';

    mount.innerHTML = `
      <div
        id="modal-edit-auth"
        class="modal-overlay hidden fixed inset-0 bg-light-scrim/40 backdrop-blur-[2px] z-[500] items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-edit-auth-title"
      >
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl w-full max-w-[420px] max-h-[90dvh] overflow-y-auto shadow-card animate-modal-in flex flex-col gap-gutter-md">
          <div class="flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">lock</span>
            <h3 id="modal-edit-auth-title" class="font-headline text-headline-md text-light-on-surface">Authorization Required</h3>
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <div class="flex items-center justify-between">
              <label for="edit-auth-pass" class="font-label text-label-md text-light-on-surface">Event Password</label>
              <button
                type="button"
                onclick="openForgotEventPasswordModal(AttendX.State?.currentEvent?.id)"
                class="bg-transparent border-0 text-light-primary font-label text-label-md cursor-pointer p-0 hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div class="relative flex items-center w-full">
              <input
                type="password"
                id="edit-auth-pass"
                placeholder="Enter event password"
                onkeydown="if(event.key==='Enter') confirmEditAuth()"
                class="${pwdInputCls}"
              >
              <button
                type="button"
                onclick="togglePwd('edit-auth-pass', this)"
                aria-label="Toggle password visibility"
                class="${eyeBtnCls}"
              >
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
              </button>
            </div>
          </div>
          <div class="flex gap-gutter-sm pt-gutter-xs">
            <button type="button" onclick="closeModal('modal-edit-auth')" class="${secondaryBtnCls}">Cancel</button>
            <button type="button" id="btn-confirm-edit-auth" onclick="confirmEditAuth()" class="${primaryBtnCls}">Verify</button>
          </div>
        </div>
      </div>

      <div
        id="modal-delete-confirm"
        class="modal-overlay hidden fixed inset-0 bg-light-scrim/40 backdrop-blur-[2px] z-[500] items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-delete-confirm-title"
      >
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl w-full max-w-[420px] max-h-[90dvh] overflow-y-auto shadow-card animate-modal-in flex flex-col gap-gutter-md">
          <div class="flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[22px] text-light-error" aria-hidden="true">delete</span>
            <h3 id="modal-delete-confirm-title" class="font-headline text-headline-md text-light-error">Delete Entry?</h3>
          </div>
          <p id="delete-target-roll-wrap" class="font-body text-body-md text-light-on-surface-variant">
            <strong id="delete-target-roll" class="text-light-on-surface font-mono font-medium"></strong>
          </p>
          <div class="flex gap-gutter-sm pt-gutter-xs">
            <button type="button" onclick="closeModal('modal-delete-confirm')" class="${secondaryBtnCls}">Cancel</button>
            <button type="button" id="btn-execute-delete" onclick="executeDelete()" class="${dangerBtnCls}">Delete</button>
          </div>
        </div>
      </div>

      <div
        id="modal-delete-event"
        class="modal-overlay hidden fixed inset-0 bg-light-scrim/40 backdrop-blur-[2px] z-[500] items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-delete-event-title"
      >
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl w-full max-w-[420px] max-h-[90dvh] overflow-y-auto shadow-card animate-modal-in flex flex-col gap-gutter-md">
          <div class="flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[22px] text-light-error" aria-hidden="true">warning</span>
            <h3 id="modal-delete-event-title" class="font-headline text-headline-md text-light-error">Discard Event?</h3>
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <label for="delete-event-pass" class="font-label text-label-md text-light-on-surface">Event Password</label>
            <div class="relative flex items-center w-full">
              <input
                type="password"
                id="delete-event-pass"
                placeholder="Enter event password to confirm"
                onkeydown="if(event.key==='Enter') executeDeleteEvent()"
                class="${pwdInputCls}"
              >
              <button
                type="button"
                onclick="togglePwd('delete-event-pass', this)"
                aria-label="Toggle password visibility"
                class="${eyeBtnCls}"
              >
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
              </button>
            </div>
          </div>
          <div class="flex gap-gutter-sm pt-gutter-xs">
            <button type="button" onclick="closeModal('modal-delete-event')" class="${secondaryBtnCls}">Cancel</button>
            <button type="button" id="btn-execute-delete-event" onclick="executeDeleteEvent()" class="${dangerBtnCls}">Delete Everything</button>
          </div>
        </div>
      </div>

      <div
        id="modal-change-event-password"
        class="modal-overlay hidden fixed inset-0 bg-light-scrim/40 backdrop-blur-[2px] z-[500] items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-change-event-pwd-title"
      >
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl w-full max-w-[420px] max-h-[90dvh] overflow-y-auto shadow-card animate-modal-in flex flex-col gap-gutter-md">
          <div class="flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">key</span>
            <h3 id="modal-change-event-pwd-title" class="font-headline text-headline-md text-light-on-surface">Change Password</h3>
          </div>
          <div class="flex flex-col gap-gutter-md">
            <div class="flex flex-col gap-gutter-xs">
              <label for="change-ev-current-pass" class="font-label text-label-md text-light-on-surface">Current Password</label>
              <div class="relative flex items-center w-full">
                <input
                  type="password"
                  id="change-ev-current-pass"
                  placeholder="Current password"
                  class="${pwdInputCls}"
                >
                <button
                  type="button"
                  onclick="togglePwd('change-ev-current-pass', this)"
                  aria-label="Toggle password visibility"
                  class="${eyeBtnCls}"
                >
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
                </button>
              </div>
            </div>
            <div class="flex flex-col gap-gutter-xs">
              <label for="change-ev-new-pass" class="font-label text-label-md text-light-on-surface">New Password</label>
              <div class="relative flex items-center w-full">
                <input
                  type="password"
                  id="change-ev-new-pass"
                  placeholder="Min. 4 characters"
                  onkeydown="if(event.key==='Enter') executeChangeEventPassword()"
                  class="${pwdInputCls}"
                >
                <button
                  type="button"
                  onclick="togglePwd('change-ev-new-pass', this)"
                  aria-label="Toggle password visibility"
                  class="${eyeBtnCls}"
                >
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
                </button>
              </div>
            </div>
          </div>
          <div class="flex gap-gutter-sm pt-gutter-xs">
            <button type="button" onclick="closeModal('modal-change-event-password')" class="${secondaryBtnCls}">Cancel</button>
            <button type="button" id="btn-submit-change-ev-pwd" onclick="executeChangeEventPassword()" class="${primaryBtnCls}">Update Password</button>
          </div>
        </div>
      </div>

      <div
        id="modal-forgot-event-password"
        class="modal-overlay hidden fixed inset-0 bg-light-scrim/40 backdrop-blur-[2px] z-[500] items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-forgot-ev-pwd-title"
      >
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl w-full max-w-[440px] max-h-[90dvh] overflow-y-auto shadow-card animate-modal-in flex flex-col gap-gutter-md">
          <div class="flex items-center gap-gutter-sm">
            <span class="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">mail</span>
            <h3 id="modal-forgot-ev-pwd-title" class="font-headline text-headline-md text-light-on-surface">Forgot Event Password</h3>
          </div>
          <div class="flex flex-col gap-gutter-md">
            <div class="flex flex-col gap-gutter-xs">
              <label for="forgot-ev-id-input" class="font-label text-label-md text-light-on-surface">Event ID</label>
              <input
                type="text"
                id="forgot-ev-id-input"
                placeholder="e.g. EV2405"
                maxlength="20"
                oninput="this.value=this.value.toUpperCase()"
                class="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm min-h-11 font-mono text-mono-md text-light-on-surface uppercase tracking-wider placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
              >
            </div>
            <div class="flex flex-col gap-gutter-xs">
              <label for="forgot-ev-email-input" class="font-label text-label-md text-light-on-surface">Creator Email</label>
              <input
                type="email"
                id="forgot-ev-email-input"
                placeholder="creator@attendx.edu"
                onkeydown="if(event.key==='Enter') submitForgotEventPassword()"
                class="${inputCls}"
              >
            </div>
          </div>
          <div id="forgot-ev-status-box" class="hidden py-gutter-sm px-gutter-md rounded-md font-body text-body-sm border border-light-outline-variant bg-light-surface-container-low text-light-on-surface"></div>
          <div class="flex gap-gutter-sm pt-gutter-xs">
            <button type="button" onclick="closeModal('modal-forgot-event-password')" class="${secondaryBtnCls}">Close</button>
            <button type="button" id="btn-submit-forgot-ev-pwd" onclick="submitForgotEventPassword()" class="${primaryBtnCls}">Send Password</button>
          </div>
        </div>
      </div>

      <div
        id="modal-confirm-nonstandard-roll"
        class="modal-overlay hidden fixed inset-0 bg-light-scrim/40 backdrop-blur-[2px] z-[500] items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-nonstandard-title"
      >
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl w-full max-w-[440px] max-h-[90dvh] overflow-y-auto shadow-card animate-modal-in flex flex-col gap-gutter-md">
          <div class="flex items-center gap-gutter-sm">
            <div class="w-10 h-10 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-[22px]" aria-hidden="true">warning</span>
            </div>
            <h3 id="modal-nonstandard-title" class="font-headline text-headline-md text-light-on-surface">Confirm Roll Number</h3>
          </div>

          <div class="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <div class="flex items-center justify-between gap-gutter-sm flex-wrap">
              <span id="nonstandard-roll-display" class="font-mono text-title-lg text-light-on-surface tracking-wide"></span>
              <span id="nonstandard-branch-badge" class="inline-flex items-center px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-mono text-mono-sm leading-none"></span>
            </div>
            <p id="nonstandard-reason-text" class="font-body text-body-sm text-light-on-surface-variant leading-snug"></p>
          </div>

          <div class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Standard branches (tap to fix)</span>
            <div id="nonstandard-branch-chips" class="flex flex-wrap gap-1.5">
              ${['ACS', 'AIT', 'AEC', 'AEE', 'ACM', 'ACB', 'ADS', 'ACE', 'AME']
                .map(
                  b =>
                    `<button type="button" onclick="applySuggestedBranch('${b}')" class="px-2.5 py-1 min-h-[36px] rounded-full bg-light-surface-container hover:bg-light-secondary-container text-light-on-surface-variant hover:text-light-on-secondary-container border border-light-outline-variant font-mono text-mono-sm transition-colors duration-state-change cursor-pointer">${b}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="flex gap-gutter-sm pt-gutter-xs">
            <button type="button" onclick="cancelNonStandardEntry()" class="${secondaryBtnCls}">Edit</button>
            <button type="button" id="btn-confirm-nonstandard-entry" onclick="confirmNonStandardEntry()" class="${primaryBtnCls}">Mark Anyway</button>
          </div>
        </div>
      </div>

      <div
        id="modal-prereg-review"
        class="modal-overlay hidden fixed inset-0 bg-light-scrim/40 backdrop-blur-[2px] z-[500] items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-prereg-review-title"
      >
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl w-full max-w-[560px] max-h-[90dvh] overflow-y-auto shadow-card animate-modal-in flex flex-col gap-gutter-md">
          <div class="flex items-center justify-between gap-gutter-sm">
            <div class="flex items-center gap-gutter-sm min-w-0">
              <div class="w-10 h-10 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[22px]" aria-hidden="true">fact_check</span>
              </div>
              <div class="min-w-0">
                <h3 id="modal-prereg-review-title" class="font-headline text-headline-md text-light-on-surface">Review Non-Standard Entries</h3>
                <p id="prereg-review-subtitle" class="font-body text-body-sm text-light-on-surface-variant"></p>
              </div>
            </div>
            <span id="prereg-review-count-badge" class="inline-flex items-center px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shrink-0">0</span>
          </div>

          <div id="prereg-review-list" class="flex flex-col gap-gutter-sm max-h-[46vh] overflow-y-auto pr-0.5"></div>

          <div class="flex flex-col sm:flex-row gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
            <button type="button" onclick="discardAllFlaggedPrereg()" class="${secondaryBtnCls}">Discard All</button>
            <button type="button" id="btn-confirm-prereg-review" onclick="confirmSelectedFlaggedPrereg()" class="${primaryBtnCls}">Add Selected</button>
          </div>
        </div>
      </div>

      <div
        id="modal-support-message"
        class="modal-overlay hidden fixed inset-0 bg-light-scrim/40 backdrop-blur-[2px] z-[500] items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-support-title"
      >
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl w-full max-w-[460px] max-h-[90dvh] overflow-y-auto shadow-card animate-modal-in flex flex-col gap-gutter-md">
          <div class="flex items-center justify-between gap-gutter-sm">
            <div class="flex items-center gap-gutter-sm">
              <span id="modal-support-icon" class="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">bug_report</span>
              <h3 id="modal-support-title" class="font-headline text-headline-md text-light-on-surface">Report an Issue</h3>
            </div>
            <button
              type="button"
              onclick="closeModal('modal-support-message')"
              aria-label="Close dialog"
              class="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
            </button>
          </div>

          <div class="flex flex-col gap-gutter-xs">
            <label for="support-sender-email" class="font-label text-label-md text-light-on-surface">Your Email</label>
            <input
              type="email"
              id="support-sender-email"
              placeholder="you@example.com"
              autocomplete="email"
              class="${inputCls}"
            >
          </div>

          <div class="flex flex-col gap-gutter-xs">
            <label id="support-message-label" for="support-message-text" class="font-label text-label-md text-light-on-surface">Describe the Issue</label>
            <textarea
              id="support-message-text"
              rows="4"
              placeholder="Write your message here..."
              class="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change resize-y min-h-[112px]"
            ></textarea>
          </div>

          <div class="flex gap-gutter-sm pt-gutter-xs">
            <button type="button" onclick="closeModal('modal-support-message')" class="${secondaryBtnCls}">Cancel</button>
            <button type="button" id="btn-submit-support" onclick="submitSupportMessage()" class="${primaryBtnCls}">Send Report</button>
          </div>
        </div>
      </div>

      <div
        id="modal-display-name"
        class="modal-overlay hidden fixed inset-0 bg-light-scrim/40 backdrop-blur-[2px] z-[500] items-center justify-center p-gutter-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-display-name-title"
      >
        <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl w-full max-w-[420px] max-h-[90dvh] overflow-y-auto shadow-card animate-modal-in flex flex-col gap-gutter-md">
          <div class="flex items-center justify-between gap-gutter-sm">
            <div class="flex items-center gap-gutter-sm">
              <span class="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">badge</span>
              <h3 id="modal-display-name-title" class="font-headline text-headline-md text-light-on-surface">Set Your Name</h3>
            </div>
            <button
              type="button"
              onclick="dismissDisplayNameModal()"
              aria-label="Close dialog"
              class="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
            </button>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant">
            Choose the name shown in your greeting and profile menu.
          </p>
          <div class="flex flex-col gap-gutter-xs">
            <label for="display-name-input" class="font-label text-label-md text-light-on-surface">Full Name</label>
            <input
              type="text"
              id="display-name-input"
              maxlength="60"
              placeholder="Enter your full name"
              autocomplete="name"
              onkeydown="if(event.key==='Enter') saveDisplayName()"
              class="${inputCls}"
            >
          </div>
          <div class="flex gap-gutter-sm pt-gutter-xs">
            <button type="button" onclick="dismissDisplayNameModal()" class="${secondaryBtnCls}">Cancel</button>
            <button type="button" id="btn-save-display-name" onclick="saveDisplayName()" class="${primaryBtnCls}">Save Name</button>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) {
          closeModal(overlay.id);
        }
      });
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        mount.querySelectorAll('.modal-overlay:not(.hidden)').forEach(overlay => {
          closeModal(overlay.id);
        });
      }
    });
  }

  function openModal(id) {
    if (COORDINATOR_ONLY_MODALS.has(id)) {
      const { SecurityConfig } = AttendX.Backend;
      const state = AttendX.State;
      if (
        !SecurityConfig.isCoordinator() ||
        !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id)
      ) {
        AttendX.Components.Toast.toast('Access denied: Student login is view-only.', 'error');
        return;
      }
    }

    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    el.classList.add('flex');

    setTimeout(() => {
      const input = el.querySelector('input:not([type="hidden"])');
      if (input) input.focus();
    }, 50);
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    el.classList.remove('flex');

    if (id === 'modal-edit-auth') {
      const inp = document.getElementById('edit-auth-pass');
      if (inp) inp.value = '';
    } else if (id === 'modal-delete-event') {
      const inp = document.getElementById('delete-event-pass');
      if (inp) inp.value = '';
    } else if (id === 'modal-change-event-password') {
      ['change-ev-current-pass', 'change-ev-new-pass'].forEach(fid => {
        const inp = document.getElementById(fid);
        if (inp) inp.value = '';
      });
    } else if (id === 'modal-forgot-event-password') {
      const emailInp = document.getElementById('forgot-ev-email-input');
      if (emailInp) emailInp.value = '';
    } else if (id === 'modal-support-message') {
      const msgInp = document.getElementById('support-message-text');
      if (msgInp) msgInp.value = '';
    }
  }

  function closeAllModals() {
    ALL_MODAL_IDS.forEach(closeModal);
  }

  global.openModal = openModal;
  global.closeModal = closeModal;

  AttendX.Components.Modals = {
    renderModals,
    openModal,
    closeModal,
    closeAllModals
  };
})(window);
