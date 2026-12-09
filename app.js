// fallback loader in case an older cached index.html only loads app.js
(function (global) {
  if (global.AttendX && global.AttendX.App) {
    return;
  }

  const SCRIPTS = [
    'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
    'https://cdn.tailwindcss.com?plugins=forms,container-queries',
    'frontend/styles/tailwind.config.js?v=4.3',
    'backend/config/securityConfig.js?v=4.3',
    'backend/config/supabaseClient.js?v=4.3',
    'backend/middleware/rateLimiter.js?v=4.3',
    'backend/middleware/sessionManager.js?v=4.3',
    'backend/services/auditService.js?v=4.3',
    'backend/services/authService.js?v=4.3',
    'backend/services/eventService.js?v=4.3',
    'backend/services/attendanceService.js?v=4.3',
    'frontend/config/appInfo.js?v=4.3',
    'frontend/utils/sanitizer.js?v=4.3',
    'frontend/utils/theme.js?v=4.3',
    'frontend/utils/exporter.js?v=4.3',
    'frontend/components/header.js?v=4.3',
    'frontend/components/footer.js?v=4.3',
    'frontend/components/modals.js?v=4.3',
    'frontend/components/toast.js?v=4.3',
    'frontend/pages/signin.js?v=4.3',
    'frontend/pages/menu.js?v=4.3',
    'frontend/pages/events.js?v=4.3',
    'frontend/pages/viewList.js?v=4.3',
    'frontend/pages/exportPage.js?v=4.3',
    'frontend/pages/attendance.js?v=4.3',
    'frontend/pages/about.js?v=4.3',
    'frontend/app.js?v=4.3'
  ];

  function ensureModularMounts() {
    if (!document.getElementById('app-header-mount')) {
      document.body.className =
        'bg-light-surface-container-low text-light-on-surface font-body antialiased min-h-screen overflow-x-hidden flex flex-col';
      document.body.innerHTML = `
        <div id="app-header-mount" class="shrink-0"></div>
        <div id="app-workspace-shell" class="relative z-[1] flex-1 flex min-h-0">
          <div id="app-sidebar-mount" class="hidden shrink-0"></div>
          <main id="app" class="flex-1 flex flex-col min-w-0">
            <div id="app-canvas-wrap" class="flex-1 flex flex-col min-h-full">
              <div id="page-signin-mount" class="flex-1 flex flex-col"></div>
              <div id="page-menu-mount" class="flex-1 flex flex-col"></div>
              <div id="page-events-mount" class="flex-1 flex flex-col"></div>
              <div id="page-attendance-mount" class="flex-1 flex flex-col"></div>
              <div id="page-about-mount" class="flex-1 flex flex-col"></div>
            </div>
          </main>
        </div>
        <div id="app-footer-mount" class="shrink-0"></div>
        <div id="app-modals-mount"></div>
        <div
          id="toast"
          role="status"
          aria-live="polite"
          class="fixed bottom-6 left-1/2 -translate-x-1/2 translate-y-[95px] bg-light-inverse-surface text-light-inverse-on-surface border border-light-outline-variant/20 py-2.5 px-5 rounded-full text-body-md font-medium shadow-toast transition-transform duration-surface-enter ease-surface-enter z-[1000] whitespace-nowrap pointer-events-none"
        ></div>
      `;
    }
  }

  function loadSequentially(index) {
    if (index >= SCRIPTS.length) {
      if (document.readyState !== 'loading' && global.AttendX?.Components?.Header) {
        document.dispatchEvent(new Event('DOMContentLoaded'));
      }
      return;
    }
    const s = document.createElement('script');
    s.src = SCRIPTS[index];
    s.onload = () => loadSequentially(index + 1);
    s.onerror = () => loadSequentially(index + 1);
    document.head.appendChild(s);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      ensureModularMounts();
      loadSequentially(0);
    });
  } else {
    ensureModularMounts();
    loadSequentially(0);
  }
})(window);
