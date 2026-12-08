(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Components = AttendX.Components || {};

  let sidebarCollapsedDesktop = false;
  let sidebarOpenMobile = false;
  let profileMenuOpen = false;
  let helpMenuOpen = false;
  let profileListenersBound = false;

  function getUserInitials(name) {
    const clean = String(name || 'User').trim();
    if (!clean) return 'AX';
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }

  function getContextualHelpData() {
    const activeId = document.querySelector('.screen.active')?.id || 'screen-login';
    const attTab = AttendX.State?.activeAttendanceTab || 'entry';
    const authMode = AttendX.State?.authMode || 'signin';

    if (activeId === 'screen-login') {
      if (authMode === 'signup') {
        return {
          title: 'Create Account',
          tips: [
            'Enter your full name, email, and a password (8+ chars with letters & digits).',
            'Click the confirmation link sent to your inbox to activate your account.'
          ]
        };
      }
      if (authMode === 'reset' || authMode === 'otp' || authMode === 'update-password') {
        return {
          title: 'Password Reset',
          tips: [
            'Enter your registered email to receive a Reset Password link.',
            'Click the link in your email to set a new password and sign in.'
          ]
        };
      }
      return {
        title: 'Sign In',
        tips: [
          'Use Continue with Google for instant access, or sign in with email & password.',
          'New here? Switch to Sign Up or use Forgot password? if you need a reset.'
        ]
      };
    }

    if (activeId === 'screen-role') {
      return {
        title: 'Portal Menu',
        tips: [
          'Choose Coordinator / Staff to create events, mark attendance, and export ZIPs.',
          'Choose Student Portal to view active events and verify your attendance.'
        ]
      };
    }

    if (activeId === 'screen-menu') {
      return {
        title: 'Coordinator Hub',
        tips: [
          'Click + Create Event to start a new session with a join code and password.',
          'Select any active event below to resume check-ins or export reports.'
        ]
      };
    }

    if (activeId === 'screen-create' || activeId === 'screen-event-created') {
      return {
        title: 'Create Event',
        tips: [
          'Set your event schedule in IST and choose a coordinator password.',
          'Share the generated Event ID with students and keep the password for staff.'
        ]
      };
    }

    if (activeId === 'screen-join') {
      return {
        title: 'Join Event',
        tips: [
          'Pick an active event from the list or enter its Event ID.',
          'Enter the event password to unlock live attendance marking and exports.'
        ]
      };
    }

    if (activeId === 'screen-student-events') {
      return {
        title: 'Student Portal',
        tips: [
          'Select any active campus event to check your attendance status.',
          'Student view is read-only—search your roll number to confirm check-in.'
        ]
      };
    }

    if (activeId === 'screen-closed-events') {
      return {
        title: 'Closed Events',
        tips: [
          'Events past their end time move here automatically and lock new check-ins.',
          'Click Export ZIP on any card to download branch-wise Excel sheets, or click a card to view records.'
        ]
      };
    }

    if (activeId === 'screen-about') {
      return {
        title: 'Contact & About',
        tips: [
          'Review app details and data privacy information for BEC campus events.',
          'Use Report Issue or Feedback to message the AttendXBEC team directly.'
        ]
      };
    }

    if (activeId === 'screen-attendance') {
      if (attTab === 'list') {
        return {
          title: 'View Attendance List',
          tips: [
            'Search by roll number or filter by All, Attended, or Pre-reg.',
            'Coordinators can select entries to promote or delete records.'
          ]
        };
      }
      if (attTab === 'export') {
        return {
          title: 'Export & Management',
          tips: [
            'Download Attendance Folder (.zip) bundles separate Excel files per BEC branch.',
            'Manage event password or discard the event from the controls below.'
          ]
        };
      }
      return {
        title: 'Mark Attendance',
        tips: [
          'Pick a year prefix and enter roll numbers—pre-registered students promote automatically.',
          'Upload a Google Forms .xlsx or .csv file below to bulk-import pre-registrations.'
        ]
      };
    }

    return {
      title: 'AttendXBEC Help',
      tips: ['Use the left sidebar to switch portals, manage events, or export reports.']
    };
  }

  function closeHelpPopover() {
    helpMenuOpen = false;
    ['auth-help-popover', 'workspace-help-popover'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
    ['btn-auth-help', 'btn-workspace-help'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function toggleHelpPopover(scope, evt) {
    if (evt && typeof evt.stopPropagation === 'function') {
      evt.stopPropagation();
    }
    closeProfileMenu();

    const popId = scope === 'auth' ? 'auth-help-popover' : 'workspace-help-popover';
    const btnId = scope === 'auth' ? 'btn-auth-help' : 'btn-workspace-help';
    const pop = document.getElementById(popId);
    const btn = document.getElementById(btnId);
    if (!pop) return;

    const wasOpen = !pop.classList.contains('hidden');
    closeHelpPopover();
    if (wasOpen) return;

    const help = getContextualHelpData();
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    pop.innerHTML = `
      <div class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-light-outline-variant">
        <div class="flex items-center gap-1.5 text-light-primary">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">help</span>
          <span class="font-title text-title-sm text-light-on-surface">${esc(help.title)}</span>
        </div>
        <button type="button" onclick="closeHelpPopover()" aria-label="Close help" class="inline-flex items-center justify-center w-7 h-7 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
        </button>
      </div>
      <ul class="flex flex-col gap-1.5 pl-4 list-disc font-body text-body-sm text-light-on-surface-variant leading-snug">
        ${help.tips.map(t => `<li>${esc(t)}</li>`).join('')}
      </ul>
    `;

    pop.classList.remove('hidden');
    helpMenuOpen = true;
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeProfileMenu() {
    profileMenuOpen = false;
    const menu = document.getElementById('profile-dropdown-menu');
    const trigger = document.getElementById('header-user-pill');
    if (menu) menu.classList.add('hidden');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function toggleProfileMenu(evt) {
    if (evt && typeof evt.stopPropagation === 'function') {
      evt.stopPropagation();
    }
    closeHelpPopover();
    profileMenuOpen = !profileMenuOpen;
    const menu = document.getElementById('profile-dropdown-menu');
    const trigger = document.getElementById('header-user-pill');
    if (menu) {
      menu.classList.toggle('hidden', !profileMenuOpen);
    }
    if (trigger) {
      trigger.setAttribute('aria-expanded', profileMenuOpen ? 'true' : 'false');
    }
  }

  function bindProfileMenuListeners() {
    if (profileListenersBound || typeof document === 'undefined') return;
    profileListenersBound = true;

    document.addEventListener('click', e => {
      if (profileMenuOpen) {
        const wrap = document.getElementById('header-profile-wrap');
        if (wrap && !wrap.contains(e.target)) {
          closeProfileMenu();
        }
      }
      if (helpMenuOpen) {
        const authHelpWrap = document.getElementById('auth-help-wrap');
        const wsHelpWrap = document.getElementById('workspace-help-wrap');
        const insideAuth = authHelpWrap && authHelpWrap.contains(e.target);
        const insideWs = wsHelpWrap && wsHelpWrap.contains(e.target);
        if (!insideAuth && !insideWs) {
          closeHelpPopover();
        }
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (profileMenuOpen) closeProfileMenu();
        if (helpMenuOpen) closeHelpPopover();
      }
    });
  }

  function renderHeader() {
    const headerMount = document.getElementById('app-header-mount');
    const sidebarMount = document.getElementById('app-sidebar-mount');
    if (!headerMount) return;

    headerMount.innerHTML = `
      <!-- Auth Minimal Header -->
      <header id="auth-header" class="h-16 px-gutter-md sm:px-gutter-xl flex items-center justify-between bg-light-surface-container-lowest border-b border-light-outline-variant shrink-0">
        <div class="flex items-center gap-gutter-sm">
          <div class="w-9 h-9 rounded-md bg-light-primary-container text-light-on-primary flex items-center justify-center font-headline text-title-md select-none">
            AX
          </div>
          <span class="font-headline text-title-lg text-light-on-surface">AttendX</span>
        </div>
        <div id="auth-help-wrap" class="relative">
          <button
            type="button"
            id="btn-auth-help"
            onclick="toggleHelpPopover('auth', event)"
            aria-haspopup="dialog"
            aria-expanded="false"
            class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">help</span>
            <span class="font-label text-label-md">Help</span>
          </button>
          <div
            id="auth-help-popover"
            role="dialog"
            aria-label="Page help"
            class="hidden absolute right-0 mt-2 w-72 sm:w-80 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-card p-gutter-md z-[320] animate-slide-in"
          ></div>
        </div>
      </header>

      <!-- Workspace Persistent Top App Bar -->
      <header id="workspace-header" class="hidden h-16 px-gutter-md lg:px-gutter-lg items-center justify-between gap-gutter-sm lg:gap-gutter-lg bg-light-surface-container-low shrink-0 sticky top-0 z-[200]">
        <div class="flex items-center gap-gutter-sm lg:gap-gutter-md lg:min-w-[216px] shrink-0">
          <button
            type="button"
            id="btn-toggle-sidebar"
            onclick="toggleWorkspaceSidebar()"
            aria-label="Toggle navigation"
            class="inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[22px]" aria-hidden="true">menu</span>
          </button>
          <button
            type="button"
            onclick="switchRoleScreen()"
            class="flex items-center gap-gutter-sm cursor-pointer bg-transparent border-0 p-0 text-left"
          >
            <div class="w-8 h-8 rounded-md bg-light-primary-container text-light-on-primary flex items-center justify-center font-headline text-label-lg select-none">
              AX
            </div>
            <span class="font-headline text-title-lg text-light-on-surface">AttendX</span>
          </button>
          <span
            id="header-role-badge"
            class="hidden ml-1 px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0"
          ></span>
        </div>

        <!-- Right Utility Actions -->
        <div class="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
          <button
            type="button"
            id="header-switch-role-btn"
            onclick="switchRoleScreen()"
            title="Switch Portal Role"
            class="hidden items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">swap_horiz</span>
            <span class="font-label text-label-md hidden sm:inline">Switch Role</span>
          </button>

          <div id="workspace-help-wrap" class="relative">
            <button
              type="button"
              id="btn-workspace-help"
              onclick="toggleHelpPopover('workspace', event)"
              aria-haspopup="dialog"
              aria-expanded="false"
              aria-label="Page help"
              class="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">help</span>
            </button>
            <div
              id="workspace-help-popover"
              role="dialog"
              aria-label="Page help"
              class="hidden absolute right-0 mt-2 w-72 sm:w-80 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-card p-gutter-md z-[320] animate-slide-in"
            ></div>
          </div>

          <!-- Profile Trigger + Dropdown Menu -->
          <div id="header-profile-wrap" class="relative">
            <button
              type="button"
              id="header-user-pill"
              onclick="toggleProfileMenu(event)"
              aria-haspopup="menu"
              aria-expanded="false"
              aria-label="Account menu"
              class="flex items-center gap-gutter-sm p-gutter-xs sm:pl-gutter-xs sm:pr-gutter-md min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <div
                id="header-user-initials"
                class="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center font-label text-label-md select-none shrink-0"
              >
                AX
              </div>
              <span id="header-user-name" class="hidden sm:inline font-label text-label-md text-light-on-surface max-w-[140px] truncate">User</span>
              <span class="hidden sm:inline-flex material-symbols-outlined text-[18px] text-light-on-surface-variant" aria-hidden="true">expand_more</span>
            </button>

            <div
              id="profile-dropdown-menu"
              role="menu"
              aria-label="Account options"
              class="hidden absolute right-0 mt-2 w-64 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-card p-gutter-sm z-[300] animate-slide-in"
            >
              <div class="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm">
                <div
                  id="profile-menu-initials"
                  class="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center font-label text-label-md select-none shrink-0"
                >
                  AX
                </div>
                <div class="min-w-0 flex-1">
                  <div id="profile-menu-name" class="font-title text-title-md text-light-on-surface truncate">User</div>
                  <div id="profile-menu-email" class="font-body text-body-sm text-light-on-surface-variant truncate"></div>
                </div>
              </div>

              <div id="profile-menu-role-wrap" class="hidden px-gutter-sm pb-gutter-sm">
                <span id="profile-menu-role" class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"></span>
              </div>

              <div class="h-px bg-light-outline-variant my-gutter-xs"></div>

              <button
                type="button"
                role="menuitem"
                onclick="closeProfileMenu(); openDisplayNameModal();"
                class="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">edit</span>
                <span>Edit Name</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onclick="closeProfileMenu(); logout();"
                class="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-error hover:bg-light-error-container/60 font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">logout</span>
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>
    `;

    if (sidebarMount) {
      const appInfo = AttendX.Config?.AppInfo || {};
      const sidebarAboutLabel = (appInfo.sidebarLabel || 'Contact & About').trim();
      const sidebarFooterText = (appInfo.sidebarFooterText || '').trim();
      const sidebarFooterHtml = sidebarFooterText
        ? `<p class="px-gutter-md pt-1 font-body text-label-sm text-light-on-surface-variant/80 leading-snug">${sidebarFooterText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`
        : '';

      sidebarMount.innerHTML = `
        <!-- Mobile Navigation Drawer Backdrop -->
        <div
          id="sidebar-mobile-backdrop"
          onclick="closeMobileSidebar()"
          class="hidden fixed inset-0 bg-light-scrim/40 z-[240] lg:hidden"
        ></div>

        <!-- Persistent Left Navigation Rail (Desktop) / Drawer (Mobile & Tablet) -->
        <aside
          id="app-sidebar"
          aria-label="Primary sidebar"
          class="w-64 lg:w-60 shrink-0 px-gutter-md py-gutter-lg flex flex-col bg-light-surface-container-low h-[100dvh] lg:h-full overflow-y-auto border-r border-light-outline-variant lg:border-r-0 transition-transform duration-surface-enter ease-surface-enter"
        >
          <div class="flex flex-col gap-gutter-md">
            <div class="flex items-center justify-between px-gutter-sm lg:hidden">
              <div class="flex items-center gap-gutter-sm">
                <div class="w-8 h-8 rounded-md bg-light-primary-container text-light-on-primary flex items-center justify-center font-headline text-label-lg select-none">
                  AX
                </div>
                <span class="font-headline text-title-lg text-light-on-surface">AttendX</span>
              </div>
              <button
                type="button"
                aria-label="Close navigation"
                onclick="closeMobileSidebar()"
                class="inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
              </button>
            </div>

            <nav aria-label="Main navigation" class="flex flex-col gap-gutter-xs">
              <button
                type="button"
                data-nav-key="portal"
                onclick="navigateFromSidebar('portal')"
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">home</span>
                <span class="font-label text-label-lg">Portal Menu</span>
              </button>

              <button
                type="button"
                data-nav-key="create"
                onclick="navigateFromSidebar('create')"
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">add_circle</span>
                <span class="font-label text-label-lg">Create Event</span>
              </button>

              <button
                type="button"
                data-nav-key="attendance"
                onclick="navigateFromSidebar('attendance')"
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">login</span>
                <span class="font-label text-label-lg">Join Event</span>
              </button>

              <button
                type="button"
                data-nav-key="student"
                onclick="navigateFromSidebar('student')"
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">school</span>
                <span class="font-label text-label-lg">Student Portal</span>
              </button>

              <button
                type="button"
                data-nav-key="closed"
                onclick="navigateFromSidebar('closed')"
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">event_busy</span>
                <span class="font-label text-label-lg">Closed Events</span>
              </button>
            </nav>
          </div>

          <div class="mt-auto pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-xs">
            <button
              type="button"
              data-nav-key="about"
              onclick="navigateFromSidebar('about')"
              class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">info</span>
              <span class="font-label text-label-lg">${sidebarAboutLabel.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>
            </button>
            ${sidebarFooterHtml}
          </div>
        </aside>
      `;
    }

    bindProfileMenuListeners();
  }

  function applySidebarVisibility(isWorkspace) {
    const sidebarMount = document.getElementById('app-sidebar-mount');
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('sidebar-mobile-backdrop');
    if (!sidebarMount || !sidebar) return;

    if (!isWorkspace) {
      sidebarMount.classList.add('hidden');
      if (backdrop) backdrop.classList.add('hidden');
      sidebarOpenMobile = false;
      document.body.classList.remove('drawer-open');
      return;
    }

    const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 1024 : true;
    if (isDesktop) {
      if (backdrop) backdrop.classList.add('hidden');
      sidebar.classList.remove('fixed', 'inset-y-0', 'left-0', 'z-[250]', 'shadow-lg');
      document.body.classList.remove('drawer-open');
      if (sidebarCollapsedDesktop) {
        sidebarMount.classList.add('hidden');
      } else {
        sidebarMount.classList.remove('hidden');
      }
    } else {
      if (sidebarOpenMobile) {
        sidebarMount.classList.remove('hidden');
        sidebar.classList.add('fixed', 'inset-y-0', 'left-0', 'z-[250]', 'shadow-lg');
        if (backdrop) backdrop.classList.remove('hidden');
        document.body.classList.add('drawer-open');
      } else {
        sidebarMount.classList.add('hidden');
        if (backdrop) backdrop.classList.add('hidden');
        document.body.classList.remove('drawer-open');
      }
    }
  }

  function toggleWorkspaceSidebar() {
    closeProfileMenu();
    const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 1024 : true;
    if (isDesktop) {
      sidebarCollapsedDesktop = !sidebarCollapsedDesktop;
    } else {
      sidebarOpenMobile = !sidebarOpenMobile;
    }
    const activeId = document.querySelector('.screen.active')?.id || 'screen-login';
    applySidebarVisibility(activeId !== 'screen-login' && Boolean(AttendX.State?.user));
  }

  function closeMobileSidebar() {
    sidebarOpenMobile = false;
    const activeId = document.querySelector('.screen.active')?.id || 'screen-login';
    applySidebarVisibility(activeId !== 'screen-login' && Boolean(AttendX.State?.user));
  }

  function navigateFromSidebar(targetKey) {
    closeMobileSidebar();
    closeProfileMenu();
    const state = AttendX.State;
    const { SecurityConfig } = AttendX.Backend;
    if (!state.user) {
      AttendX.App.showScreen('screen-login');
      return;
    }

    if (targetKey === 'portal') {
      AttendX.Pages.Menu.switchRoleScreen();
      return;
    }

    if (targetKey === 'create') {
      if (!SecurityConfig.isCoordinator()) {
        SecurityConfig.setSessionRole('coordinator', state.user.id);
      }
      AttendX.App.showScreen('screen-create');
      return;
    }

    if (targetKey === 'attendance') {
      if (state.currentEvent && state.currentEvent.id) {
        AttendX.App.showScreen('screen-attendance');
        return;
      }
      if (SecurityConfig.isStudent()) {
        AttendX.App.showScreen('screen-student-events');
      } else {
        if (!SecurityConfig.isCoordinator()) {
          SecurityConfig.setSessionRole('coordinator', state.user.id);
        }
        AttendX.App.showScreen('screen-join');
      }
      return;
    }

    if (targetKey === 'student') {
      AttendX.Pages.Menu.selectRole('student');
      return;
    }

    if (targetKey === 'closed') {
      AttendX.App.showScreen('screen-closed-events');
      return;
    }

    if (targetKey === 'about') {
      AttendX.App.showScreen('screen-about');
    }
  }

  function updateSidebarActiveState(currentScreen) {
    let activeKey = 'portal';
    if (currentScreen === 'screen-create' || currentScreen === 'screen-event-created') {
      activeKey = 'create';
    } else if (currentScreen === 'screen-attendance' || currentScreen === 'screen-join') {
      activeKey = 'attendance';
    } else if (currentScreen === 'screen-student-events') {
      activeKey = 'student';
    } else if (currentScreen === 'screen-closed-events') {
      activeKey = 'closed';
    } else if (currentScreen === 'screen-about') {
      activeKey = 'about';
    } else if (currentScreen === 'screen-role' || currentScreen === 'screen-menu') {
      activeKey = 'portal';
    }

    document.querySelectorAll('.sidebar-nav-item').forEach(btn => {
      const key = btn.getAttribute('data-nav-key');
      const isCurrent = key === activeKey;
      const colorCls = isCurrent
        ? 'bg-light-secondary-container text-light-on-secondary-container'
        : 'text-light-on-surface-variant hover:bg-light-surface-container';
      btn.className =
        'sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-[44px] rounded-full transition-colors duration-state-change ease-state-change cursor-pointer ' +
        colorCls;
      if (isCurrent) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
      const icon = btn.querySelector('.sidebar-nav-icon');
      if (icon) {
        icon.style.fontVariationSettings = isCurrent ? "'FILL' 1" : "'FILL' 0";
      }
    });
  }

  function updateHeaderRoleBadge(activeScreenId) {
    closeProfileMenu();
    closeHelpPopover();

    const authHeader = document.getElementById('auth-header');
    const workspaceHeader = document.getElementById('workspace-header');
    const footerMount = document.getElementById('app-footer-mount');
    const appMain = document.getElementById('app');
    const canvasWrap = document.getElementById('app-canvas-wrap');
    const badge = document.getElementById('header-role-badge');
    const switchBtn = document.getElementById('header-switch-role-btn');
    const userNameEl = document.getElementById('header-user-name');
    const userInitialsEl = document.getElementById('header-user-initials');
    const menuNameEl = document.getElementById('profile-menu-name');
    const menuEmailEl = document.getElementById('profile-menu-email');
    const menuInitialsEl = document.getElementById('profile-menu-initials');
    const menuRoleWrap = document.getElementById('profile-menu-role-wrap');
    const menuRoleEl = document.getElementById('profile-menu-role');

    const user = AttendX.State?.user;
    const role = AttendX.Backend?.SecurityConfig?.getSessionRole?.() || AttendX.State?.role;
    const currentScreen =
      activeScreenId ||
      document.querySelector('.screen.active')?.id ||
      'screen-login';

    const isWorkspace = currentScreen !== 'screen-login' && Boolean(user);

    if (authHeader && workspaceHeader) {
      if (isWorkspace) {
        authHeader.classList.add('hidden');
        authHeader.classList.remove('flex');
        workspaceHeader.classList.remove('hidden');
        workspaceHeader.classList.add('flex');
      } else {
        authHeader.classList.remove('hidden');
        authHeader.classList.add('flex');
        workspaceHeader.classList.add('hidden');
        workspaceHeader.classList.remove('flex');
      }
    }

    if (footerMount) {
      if (isWorkspace) {
        footerMount.classList.add('hidden');
      } else {
        footerMount.classList.remove('hidden');
      }
    }

    const workspaceShell = document.getElementById('app-workspace-shell');
    if (isWorkspace) {
      document.body.className =
        'bg-light-surface-container-low text-light-on-surface font-body antialiased h-[100dvh] overflow-hidden flex flex-col';
      if (workspaceShell) {
        workspaceShell.className = 'relative z-[1] flex-1 flex min-h-0 overflow-hidden';
      }
    } else {
      document.body.className =
        'bg-light-surface-container-low text-light-on-surface font-body antialiased min-h-screen overflow-x-hidden flex flex-col';
      if (workspaceShell) {
        workspaceShell.className = 'relative z-[1] flex-1 flex min-h-0';
      }
    }

    if (appMain && canvasWrap) {
      if (isWorkspace) {
        appMain.className = 'flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden px-gutter-sm pb-gutter-md lg:pl-0 lg:pr-gutter-lg lg:pb-gutter-lg';
        canvasWrap.className =
          'flex-1 flex flex-col min-h-0 overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg lg:p-gutter-xl';
      } else {
        appMain.className = 'flex-1 flex flex-col min-w-0';
        canvasWrap.className = 'flex-1 flex flex-col min-h-full';
      }
    }

    applySidebarVisibility(isWorkspace);
    if (isWorkspace) {
      updateSidebarActiveState(currentScreen);
    }

    if (user) {
      const displayName = user.name || 'User';
      const initials = getUserInitials(displayName);
      if (userNameEl) userNameEl.textContent = displayName;
      if (userInitialsEl) userInitialsEl.textContent = initials;
      if (menuNameEl) menuNameEl.textContent = displayName;
      if (menuEmailEl) menuEmailEl.textContent = user.email || '';
      if (menuInitialsEl) menuInitialsEl.textContent = initials;
    }

    if (menuRoleWrap && menuRoleEl) {
      if (isWorkspace && role) {
        menuRoleEl.textContent = role === 'student' ? 'Student Portal' : 'Coordinator / Staff';
        menuRoleWrap.classList.remove('hidden');
      } else {
        menuRoleWrap.classList.add('hidden');
        menuRoleEl.textContent = '';
      }
    }

    if (!badge) return;

    if (!isWorkspace || currentScreen === 'screen-role' || !role) {
      badge.className = 'hidden';
      badge.textContent = '';
      if (switchBtn) {
        switchBtn.classList.add('hidden');
        switchBtn.classList.remove('inline-flex');
      }
      return;
    }

    badge.textContent = role === 'student' ? 'Student' : 'Coordinator / Staff';
    badge.className =
      'hidden xl:inline-flex items-center ml-1 px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0';

    if (switchBtn) {
      if (currentScreen === 'screen-menu' || currentScreen === 'screen-student-events') {
        switchBtn.classList.remove('hidden');
        switchBtn.classList.add('inline-flex');
      } else {
        switchBtn.classList.add('hidden');
        switchBtn.classList.remove('inline-flex');
      }
    }
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('resize', () => {
      const activeId = document.querySelector('.screen.active')?.id || 'screen-login';
      applySidebarVisibility(activeId !== 'screen-login' && Boolean(AttendX.State?.user));
    });
  }

  global.toggleWorkspaceSidebar = toggleWorkspaceSidebar;
  global.closeMobileSidebar = closeMobileSidebar;
  global.navigateFromSidebar = navigateFromSidebar;
  global.toggleProfileMenu = toggleProfileMenu;
  global.closeProfileMenu = closeProfileMenu;
  global.toggleHelpPopover = toggleHelpPopover;
  global.closeHelpPopover = closeHelpPopover;

  AttendX.Components.Header = {
    renderHeader,
    updateHeaderRoleBadge,
    toggleWorkspaceSidebar,
    closeMobileSidebar,
    toggleProfileMenu,
    closeProfileMenu,
    toggleHelpPopover,
    closeHelpPopover
  };
})(window);
