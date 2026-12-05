(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Utils = AttendX.Utils || {};

  const BRANCH_EXPORT_LABEL_MAP = {
    ACS: 'CSE_ACS',
    AIT: 'IT_AIT',
    AEC: 'ECE_AEC',
    AEE: 'EEE_AEE',
    ACM: 'CSM_ACM',
    ACB: 'CSBS_ACB',
    ADS: 'CSD_ADS',
    ACE: 'Civil_ACE',
    AME: 'Mech_AME'
  };

  function getBranchFileLabel(branchCode) {
    const clean = String(branchCode || 'OTHER').trim().toUpperCase();
    return BRANCH_EXPORT_LABEL_MAP[clean] || ('Other_' + clean);
  }

  function groupByBranch(records) {
    const normalizeBranch = AttendX.Utils?.Sanitizer?.normalizeBranchCode;
    return (records || []).reduce((acc, item) => {
      const rawB = String(item.branch || 'OTHER').trim().toUpperCase();
      const b = typeof normalizeBranch === 'function' ? normalizeBranch(rawB) : rawB;
      (acc[b] = acc[b] || []).push(item);
      return acc;
    }, {});
  }

  function groupByYear(records) {
    return (records || []).reduce((acc, item) => {
      const label = (item.yearLabel || '1st') + ' Year';
      (acc[label] = acc[label] || []).push(item);
      return acc;
    }, {});
  }

  function buildBranchWorksheet(branch, students, formatTime) {
    const sorted = [...students].sort((a, b) => {
      const yearPrefixA = String(a.rollNo || '').match(/^[A-Z]+\d+/)?.[0] || '';
      const yearPrefixB = String(b.rollNo || '').match(/^[A-Z]+\d+/)?.[0] || '';
      if (yearPrefixA !== yearPrefixB) {
        return yearPrefixB.localeCompare(yearPrefixA);
      }
      return String(a.rollNo || '').localeCompare(String(b.rollNo || ''));
    });

    const rows = [
      ['Registered Number (Roll No)', 'Year', 'Branch', 'Status', 'Time', 'Recorded By'],
      ...sorted.map(s => [
        String(s.rollNo || '').toUpperCase(),
        (s.yearLabel || '1st') + ' Year',
        branch,
        s.status,
        formatTime(s.timestamp),
        s.recordedBy || '-'
      ])
    ];

    const ws = global.XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [
      { wch: 28 },
      { wch: 10 },
      { wch: 10 },
      { wch: 14 },
      { wch: 14 },
      { wch: 22 }
    ];
    return ws;
  }

  async function exportBranchWiseExcel(attendanceList, currentEvent, toastFn) {
    const { SecurityConfig, AuditService } = AttendX.Backend;
    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(currentEvent?.id)
    ) {
      AuditService.logAction('UNAUTHORIZED_EXPORTER_CALL_BLOCKED', { eventId: currentEvent?.id });
      if (typeof toastFn === 'function') {
        toastFn('Access denied: Student accounts cannot export attendance reports.', 'error');
      }
      return;
    }

    if (typeof global.XLSX === 'undefined') {
      if (typeof toastFn === 'function') {
        toastFn('Excel export library failed to load. Check your internet connection.', 'error');
      }
      return;
    }

    if (!Array.isArray(attendanceList) || attendanceList.length === 0) {
      if (typeof toastFn === 'function') toastFn('No attendance data to export', 'error');
      return;
    }

    const { sanitizeFilename, sanitizeSheetName, formatTime } = AttendX.Utils.Sanitizer;
    const safeEventName = sanitizeFilename(currentEvent?.name || 'Event');
    const byBranch = groupByBranch(attendanceList);
    const branchEntries = Object.entries(byBranch).sort((a, b) => a[0].localeCompare(b[0]));

    if (branchEntries.length === 0) {
      if (typeof toastFn === 'function') toastFn('No branch records available to export', 'error');
      return;
    }

    // Primary path: package all branch Excel workbooks into one clean folder inside a single ZIP
    if (typeof global.JSZip !== 'undefined') {
      try {
        const zip = new global.JSZip();
        const folderName = `Attendance_${safeEventName}`;
        const folder = zip.folder(folderName);

        branchEntries.forEach(([branch, students]) => {
          const wb = global.XLSX.utils.book_new();
          const ws = buildBranchWorksheet(branch, students, formatTime);
          global.XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(branch));
          const xlsxBinary = global.XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
          const branchFileName = `${sanitizeFilename(getBranchFileLabel(branch))}.xlsx`;
          folder.file(branchFileName, xlsxBinary);
        });

        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${folderName}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 5000);

        AuditService.logAction('ATTENDANCE_EXPORTED', {
          eventId: currentEvent?.id,
          branchesCount: branchEntries.length,
          recordsCount: attendanceList.length,
          format: 'zip'
        });

        if (typeof toastFn === 'function') {
          toastFn(`Downloaded ${folderName}.zip (${branchEntries.length} branch sheets)`, 'success');
        }
        return;
      } catch (_err) {
        // Fall through to single multi-sheet workbook fallback below
      }
    }

    // Graceful fallback if JSZip is unavailable: single multi-sheet .xlsx workbook (still 1 file, never multiple downloads)
    const combinedWb = global.XLSX.utils.book_new();
    branchEntries.forEach(([branch, students]) => {
      const ws = buildBranchWorksheet(branch, students, formatTime);
      global.XLSX.utils.book_append_sheet(combinedWb, ws, sanitizeSheetName(getBranchFileLabel(branch)));
    });
    const combinedName = `Attendance_${safeEventName}.xlsx`;
    global.XLSX.writeFile(combinedWb, combinedName);

    AuditService.logAction('ATTENDANCE_EXPORTED', {
      eventId: currentEvent?.id,
      branchesCount: branchEntries.length,
      recordsCount: attendanceList.length,
      format: 'xlsx-multisheet'
    });

    if (typeof toastFn === 'function') {
      toastFn(`Downloaded ${combinedName} (${branchEntries.length} branch tabs)`, 'success');
    }
  }

  AttendX.Utils.Exporter = {
    getBranchFileLabel,
    groupByBranch,
    groupByYear,
    exportBranchWiseExcel
  };
})(window);
