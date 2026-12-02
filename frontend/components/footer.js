(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Components = AttendX.Components || {};

  function renderFooter() {
    const mount = document.getElementById('app-footer-mount');
    if (!mount) return;

    mount.innerHTML = `
      <footer class="py-gutter-md px-gutter-xl text-center border-t border-light-outline-variant bg-light-surface-container-lowest">
        <span class="font-body text-body-sm text-light-on-surface-variant">AttendX · Campus Event &amp; Attendance Platform</span>
      </footer>
    `;
  }

  AttendX.Components.Footer = {
    renderFooter
  };
})(window);
