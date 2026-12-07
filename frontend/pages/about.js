(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Pages = AttendX.Pages || {};

  let activeSupportMode = 'issue'; // 'issue' | 'feedback'

  function getAppInfo() {
    return (AttendX.Config && AttendX.Config.AppInfo) || {};
  }

  function escapeHtml(value) {
    if (AttendX.Utils?.Sanitizer?.escapeHtml) {
      return AttendX.Utils.Sanitizer.escapeHtml(String(value ?? ''));
    }
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isNonEmpty(str) {
    return typeof str === 'string' && str.trim().length > 0;
  }

  function copyContactEmail() {
    const email = (getAppInfo().contact?.email || '').trim();
    if (!email) return;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(email)
        .then(() => {
          AttendX.Components.Toast.toast('Email copied to clipboard.', 'success');
        })
        .catch(() => {
          AttendX.Components.Toast.toast(email, 'info');
        });
    } else {
      AttendX.Components.Toast.toast(email, 'info');
    }
  }

  function renderAboutPage() {
    const mount = document.getElementById('page-about-mount');
    if (!mount) return;

    const info = getAppInfo();
    const about = info.about || {};
    const contact = info.contact || {};
    const actions = info.supportActions || {};
    const privacy = info.privacy || {};

    const hasAboutContent =
      isNonEmpty(about.description) ||
      isNonEmpty(about.builtBy) ||
      (Array.isArray(about.highlights) && about.highlights.filter(isNonEmpty).length > 0);

    const validLinks = Array.isArray(contact.links)
      ? contact.links.filter(item => item && isNonEmpty(item.label) && isNonEmpty(item.url))
      : [];

    const hasReportBtn = Boolean(actions.enableReportIssue && isNonEmpty(contact.email));
    const hasFeedbackBtn = Boolean(actions.enableFeedback && isNonEmpty(contact.email));
    const hasSupportButtons = hasReportBtn || hasFeedbackBtn;

    const hasContactContent =
      isNonEmpty(contact.email) ||
      isNonEmpty(contact.phone) ||
      isNonEmpty(contact.hours) ||
      validLinks.length > 0 ||
      hasSupportButtons;

    const hasPrivacyContent = isNonEmpty(privacy.note);

    const versionBadgeHtml = isNonEmpty(about.version)
      ? `<span class="inline-flex items-center px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0">${escapeHtml(about.version.trim())}</span>`
      : '';

    const highlightsList = Array.isArray(about.highlights)
      ? about.highlights.filter(isNonEmpty)
      : [];
    const highlightsHtml = highlightsList.length
      ? `
        <div class="flex flex-wrap gap-2 pt-1">
          ${highlightsList
            .map(
              item =>
                `<span class="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">${escapeHtml(item.trim())}</span>`
            )
            .join('')}
        </div>
      `
      : '';

    const builtByHtml = isNonEmpty(about.builtBy)
      ? `
        <div class="pt-gutter-sm mt-auto border-t border-light-outline-variant/70 font-body text-body-sm text-light-on-surface-variant">
          ${escapeHtml(about.builtBy.trim())}
        </div>
      `
      : '';

    const aboutCardHtml = hasAboutContent
      ? `
        <section aria-labelledby="about-card-heading" class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md h-full">
          <div class="flex items-center gap-gutter-sm">
            <div class="w-10 h-10 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">info</span>
            </div>
            <h2 id="about-card-heading" class="font-headline text-title-lg text-light-on-surface">${escapeHtml(about.title || 'About')}</h2>
          </div>
          ${
            isNonEmpty(about.description)
              ? `<p class="font-body text-body-md text-light-on-surface-variant leading-relaxed">${escapeHtml(about.description.trim())}</p>`
              : ''
          }
          ${highlightsHtml}
          ${builtByHtml}
        </section>
      `
      : '';

    const contactRows = [];

    if (isNonEmpty(contact.email)) {
      const cleanEmail = contact.email.trim();
      contactRows.push(`
        <div class="flex items-center justify-between gap-gutter-sm rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 min-h-[48px]">
          <a
            href="mailto:${escapeHtml(cleanEmail)}"
            class="flex items-center gap-gutter-sm min-w-0 flex-1 text-light-on-surface hover:text-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span class="material-symbols-outlined text-[18px] text-light-primary shrink-0" aria-hidden="true">mail</span>
            <span class="font-label text-label-lg truncate">${escapeHtml(cleanEmail)}</span>
          </a>
          <button
            type="button"
            onclick="copyContactEmail()"
            title="Copy email address"
            aria-label="Copy email address"
            class="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary transition-colors duration-state-change ease-state-change cursor-pointer shrink-0"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">content_copy</span>
          </button>
        </div>
      `);
    }

    if (isNonEmpty(contact.phone)) {
      const cleanPhone = contact.phone.trim();
      contactRows.push(`
        <div class="flex items-center gap-gutter-sm rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 min-h-[44px]">
          <span class="material-symbols-outlined text-[18px] text-light-primary shrink-0" aria-hidden="true">call</span>
          <a href="tel:${escapeHtml(cleanPhone.replace(/\s+/g, ''))}" class="font-body text-body-md text-light-on-surface hover:text-light-primary transition-colors">${escapeHtml(cleanPhone)}</a>
        </div>
      `);
    }

    if (isNonEmpty(contact.hours)) {
      contactRows.push(`
        <div class="flex items-center gap-gutter-sm rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 min-h-[44px]">
          <span class="material-symbols-outlined text-[18px] text-light-on-surface-variant shrink-0" aria-hidden="true">schedule</span>
          <span class="font-body text-body-md text-light-on-surface-variant">${escapeHtml(contact.hours.trim())}</span>
        </div>
      `);
    }

    const linksHtml = validLinks.length
      ? `
        <div class="flex flex-wrap gap-2">
          ${validLinks
            .map(
              item => `
                <a
                  href="${escapeHtml(item.url.trim())}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-primary hover:bg-light-secondary-container/60 transition-colors"
                >
                  <span>${escapeHtml(item.label.trim())}</span>
                  <span class="material-symbols-outlined text-[15px]" aria-hidden="true">open_in_new</span>
                </a>
              `
            )
            .join('')}
        </div>
      `
      : '';

    const supportButtonsHtml = hasSupportButtons
      ? `
        <div class="flex flex-col sm:flex-row gap-gutter-sm pt-gutter-sm mt-auto border-t border-light-outline-variant/70">
          ${
            hasReportBtn
              ? `
                <button
                  type="button"
                  onclick="openSupportModal('issue')"
                  class="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span class="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">bug_report</span>
                  <span>${escapeHtml(actions.reportIssueLabel || 'Report Issue')}</span>
                </button>
              `
              : ''
          }
          ${
            hasFeedbackBtn
              ? `
                <button
                  type="button"
                  onclick="openSupportModal('feedback')"
                  class="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 min-h-[44px] rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">rate_review</span>
                  <span>${escapeHtml(actions.feedbackLabel || 'Feedback')}</span>
                </button>
              `
              : ''
          }
        </div>
      `
      : '';

    const contactCardHtml = hasContactContent
      ? `
        <section aria-labelledby="contact-card-heading" class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md h-full">
          <div class="flex items-center gap-gutter-sm">
            <div class="w-10 h-10 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">support_agent</span>
            </div>
            <h2 id="contact-card-heading" class="font-headline text-title-lg text-light-on-surface">${escapeHtml(contact.title || 'Contact')}</h2>
          </div>
          ${contactRows.length ? `<div class="flex flex-col gap-gutter-sm">${contactRows.join('')}</div>` : ''}
          ${linksHtml}
          ${supportButtonsHtml}
        </section>
      `
      : '';

    const privacyCardHtml = hasPrivacyContent
      ? `
        <section aria-labelledby="privacy-card-heading" class="bg-light-surface-container-low/70 border border-light-outline-variant rounded-xl p-gutter-lg flex items-start gap-gutter-md">
          <div class="w-10 h-10 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center shrink-0 mt-0.5">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">shield</span>
          </div>
          <div class="flex flex-col gap-1 min-w-0">
            <h2 id="privacy-card-heading" class="font-headline text-title-md text-light-on-surface">${escapeHtml(privacy.title || 'Data & Privacy')}</h2>
            <p class="font-body text-body-md text-light-on-surface-variant leading-relaxed">${escapeHtml(privacy.note.trim())}</p>
          </div>
        </section>
      `
      : '';

    const gridColsCls = hasAboutContent && hasContactContent ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1';

    mount.innerHTML = `
      <div id="screen-about" class="screen hidden w-full max-w-[960px] mx-auto flex-col gap-gutter-lg">
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h1 class="font-headline text-headline-lg sm:text-display-sm text-light-on-surface">${escapeHtml(info.pageTitle || 'Contact & About')}</h1>
          ${versionBadgeHtml}
        </div>

        ${
          hasAboutContent || hasContactContent
            ? `<div class="grid ${gridColsCls} gap-gutter-lg items-stretch">${aboutCardHtml}${contactCardHtml}</div>`
            : ''
        }

        ${privacyCardHtml}
      </div>
    `;
  }

  function openSupportModal(mode) {
    activeSupportMode = mode === 'feedback' ? 'feedback' : 'issue';
    const isFeedback = activeSupportMode === 'feedback';

    const iconEl = document.getElementById('modal-support-icon');
    const titleEl = document.getElementById('modal-support-title');
    const msgLabelEl = document.getElementById('support-message-label');
    const msgInputEl = document.getElementById('support-message-text');
    const emailInputEl = document.getElementById('support-sender-email');
    const submitBtnEl = document.getElementById('btn-submit-support');

    if (iconEl) iconEl.textContent = isFeedback ? 'rate_review' : 'bug_report';
    if (titleEl) titleEl.textContent = isFeedback ? 'Send Feedback' : 'Report an Issue';
    if (msgLabelEl) msgLabelEl.textContent = isFeedback ? 'Your Feedback' : 'Describe the Issue';
    if (msgInputEl) {
      msgInputEl.placeholder = isFeedback
        ? 'Share suggestions or ideas to improve AttendXBEC...'
        : 'Tell us what went wrong and which page or event you were using...';
      msgInputEl.value = '';
    }
    if (emailInputEl) {
      emailInputEl.value = AttendX.State?.user?.email || '';
    }
    if (submitBtnEl) {
      submitBtnEl.disabled = false;
      submitBtnEl.textContent = isFeedback ? 'Send Feedback' : 'Send Report';
    }

    AttendX.Components.Modals.openModal('modal-support-message');
  }

  async function submitSupportMessage() {
    const info = getAppInfo();
    const targetEmail = (info.contact?.email || 'attendxtracker@gmail.com').trim();
    const appName = (info.appName || 'AttendXBEC').trim();
    const isFeedback = activeSupportMode === 'feedback';

    const emailEl = document.getElementById('support-sender-email');
    const msgEl = document.getElementById('support-message-text');
    const submitBtn = document.getElementById('btn-submit-support');

    const senderEmail = (emailEl?.value || '').trim();
    const messageText = (msgEl?.value || '').trim();

    if (!senderEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
      AttendX.Components.Toast.toast('Please enter a valid email address.', 'error');
      if (emailEl) emailEl.focus();
      return;
    }

    if (messageText.length < 5) {
      AttendX.Components.Toast.toast(
        isFeedback ? 'Please enter your feedback before sending.' : 'Please describe the issue before sending.',
        'error'
      );
      if (msgEl) msgEl.focus();
      return;
    }

    const userName = AttendX.State?.user?.name || 'AttendX User';
    const userRole = AttendX.Backend?.SecurityConfig?.getSessionRole?.() || AttendX.State?.role || 'unspecified';
    const typeLabel = isFeedback ? 'Feedback' : 'Issue Report';
    const subject = `[${appName} ${typeLabel}] from ${userName}`;

    const plainBody = [
      `Type: ${typeLabel}`,
      `From: ${userName} (${senderEmail})`,
      `Portal Role: ${userRole}`,
      `Page: ${window.location.href}`,
      '',
      'Message:',
      messageText
    ].join('\n');

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0F172A; max-width: 560px;">
        <h2 style="margin: 0 0 12px; color: #1D4ED8;">${escapeHtml(appName)} — ${escapeHtml(typeLabel)}</h2>
        <p style="margin: 4px 0;"><strong>From:</strong> ${escapeHtml(userName)} (&lt;${escapeHtml(senderEmail)}&gt;)</p>
        <p style="margin: 4px 0;"><strong>Portal Role:</strong> ${escapeHtml(userRole)}</p>
        <p style="margin: 4px 0;"><strong>Page:</strong> ${escapeHtml(window.location.href)}</p>
        <div style="margin-top: 16px; padding: 14px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; white-space: pre-wrap;">${escapeHtml(messageText)}</div>
      </div>
    `;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    let deliveredViaServer = false;
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: targetEmail,
          replyTo: senderEmail,
          subject,
          text: plainBody,
          html: htmlBody
        })
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.sent) {
        deliveredViaServer = true;
      }
    } catch (_err) {
      deliveredViaServer = false;
    }

    if (deliveredViaServer) {
      AttendX.Components.Modals.closeModal('modal-support-message');
      AttendX.Components.Toast.toast(
        isFeedback ? 'Feedback sent. Thank you!' : 'Issue report sent successfully.',
        'success'
      );
      return;
    }

    // Graceful fallback when /api/send-email provider keys aren't configured or offline
    const mailtoUrl =
      `mailto:${encodeURIComponent(targetEmail)}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(plainBody)}`;

    AttendX.Components.Modals.closeModal('modal-support-message');
    AttendX.Components.Toast.toast(`Opening your email app to send to ${targetEmail}…`, 'info');
    window.location.href = mailtoUrl;
  }

  global.copyContactEmail = copyContactEmail;
  global.openSupportModal = openSupportModal;
  global.submitSupportMessage = submitSupportMessage;

  AttendX.Pages.About = {
    renderAboutPage,
    copyContactEmail,
    openSupportModal,
    submitSupportMessage
  };
})(window);
