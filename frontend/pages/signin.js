(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Pages = AttendX.Pages || {};

  function renderSignInPage() {
    const mount = document.getElementById('page-signin-mount');
    if (!mount) return;

    mount.innerHTML = `
      <section id="screen-login" class="screen hidden flex-1 flex-col items-center justify-center px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section">
        <div class="w-full max-w-[440px] flex flex-col items-center gap-gutter-lg">
          <div class="text-center">
            <h1 class="font-headline text-headline-lg text-light-on-surface text-balance">AttendX</h1>
          </div>

          <article class="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
            <div>
              <p id="auth-card-title" class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider mb-gutter-sm">
                Sign in to continue
              </p>

              <button
                type="button"
                id="btn-google-login"
                onclick="loginGoogle()"
                class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <svg class="w-5 h-5 select-none" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"></path>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"></path>
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"></path>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"></path>
                </svg>
                <span class="font-label text-label-lg">Continue with Google</span>
              </button>
            </div>

            <div id="auth-divider-or" class="flex items-center gap-gutter-md">
              <div class="h-px flex-1 bg-light-outline-variant"></div>
              <span class="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">OR</span>
              <div class="h-px flex-1 bg-light-outline-variant"></div>
            </div>

            <div id="auth-mode-tabs" role="tablist" aria-label="Authentication mode" class="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant">
              <button
                type="button"
                role="tab"
                id="tab-auth-signin"
                aria-selected="true"
                onclick="switchAuthMode('signin')"
                class="auth-tab px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-primary-container text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                id="tab-auth-signup"
                aria-selected="false"
                onclick="switchAuthMode('signup')"
                class="auth-tab px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Sign Up
              </button>
            </div>

            <div id="auth-status-banner" class="hidden py-gutter-sm px-gutter-md rounded-md font-body text-body-sm border border-light-outline-variant bg-light-surface-container-low text-light-on-surface"></div>

            <div id="auth-view-credentials" class="flex flex-col gap-gutter-md">
              <div id="field-login-email" class="flex flex-col gap-gutter-xs w-full">
                <label for="login-email" class="font-label text-label-md text-light-on-surface">Email Address</label>
                <div class="relative flex items-center">
                  <span class="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none" aria-hidden="true">mail</span>
                  <input
                    type="email"
                    id="login-email"
                    placeholder="Email"
                    autocomplete="email"
                    inputmode="email"
                    onkeydown="if(event.key==='Enter') loginEmail()"
                    class="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant pl-10 pr-gutter-md py-gutter-sm min-h-11 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
                  >
                </div>
              </div>

              <div id="field-login-password" class="flex flex-col gap-gutter-xs w-full">
                <div class="flex items-center justify-between">
                  <label for="login-password" class="font-label text-label-md text-light-on-surface">Password</label>
                  <button
                    type="button"
                    id="forgot-pwd-link"
                    onclick="switchAuthMode('reset')"
                    class="bg-transparent border-0 text-light-primary font-label text-label-md cursor-pointer p-0 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div class="relative flex items-center">
                  <span class="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none" aria-hidden="true">lock</span>
                  <input
                    type="password"
                    id="login-password"
                    placeholder="Password"
                    autocomplete="current-password"
                    onkeydown="if(event.key==='Enter') loginEmail()"
                    class="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant pl-10 pr-12 py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
                  >
                  <button
                    type="button"
                    onclick="togglePwd('login-password', this)"
                    aria-label="Toggle password visibility"
                    class="absolute right-1 inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                id="auth-submit-btn"
                onclick="loginEmail()"
                class="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-11 rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
              >
                Sign In
              </button>

              <div id="reset-back-wrap" class="hidden text-center">
                <button
                  type="button"
                  onclick="switchAuthMode('signin')"
                  class="inline-flex items-center gap-gutter-xs bg-transparent border-0 text-light-primary font-label text-label-md cursor-pointer p-0 hover:underline"
                >
                  <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  <span>Back to Sign In</span>
                </button>
              </div>
            </div>

            <div id="auth-view-otp" class="hidden flex-col gap-gutter-md">
              <div class="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                <div class="flex items-center gap-gutter-xs text-light-primary">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">mark_email_read</span>
                  <span id="otp-instruction-title" class="font-label text-label-lg text-light-on-surface">Open the link in your email</span>
                </div>
                <p id="otp-instruction-text" class="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                  We sent a link to <span id="otp-email-display" class="text-light-primary font-medium break-all"></span>. Open that email and click the link to continue. Check Spam if you don't see it.
                </p>
              </div>

              <div class="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  id="btn-resend-otp"
                  onclick="resendVerificationEmail()"
                  class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
                >
                  Resend Email
                </button>

                <details id="otp-manual-fallback" class="rounded-md border border-light-outline-variant/80 px-gutter-md py-2 bg-light-surface-container-low/50">
                  <summary class="font-label text-label-md text-light-on-surface-variant cursor-pointer select-none">
                    Have a verification code or copied link?
                  </summary>
                  <div class="flex flex-col gap-gutter-sm pt-gutter-sm">
                    <input
                      type="text"
                      id="otp-code"
                      placeholder="Enter 6-digit code or paste email link..."
                      onkeydown="if(event.key==='Enter') verifyEmailOtp()"
                      class="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm min-h-11 font-mono text-mono-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
                    >
                    <button
                      type="button"
                      id="btn-verify-otp"
                      onclick="verifyEmailOtp()"
                      class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-11 rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
                    >
                      Verify &amp; Continue
                    </button>
                  </div>
                </details>

                <button
                  type="button"
                  onclick="switchAuthMode('signin')"
                  class="inline-flex items-center justify-center gap-gutter-xs bg-transparent border-0 text-light-primary font-label text-label-md cursor-pointer mt-gutter-xs hover:underline"
                >
                  <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  <span>Back to Sign In</span>
                </button>
              </div>
            </div>

            <div id="auth-view-update-pwd" class="hidden flex-col gap-gutter-md">
              <div class="flex flex-col gap-gutter-xs">
                <label for="new-password" class="font-label text-label-md text-light-on-surface">New Password</label>
                <div class="relative flex items-center">
                  <span class="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none" aria-hidden="true">lock</span>
                  <input
                    type="password"
                    id="new-password"
                    placeholder="Min. 8 chars (letters + digits)"
                    autocomplete="new-password"
                    onkeydown="if(event.key==='Enter') document.getElementById('confirm-new-password')?.focus()"
                    class="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant pl-10 pr-12 py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
                  >
                  <button
                    type="button"
                    onclick="togglePwd('new-password', this)"
                    aria-label="Toggle new password visibility"
                    class="absolute right-1 inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
                  </button>
                </div>
              </div>

              <div class="flex flex-col gap-gutter-xs">
                <label for="confirm-new-password" class="font-label text-label-md text-light-on-surface">Confirm New Password</label>
                <div class="relative flex items-center">
                  <span class="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none" aria-hidden="true">lock</span>
                  <input
                    type="password"
                    id="confirm-new-password"
                    placeholder="Re-enter new password"
                    autocomplete="new-password"
                    onkeydown="if(event.key==='Enter') submitNewPassword()"
                    class="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant pl-10 pr-12 py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
                  >
                  <button
                    type="button"
                    onclick="togglePwd('confirm-new-password', this)"
                    aria-label="Toggle confirm password visibility"
                    class="absolute right-1 inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
                  </button>
                </div>
              </div>

              <div class="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  id="btn-update-pwd"
                  onclick="submitNewPassword()"
                  class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-11 rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
                >
                  Update Password
                </button>
                <button
                  type="button"
                  onclick="cancelPasswordRecovery()"
                  class="bg-transparent border-0 text-light-primary font-label text-label-md cursor-pointer mt-gutter-xs hover:underline"
                >
                  Cancel
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
    `;
  }

  function showAuthBanner(msg, type = 'info') {
    const banner = document.getElementById('auth-status-banner');
    if (!banner) return;
    if (!msg) {
      banner.className = 'hidden';
      banner.textContent = '';
      return;
    }
    banner.textContent = msg;
    const base = 'block py-gutter-sm px-gutter-md rounded-md font-body text-body-sm border ';
    if (type === 'error') {
      banner.className = base + 'bg-light-error-container border-light-error/30 text-light-on-error-container';
    } else if (type === 'success') {
      banner.className = base + 'bg-success-container border-success/30 text-on-success-container';
    } else {
      banner.className = base + 'bg-light-secondary-container/40 border-light-outline-variant text-light-on-surface';
    }
  }

  function switchAuthMode(mode) {
    const state = AttendX.State;
    state.authMode = mode;
    if (mode !== 'update-password') {
      state.isPasswordRecovery = false;
    }
    showAuthBanner('');

    const tabsWrap = document.getElementById('auth-mode-tabs');
    const tabSignin = document.getElementById('tab-auth-signin');
    const tabSignup = document.getElementById('tab-auth-signup');
    const credView = document.getElementById('auth-view-credentials');
    const otpView = document.getElementById('auth-view-otp');
    const updatePwdView = document.getElementById('auth-view-update-pwd');
    const pwdField = document.getElementById('field-login-password');
    const forgotLink = document.getElementById('forgot-pwd-link');
    const submitBtn = document.getElementById('auth-submit-btn');
    const resetBackWrap = document.getElementById('reset-back-wrap');
    const cardTitle = document.getElementById('auth-card-title');
    const googleBtn = document.getElementById('btn-google-login');
    const orDivider = document.getElementById('auth-divider-or');

    if (!credView) return;

    credView.style.display = 'none';
    otpView.style.display = 'none';
    updatePwdView.style.display = 'none';

    const activeTabClass =
      'auth-tab px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-primary-container text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer';
    const inactiveTabClass =
      'auth-tab px-gutter-md py-gutter-sm min-h-[44px] rounded-full text-light-on-surface-variant hover:bg-light-surface-container-high font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer';

    if (mode === 'signin') {
      cardTitle.textContent = 'Sign in to continue';
      googleBtn.style.display = 'inline-flex';
      orDivider.style.display = 'flex';
      tabsWrap.style.display = 'grid';
      tabSignin.className = activeTabClass;
      tabSignin.setAttribute('aria-selected', 'true');
      tabSignup.className = inactiveTabClass;
      tabSignup.setAttribute('aria-selected', 'false');
      credView.style.display = 'flex';
      pwdField.style.display = 'flex';
      forgotLink.style.display = 'inline';
      resetBackWrap.style.display = 'none';
      submitBtn.textContent = 'Sign In';
    } else if (mode === 'signup') {
      cardTitle.textContent = 'Create an account';
      googleBtn.style.display = 'inline-flex';
      orDivider.style.display = 'flex';
      tabsWrap.style.display = 'grid';
      tabSignin.className = inactiveTabClass;
      tabSignin.setAttribute('aria-selected', 'false');
      tabSignup.className = activeTabClass;
      tabSignup.setAttribute('aria-selected', 'true');
      credView.style.display = 'flex';
      pwdField.style.display = 'flex';
      forgotLink.style.display = 'none';
      resetBackWrap.style.display = 'none';
      submitBtn.textContent = 'Create Account';
    } else if (mode === 'reset') {
      cardTitle.textContent = 'Reset your password';
      googleBtn.style.display = 'none';
      orDivider.style.display = 'none';
      tabsWrap.style.display = 'none';
      credView.style.display = 'flex';
      pwdField.style.display = 'none';
      resetBackWrap.style.display = 'block';
      submitBtn.textContent = 'Send Reset Email';
    } else if (mode === 'otp') {
      const isRecovery = state.otpType === 'recovery';
      cardTitle.textContent = isRecovery ? 'Check your email to reset' : 'Verify your email';
      googleBtn.style.display = 'none';
      orDivider.style.display = 'none';
      tabsWrap.style.display = 'none';
      otpView.style.display = 'flex';
      const titleEl = document.getElementById('otp-instruction-title');
      if (titleEl) {
        titleEl.textContent = isRecovery ? 'Click the Reset Password link' : 'Click the confirmation link';
      }
      const emailEl = document.getElementById('otp-email-display');
      if (emailEl) emailEl.textContent = state.pendingEmail || 'your email';
      const otpInput = document.getElementById('otp-code');
      if (otpInput) otpInput.value = '';
      const fallbackDetails = document.getElementById('otp-manual-fallback');
      if (fallbackDetails) fallbackDetails.open = false;
    } else if (mode === 'update-password') {
      cardTitle.textContent = 'Set a new password';
      googleBtn.style.display = 'none';
      orDivider.style.display = 'none';
      tabsWrap.style.display = 'none';
      updatePwdView.style.display = 'flex';
      const newPwdEl = document.getElementById('new-password');
      const confirmPwdEl = document.getElementById('confirm-new-password');
      if (newPwdEl) newPwdEl.value = '';
      if (confirmPwdEl) confirmPwdEl.value = '';
      if (newPwdEl) newPwdEl.focus();
    }
  }

    async function loginEmail() {
    const { Supabase, AuthService, SecurityConfig, RateLimiter, AuditService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const state = AttendX.State;

    if (!Supabase.isConfigured()) {
      toast('Service configuration missing. Please check config.js.', 'error');
      return;
    }

    const email = document.getElementById('login-email').value.trim();
    const pass = document.getElementById('login-password').value;
    const submitBtn = document.getElementById('auth-submit-btn');

    if (!email || !AuthService.validateEmailFormat(email)) {
      toast('Please enter a valid email address', 'error');
      return;
    }

    if (state.authMode === 'reset') {
      submitBtn.disabled = true;
      const origText = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      showAuthBanner('');

      try {
        const { error } = await AuthService.resetPasswordForEmail(email);
        if (error) {
          const friendly = AuthService.formatAuthError(error, 'reset');
          showAuthBanner(friendly, 'error');
          toast(friendly, 'error');
          return;
        }

        state.pendingEmail = email;
        state.otpType = 'recovery';
        switchAuthMode('otp');
        showAuthBanner(
          `Password reset link sent to ${email}.`,
          'success'
        );
        toast('Reset link sent to your email!', 'success');
      } catch (err) {
        const friendly = AuthService.formatAuthError(err, 'reset');
        showAuthBanner(friendly, 'error');
        toast(friendly, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = origText;
      }
      return;
    }

    if (!pass) {
      toast('Please enter your password', 'error');
      return;
    }

    if (state.authMode === 'signup') {
      const pwdErr = AuthService.validatePasswordPolicy(pass);
      if (pwdErr) {
        showAuthBanner(pwdErr, 'error');
        toast(pwdErr, 'error');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating Account...';
      showAuthBanner('');

      try {
        const { data, error } = await AuthService.signUp(email, pass);

        if (error) {
          const friendly = AuthService.formatAuthError(error, 'signup');
          showAuthBanner(friendly, 'error');
          toast(friendly, 'error');
          return;
        }

        if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          switchAuthMode('signin');
          showAuthBanner(
            'An account with this email already exists. Please sign in with your password, or use "Forgot password?" to reset it.',
            'error'
          );
          toast('Account already exists. Please Sign In.', 'error');
          return;
        }

        if (data?.session) {
          SecurityConfig.clearSessionRole();
          state.user = AuthService.extractUserFromSession(data.session);
          AuditService.logAction('USER_SIGNUP_SUCCESS', {}, email);
          toast('Account created & logged in!', 'success');
          AttendX.App.afterLogin();
          return;
        }

        state.pendingEmail = email;
        state.otpType = 'signup';
        switchAuthMode('otp');
        showAuthBanner(`Account created! Confirmation link sent to ${email}.`, 'success');
        toast('Check your email to confirm your account!', 'info');
      } catch (err) {
        const friendly = AuthService.formatAuthError(err, 'signup');
        showAuthBanner(friendly, 'error');
        toast(friendly, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
      }
      return;
    }

    const rateKey = 'login_' + email.toLowerCase();
    const limitStatus = RateLimiter.checkLimit(
      rateKey,
      SecurityConfig.MAX_LOGIN_ATTEMPTS,
      SecurityConfig.LOGIN_LOCKOUT_MS
    );

    if (!limitStatus.allowed) {
      const mins = Math.ceil(limitStatus.retryAfterSec / 60);
      const lockMsg = `Too many failed sign-in attempts. Please wait ${mins} minute(s) before trying again.`;
      showAuthBanner(lockMsg, 'error');
      toast(lockMsg, 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing In...';
    showAuthBanner('');

    try {
      const { data, error } = await AuthService.signInWithPassword(email, pass);

      if (error) {
        RateLimiter.recordFailure(rateKey, SecurityConfig.LOGIN_LOCKOUT_MS);
        const rawMsg = (error.message || '').toLowerCase();
        if (rawMsg.includes('email not confirmed')) {
          state.pendingEmail = email;
          state.otpType = 'signup';
          switchAuthMode('otp');
          showAuthBanner(
            'Your email is not verified yet.',
            'error'
          );
          toast('Please verify your email first', 'error');
          return;
        }
        const friendly = AuthService.formatAuthError(error, 'signin');
        showAuthBanner(friendly, 'error');
        toast(friendly, 'error');
        return;
      }

      RateLimiter.resetLimit(rateKey);
      if (data?.session) {
        SecurityConfig.clearSessionRole();
        state.user = AuthService.extractUserFromSession(data.session);
        AuditService.logAction('USER_SIGNIN_SUCCESS', {}, email);
        toast('Signed in!', 'success');
        AttendX.App.afterLogin();
      }
    } catch (err) {
      const friendly = AuthService.formatAuthError(err, 'signin');
      showAuthBanner(friendly, 'error');
      toast(friendly, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In';
    }
  }

  async function verifyEmailOtp() {
    const { Supabase, AuthService, SecurityConfig } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const state = AttendX.State;

    if (!Supabase.isConfigured()) return;
    const rawInput = document.getElementById('otp-code').value.trim();
    const email = state.pendingEmail || document.getElementById('login-email').value.trim();

    if (!rawInput) {
      toast('Paste the link from your email or enter the verification code', 'error');
      return;
    }

    const btn = document.getElementById('btn-verify-otp');
    btn.disabled = true;
    btn.textContent = 'Verifying...';
    showAuthBanner('');

    const verifyType = state.otpType === 'recovery' ? 'recovery' : 'signup';

    try {
      if (!email) {
        btn.disabled = false;
        btn.textContent = 'Verify & Continue';
        switchAuthMode('signin');
        toast('Enter your email address first', 'error');
        return;
      }

      if (verifyType === 'recovery') {
        state.isPasswordRecovery = true;
      }

      let data = null;
      let error = null;

      if (/^https?:\/\//i.test(rawInput)) {
        try {
          const parsedUrl = new URL(rawInput);
          const hashParams = new URLSearchParams(parsedUrl.hash.replace(/^#/, ''));
          const searchParams = parsedUrl.searchParams;
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          const tokenHash = searchParams.get('token_hash') || hashParams.get('token_hash');
          const tokenParam = searchParams.get('token') || hashParams.get('token');

          if (accessToken && refreshToken) {
            ({ data, error } = await AuthService.setSessionTokens(accessToken, refreshToken));
          } else if (tokenHash) {
            ({ data, error } = await AuthService.verifyOtpPayload({
              token_hash: tokenHash,
              type: verifyType
            }));
          } else if (tokenParam) {
            ({ data, error } = await AuthService.verifyOtpPayload({
              email,
              token: tokenParam,
              type: verifyType
            }));
          } else {
            error = { message: 'Could not read verification token from that link. Please click the link directly in your email.' };
          }
        } catch (_urlErr) {
          error = { message: 'Invalid link format. Please click the link directly in your email.' };
        }
      } else {
        ({ data, error } = await AuthService.verifyOtpPayload({
          email,
          token: rawInput,
          type: verifyType
        }));
      }

      btn.disabled = false;
      btn.textContent = 'Verify & Continue';

      if (error) {
        const friendly = AuthService.formatAuthError(error, verifyType);
        showAuthBanner(friendly, 'error');
        toast(friendly, 'error');
        return;
      }

      if (verifyType === 'recovery') {
        switchAuthMode('update-password');
        showAuthBanner('Verified! Set your new password below.', 'success');
        toast('Verified! Enter new password.', 'success');
        return;
      }

      if (data?.session) {
        SecurityConfig.clearSessionRole();
        state.user = AuthService.extractUserFromSession(data.session);
        toast('Email verified & logged in!', 'success');
        AttendX.App.afterLogin();
      } else {
        switchAuthMode('signin');
        showAuthBanner('Email verified! You can now sign in with your password.', 'success');
        toast('Email verified! Please sign in.', 'success');
      }
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Verify & Continue';
      const friendly = AuthService.formatAuthError(err, verifyType);
      showAuthBanner(friendly, 'error');
    }
  }

  async function resendVerificationEmail() {
    const { Supabase, AuthService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const state = AttendX.State;

    if (!Supabase.isConfigured()) return;
    const email = state.pendingEmail || document.getElementById('login-email').value.trim();
    if (!email) {
      toast('Missing email address', 'error');
      return;
    }

    const btn = document.getElementById('btn-resend-otp');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    try {
      let error = null;
      if (state.otpType === 'recovery') {
        const res = await AuthService.resetPasswordForEmail(email);
        error = res.error;
      } else {
        const res = await AuthService.resendSignupEmail(email);
        error = res.error;
      }

      if (error) {
        const friendly = AuthService.formatAuthError(error, state.otpType === 'recovery' ? 'reset' : 'resend');
        showAuthBanner(friendly, 'error');
        toast(friendly, 'error');
      } else {
        showAuthBanner(`Verification email resent to ${email}.`, 'success');
        toast('Email resent!', 'success');
      }
    } catch (err) {
      const friendly = AuthService.formatAuthError(err, 'resend');
      showAuthBanner(friendly, 'error');
      toast(friendly, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Resend Email';
    }
  }

  async function submitNewPassword() {
    const { Supabase, AuthService, SecurityConfig } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;
    const state = AttendX.State;

    if (!Supabase.isConfigured()) return;
    const newPassEl = document.getElementById('new-password');
    const confirmPassEl = document.getElementById('confirm-new-password');
    const newPass = newPassEl ? newPassEl.value : '';
    const confirmPass = confirmPassEl ? confirmPassEl.value : '';

    const pwdErr = AuthService.validatePasswordPolicy(newPass);
    if (pwdErr) {
      showAuthBanner(pwdErr, 'error');
      toast(pwdErr, 'error');
      if (newPassEl) newPassEl.focus();
      return;
    }

    if (newPass !== confirmPass) {
      showAuthBanner('Passwords do not match. Please re-enter both fields.', 'error');
      toast('Passwords do not match.', 'error');
      if (confirmPassEl) confirmPassEl.focus();
      return;
    }

    const btn = document.getElementById('btn-update-pwd');
    btn.disabled = true;
    btn.textContent = 'Updating...';

    try {
      const { data, error } = await AuthService.updatePassword(newPass);

      if (error) {
        const friendly = AuthService.formatAuthError(error, 'update-password');
        showAuthBanner(friendly, 'error');
        toast(friendly, 'error');
        return;
      }

      if (AttendX.App?.clearPasswordRecoveryState) {
        AttendX.App.clearPasswordRecoveryState();
      } else {
        state.isPasswordRecovery = false;
      }

      if (newPassEl) newPassEl.value = '';
      if (confirmPassEl) confirmPassEl.value = '';

      SecurityConfig.clearSessionRole();
      if (data?.user) {
        state.user = AuthService.extractUserFromSession({ user: data.user });
      }
      switchAuthMode('signin');
      toast('Password updated successfully!', 'success');
      AttendX.App.afterLogin();
    } catch (err) {
      const friendly = AuthService.formatAuthError(err, 'update-password');
      showAuthBanner(friendly, 'error');
      toast(friendly, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Update Password';
    }
  }

  async function cancelPasswordRecovery() {
    if (AttendX.App?.clearPasswordRecoveryState) {
      AttendX.App.clearPasswordRecoveryState();
    } else {
      AttendX.State.isPasswordRecovery = false;
    }
    if (AttendX.App?.logout) {
      await AttendX.App.logout();
    } else {
      switchAuthMode('signin');
    }
  }

  function loginGoogle() {
    const { Supabase, AuthService, SecurityConfig } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;

    if (!Supabase.isConfigured()) {
      toast('Service configuration missing.', 'error');
      return;
    }
    SecurityConfig.clearSessionRole();
    AuthService.signInWithGoogle();
  }

  global.switchAuthMode = switchAuthMode;
  global.loginEmail = loginEmail;
  global.verifyEmailOtp = verifyEmailOtp;
  global.resendVerificationEmail = resendVerificationEmail;
  global.submitNewPassword = submitNewPassword;
  global.cancelPasswordRecovery = cancelPasswordRecovery;
  global.loginGoogle = loginGoogle;

  AttendX.Pages.SignIn = {
    renderSignInPage,
    showAuthBanner,
    switchAuthMode,
    loginEmail,
    verifyEmailOtp,
    resendVerificationEmail,
    submitNewPassword,
    cancelPasswordRecovery,
    loginGoogle
  };
})(window);
