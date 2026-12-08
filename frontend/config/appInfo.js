/**
 * ============================================================================
 * AttendXBEC — Contact & About Configuration (Single Source of Truth)
 * ============================================================================
 *
 * HOW TO EDIT OR HIDE ANY SECTION:
 * 1. Change any text string below and save this file.
 * 2. Leave any optional string as '' (empty) or array as [] to HIDE that item
 *    automatically — the layout and alignment adjust cleanly on their own.
 * 3. Set enableReportIssue / enableFeedback to false to hide either button.
 *
 * No HTML or CSS changes are needed when updating these details.
 * ============================================================================
 */
(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Config = AttendX.Config || {};

  AttendX.Config.AppInfo = {
    // Brand name used in email subjects and optional labels
    appName: 'AttendXBEC',

    // Label shown on the bottom-left sidebar button
    sidebarLabel: 'Contact & About',

    // Optional text under the sidebar button (leave '' to keep the sidebar clean)
    sidebarFooterText: '',

    // Single muted line displayed at the bottom of the Contact & About page (leave '' to hide)
    pageFooterText: 'AttendXBEC · Bapatla Engineering College',

    // Heading shown at the top of the Contact & About page
    pageTitle: 'Contact & About',

    // ------------------------------------------------------------------------
    // 1. ABOUT SUBSECTION
    // ------------------------------------------------------------------------
    about: {
      title: 'About',
      description:
        'Campus event attendance portal for Bapatla Engineering College (BEC) — built for fast check-ins, pre-registration imports, and branch-wise Excel reporting.',

      // Optional: Fill to display a version badge (e.g., 'v4.2'). Leave '' to hide.
      version: '',

      // Optional: Fill to display a credit line. Leave '' to hide.
      builtBy: '',

      // Optional: Fill to display feature chips (e.g., ['Live Check-In', 'Excel Export']).
      // Leave [] to hide.
      highlights: []
    },

    // ------------------------------------------------------------------------
    // 2. DATA & PRIVACY SUBSECTION (leave note as '' to hide)
    // ------------------------------------------------------------------------
    privacy: {
      title: 'Data & Privacy',
      note: 'Attendance records and pre-registration lists are used solely for Bapatla Engineering College campus event coordination and are exported only by authorized event coordinators.'
    },

    // ------------------------------------------------------------------------
    // 3. CONTACT, REPORT & FEEDBACK SUBSECTION
    // ------------------------------------------------------------------------
    contact: {
      title: 'Contact',

      // Primary support email (also receives Report Issue & Feedback submissions)
      email: 'attendxtracker@gmail.com',

      // Optional: Fill to show a phone number (e.g., '+91 98765 43210'). Leave '' to hide.
      phone: '',

      // Optional: Fill to show support hours (e.g., 'Mon–Sat · 9:00 AM – 5:00 PM IST').
      // Leave '' to hide.
      hours: '',

      // Optional: Add clickable links in the format { label: 'GitHub', url: 'https://...' }.
      // Leave [] to hide.
      links: []
    },

    // ------------------------------------------------------------------------
    // REPORT ISSUE & FEEDBACK POPUP ACTIONS
    // ------------------------------------------------------------------------
    supportActions: {
      enableReportIssue: true,
      enableFeedback: true,
      reportIssueLabel: 'Report Issue',
      feedbackLabel: 'Feedback'
    }
  };
})(window);
