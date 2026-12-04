(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Components = AttendX.Components || {};

  let sidebarCollapsedDesktop = false;
  let sidebarOpenMobile = false;

  function getUserInitials(name) {
    const clean = String(name || 'User').trim();
    if (!clean) return 'AX';
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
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
        <button
          type="button"
          onclick="AttendX.Components.Toast.toast('Sign in with Google or your campus email to access AttendX.', 'info')"
          class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">help</span>
          <span class="font-label text-label-md">Help</span>
        </button>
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

          <button
            type="button"
            onclick="AttendX.Components.Toast.toast('Use the left menu to switch portals, create events, or track attendance.', 'info')"
            aria-label="Help"
            class="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">help</span>
          </button>

          <div
            id="header-user-pill"
            class="flex items-center gap-gutter-sm p-gutter-xs sm:pl-gutter-xs sm:pr-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant"
          >
            <div
              id="header-user-initials"
              class="w-7 h-7 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center font-label text-label-md select-none"
            >
              AX
            </div>
            <span id="header-user-name" class="hidden sm:inline font-label text-label-md text-light-on-surface max-w-[140px] truncate">User</span>
          </div>
        </div>
      </header>
    `;

    if (sidebarMount) {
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
          class="w-64 lg:w-60 shrink-0 px-gutter-md py-gutter-lg flex flex-col justify-between bg-light-surface-container-low h-[100dvh] lg:h-[calc(100vh-4rem)] overflow-y-auto lg:sticky lg:top-16 border-r border-light-outline-variant lg:border-r-0 transition-transform duration-surface-enter ease-surface-enter"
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
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">home</span>
                <span class="font-label text-label-lg">Portal Menu</span>
              </button>

              <button
                type="button"
                data-nav-key="create"
                onclick="navigateFromSidebar('create')"
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">add_circle</span>
                <span class="font-label text-label-lg">Create Event</span>
              </button>

              <button
                type="button"
                data-nav-key="attendance"
                onclick="navigateFromSidebar('attendance')"
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">fact_check</span>
                <span class="font-label text-label-lg">Attendance</span>
              </button>

              <button
                type="button"
                data-nav-key="student"
                onclick="navigateFromSidebar('student')"
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm min-h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[20px] sidebar-nav-icon" aria-hidden="true">school</span>
                <span class="font-label text-label-lg">Student Portal</span>
              </button>

              <button
                type="button"
                data-nav-key="closed"
                onclick="navigateFromSidebar('closed')"
                class="sidebar-nav-item w-full text-left flex items-center gap-gutter-sm pl-9 pr-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span class="material-symbols-outlined text-[18px] sidebar-nav-icon" aria-hidden="true">event_busy</span>
                <span class="font-label text-label-md">Closed Events</span>
              </button>
            </nav>
          </div>

          <div class="pt-gutter-lg border-t border-light-outline-variant">
            <button
              type="button"
              onclick="logout()"
              class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
              <span class="font-label text-label-lg">Sign Out</span>
            </button>
          </div>
        </aside>
      `;
    }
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
    } else if (currentScreen === 'screen-role' || currentScreen === 'screen-menu') {
      activeKey = 'portal';
    }

    document.querySelectorAll('.sidebar-nav-item').forEach(btn => {
      const key = btn.getAttribute('data-nav-key');
      const isCurrent = key === activeKey;
      const isNested = key === 'closed';
      const padCls = isNested ? 'gap-gutter-sm pl-9 pr-gutter-md' : 'gap-gutter-md px-gutter-md';
      const colorCls = isCurrent
        ? 'bg-light-secondary-container text-light-on-secondary-container'
        : 'text-light-on-surface-variant hover:bg-light-surface-container';
      btn.className =
        'sidebar-nav-item w-full text-left flex items-center ' +
        padCls +
        ' py-gutter-sm min-h-[44px] rounded-full transition-colors duration-state-change ease-state-change cursor-pointer ' +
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
    const authHeader = document.getElementById('auth-header');
    const workspaceHeader = document.getElementById('workspace-header');
    const footerMount = document.getElementById('app-footer-mount');
    const appMain = document.getElementById('app');
    const canvasWrap = document.getElementById('app-canvas-wrap');
    const badge = document.getElementById('header-role-badge');
    const switchBtn = document.getElementById('header-switch-role-btn');
    const userNameEl = document.getElementById('header-user-name');
    const userInitialsEl = document.getElementById('header-user-initials');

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

    if (appMain && canvasWrap) {
      if (isWorkspace) {
        appMain.className = 'flex-1 flex flex-col min-w-0 px-gutter-sm pb-gutter-md lg:pl-0 lg:pr-gutter-lg lg:pb-gutter-lg';
        canvasWrap.className =
          'flex-1 flex flex-col min-h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg lg:p-gutter-xl';
      } else {
        appMain.className = 'flex-1 flex flex-col min-w-0';
        canvasWrap.className = 'flex-1 flex flex-col min-h-full';
      }
    }

    applySidebarVisibility(isWorkspace);
    if (isWorkspace) {
      updateSidebarActiveState(currentScreen);
    }

    if (user && userNameEl && userInitialsEl) {
      userNameEl.textContent = user.name || 'User';
      userInitialsEl.textContent = getUserInitials(user.name);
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

  AttendX.Components.Header = {
    renderHeader,
    updateHeaderRoleBadge,
    toggleWorkspaceSidebar,
    closeMobileSidebar
  };
})(window);
