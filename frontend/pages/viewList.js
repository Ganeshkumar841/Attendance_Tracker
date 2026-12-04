(function (global) {
  const AttendX = (global.AttendX = global.AttendX || {});
  AttendX.Pages = AttendX.Pages || {};

  let isDeletingParticipant = false;
  let isReAddingParticipant = false;
  let isSelectMode = false;
  const selectedEntryIds = new Set();

  const REMOVED_KEY_PREFIX = 'attendx_removed_';
  const MAX_REMOVED_ENTRIES = 50;

  function getRemovedStorageKey(eventId) {
    const cleanId = String(eventId || AttendX.State?.currentEvent?.id || '').trim().toUpperCase();
    return cleanId ? REMOVED_KEY_PREFIX + cleanId : null;
  }

  function loadRecentlyRemoved(eventId) {
    const key = getRemovedStorageKey(eventId);
    if (!key) return [];
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_REMOVED_ENTRIES) : [];
    } catch (_e) {
      return [];
    }
  }

  function saveRecentlyRemoved(eventId, list) {
    const key = getRemovedStorageKey(eventId);
    if (!key) return;
    try {
      const capped = (Array.isArray(list) ? list : []).slice(0, MAX_REMOVED_ENTRIES);
      if (capped.length === 0) {
        sessionStorage.removeItem(key);
      } else {
        sessionStorage.setItem(key, JSON.stringify(capped));
      }
    } catch (_e) {}
  }

  function addEntriesToRecentlyRemoved(eventId, entries) {
    if (!eventId || !Array.isArray(entries) || entries.length === 0) return;
    const current = loadRecentlyRemoved(eventId);
    const updated = [...current];

    entries.forEach(item => {
      if (!item || !item.rollNo) return;
      const rollUpper = String(item.rollNo).toUpperCase();
      const filteredIdx = updated.findIndex(x => String(x.rollNo).toUpperCase() === rollUpper);
      if (filteredIdx !== -1) {
        updated.splice(filteredIdx, 1);
      }
      updated.unshift({
        id: item.id,
        rollNo: rollUpper,
        year: Number(item.year) || 1,
        yearLabel: item.yearLabel || '1st',
        branch: String(item.branch || '').toUpperCase(),
        num: String(item.num || ''),
        status: item.status === 'preregistered' ? 'preregistered' : 'attended',
        recordedBy: item.recordedBy || 'Coordinator'
      });
    });

    saveRecentlyRemoved(eventId, updated.slice(0, MAX_REMOVED_ENTRIES));
  }

  function removeRollFromRecentlyRemoved(eventId, rollNo) {
    if (!eventId || !rollNo) return;
    const rollUpper = String(rollNo).toUpperCase();
    const current = loadRecentlyRemoved(eventId);
    const next = current.filter(item => String(item.rollNo).toUpperCase() !== rollUpper);
    if (next.length !== current.length) {
      saveRecentlyRemoved(eventId, next);
    }
  }

  function clearRecentlyRemoved(eventId) {
    const key = getRemovedStorageKey(eventId);
    if (!key) return;
    try {
      sessionStorage.removeItem(key);
    } catch (_e) {}
  }

  function resetSelectionState() {
    isSelectMode = false;
    selectedEntryIds.clear();
    if (AttendX.State) {
      AttendX.State.pendingBulkDelete = false;
    }
  }

  function removeIdFromSelection(deletedId) {
    if (deletedId === undefined || deletedId === null) return;
    selectedEntryIds.delete(String(deletedId));
  }

  function renderViewListTab() {
    const mount = document.getElementById('panel-list');
    if (!mount) return;

    mount.innerHTML = `
      <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
        <label for="att-search-input" class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">
          Search Participant by Roll Number
        </label>
        <div class="relative flex items-center">
          <span class="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none" aria-hidden="true">search</span>
          <input
            type="text"
            id="att-search-input"
            placeholder="Search roll number (e.g. Y25CSE001 or CSE001)..."
            maxlength="20"
            oninput="handleSearchRollInput(this.value)"
            class="w-full rounded-full bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-12 py-gutter-sm min-h-[44px] font-mono text-mono-md text-light-on-surface uppercase placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change ease-state-change"
          >
          <button
            type="button"
            id="att-search-clear-btn"
            onclick="clearSearchRollInput()"
            title="Clear search"
            aria-label="Clear search"
            class="hidden absolute right-1 inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
          </button>
        </div>
        <div id="student-status-banner" class="hidden py-gutter-sm px-gutter-md rounded-md font-body text-body-sm"></div>
      </div>

      <div id="filter-bar" class="flex items-center justify-between gap-gutter-sm flex-wrap">
        <div class="flex items-center gap-gutter-sm flex-wrap">
          <button
            type="button"
            data-filter="all"
            onclick="setFilter('all', this)"
            class="filter-chip px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md cursor-pointer border transition-colors duration-state-change bg-light-primary-container border-light-primary-container text-light-on-primary"
          >
            All
          </button>
          <button
            type="button"
            data-filter="attended"
            onclick="setFilter('attended', this)"
            class="filter-chip px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md cursor-pointer border transition-colors duration-state-change border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container"
          >
            Attended
          </button>
          <button
            type="button"
            data-filter="preregistered"
            onclick="setFilter('preregistered', this)"
            class="filter-chip px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md cursor-pointer border transition-colors duration-state-change border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container"
          >
            Pre-reg
          </button>
        </div>
        <div id="list-header-actions" class="flex items-center gap-gutter-sm flex-wrap"></div>
      </div>

      <div id="att-list-container">
        <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl text-center py-gutter-xl px-gutter-lg text-light-on-surface-variant">
          <p class="font-body text-body-md">No entries present yet.</p>
        </div>
      </div>

      <div id="recently-removed-container" class="hidden"></div>

      <div id="student-session-actions" class="hidden bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex-col gap-gutter-sm">
        <div class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Navigation</div>
        <div class="flex flex-col sm:flex-row gap-gutter-sm">
          <button
            type="button"
            onclick="leaveAttendanceScreen()"
            class="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
            <span>Check Another Event</span>
          </button>
          <button
            type="button"
            onclick="confirmLogout()"
            class="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change cursor-pointer"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    `;
  }

  function handleSearchRollInput(rawVal) {
    const clean = String(rawVal || '').trim().toUpperCase();
    const input = document.getElementById('att-search-input');
    if (input && input.value !== clean) {
      input.value = clean;
    }
    AttendX.State.studentSearchQuery = clean;

    const clearBtn = document.getElementById('att-search-clear-btn');
    if (clearBtn) {
      if (clean) {
        clearBtn.classList.remove('hidden');
      } else {
        clearBtn.classList.add('hidden');
      }
    }

    renderList();
  }

  function clearSearchRollInput() {
    const input = document.getElementById('att-search-input');
    if (input) input.value = '';
    AttendX.State.studentSearchQuery = '';
    const clearBtn = document.getElementById('att-search-clear-btn');
    if (clearBtn) clearBtn.classList.add('hidden');
    renderList();
  }

  function setFilter(filterKey, el) {
    AttendX.State.currentFilter = filterKey;

    const activeChipClass =
      'filter-chip px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md cursor-pointer border transition-colors duration-state-change bg-light-primary-container border-light-primary-container text-light-on-primary';
    const inactiveChipClass =
      'filter-chip px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md cursor-pointer border transition-colors duration-state-change border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container';

    document.querySelectorAll('.filter-chip').forEach(chip => {
      const isMatch = el ? chip === el : chip.getAttribute('data-filter') === filterKey;
      chip.className = isMatch ? activeChipClass : inactiveChipClass;
    });

    renderList();
  }

  function toggleSelectMode() {
    isSelectMode = !isSelectMode;
    if (!isSelectMode) {
      selectedEntryIds.clear();
    }
    renderList();
  }

  function toggleRowSelection(entryId, checked) {
    const key = String(entryId);
    if (checked) {
      selectedEntryIds.add(key);
    } else {
      selectedEntryIds.delete(key);
    }
    renderList();
  }

  function toggleSelectAllVisible(checked, visibleIds) {
    if (!Array.isArray(visibleIds)) return;
    if (checked) {
      visibleIds.forEach(id => selectedEntryIds.add(String(id)));
    } else {
      visibleIds.forEach(id => selectedEntryIds.delete(String(id)));
    }
    renderList();
  }

  function updateStatusBanner(allItems, searchQuery) {
    const banner = document.getElementById('student-status-banner');
    if (!banner) return;

    const { escapeHtml, formatTime } = AttendX.Utils.Sanitizer;
    const query = String(searchQuery || '').trim().toUpperCase();

    if (!query || query.length < 3) {
      banner.className = 'hidden';
      banner.innerHTML = '';
      return;
    }

    const exactMatch = allItems.find(
      a => a.rollNo === query || a.rollNo.endsWith(query)
    );

    if (exactMatch) {
      const safeRoll = escapeHtml(exactMatch.rollNo);
      const safeYear = escapeHtml(exactMatch.yearLabel);
      const safeBranch = escapeHtml(exactMatch.branch);
      const safeTime = escapeHtml(formatTime(exactMatch.timestamp));

      if (exactMatch.status === 'attended') {
        banner.className =
          'py-gutter-sm px-gutter-md rounded-md font-body text-body-sm bg-success-container text-on-success-container border border-success/30';
        banner.innerHTML = `<strong>Marked Attended:</strong> <span class="font-mono font-medium">${safeRoll}</span> (${safeYear} Year · ${safeBranch}) is marked <strong>Present</strong> at ${safeTime}.`;
      } else {
        banner.className =
          'py-gutter-sm px-gutter-md rounded-md font-body text-body-sm bg-light-secondary-container/45 text-light-on-secondary-container border border-light-outline-variant';
        banner.innerHTML = `<strong>Pre-Registered:</strong> <span class="font-mono font-medium">${safeRoll}</span> (${safeYear} Year · ${safeBranch}) is pre-registered but <strong>not yet marked attended</strong>.`;
      }
      return;
    }

    if (query.length >= 5) {
      const safeQuery = escapeHtml(query);
      banner.className =
        'py-gutter-sm px-gutter-md rounded-md font-body text-body-sm bg-light-error-container text-light-on-error-container border border-light-error/30';
      banner.innerHTML = `<strong>Not Marked Yet:</strong> No attendance record found matching <span class="font-mono font-medium">${safeQuery}</span> in this event.`;
    } else {
      banner.className = 'hidden';
      banner.innerHTML = '';
    }
  }

  function renderRecentlyRemovedSection(canModify, isExpired) {
    const container = document.getElementById('recently-removed-container');
    if (!container) return;

    const eventId = AttendX.State?.currentEvent?.id;
    if (isExpired && eventId) {
      clearRecentlyRemoved(eventId);
    }

    if (!canModify || isExpired || !eventId) {
      container.className = 'hidden';
      container.innerHTML = '';
      return;
    }

    const removedList = loadRecentlyRemoved(eventId);
    if (removedList.length === 0) {
      container.className = 'hidden';
      container.innerHTML = '';
      return;
    }

    const { escapeHtml } = AttendX.Utils.Sanitizer;

    const reAddAllBtnHtml =
      removedList.length > 1
        ? `
          <button
            type="button"
            id="btn-readd-all"
            onclick="reAddAllRemoved()"
            class="px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md bg-light-primary-container hover:bg-light-primary-hover text-light-on-primary transition-colors duration-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
          >
            Re-add All
          </button>
        `
        : '';

    const rowsHtml = removedList
      .map(item => {
        const safeRoll = escapeHtml(item.rollNo);
        const safeBranch = escapeHtml(item.branch || '');
        const safeYear = escapeHtml(item.yearLabel || '1st');
        return `
          <div class="flex items-center justify-between py-gutter-sm px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg gap-gutter-md">
            <div class="min-w-0 flex-1">
              <span class="font-mono text-mono-md text-light-on-surface">${safeRoll}</span>
              <span class="font-body text-body-sm text-light-on-surface-variant ml-gutter-sm">${safeYear} Year · ${safeBranch}</span>
            </div>
            <button
              type="button"
              data-readd-roll="${safeRoll}"
              class="readd-single-btn px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md bg-light-surface-container-lowest hover:bg-light-surface-container text-light-primary border border-light-outline-variant transition-colors duration-state-change cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
            >
              Re-add
            </button>
          </div>
        `;
      })
      .join('');

    container.className = 'bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm';
    container.innerHTML = `
      <div class="flex items-center justify-between gap-gutter-sm">
        <div class="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">Recently Removed</div>
        ${reAddAllBtnHtml}
      </div>
      <div class="flex flex-col gap-gutter-sm">
        ${rowsHtml}
      </div>
    `;

    container.querySelectorAll('.readd-single-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const roll = btn.getAttribute('data-readd-roll');
        if (roll) reAddRemovedEntry(roll);
      });
    });
  }

  function renderList() {
    const container = document.getElementById('att-list-container');
    const headerActions = document.getElementById('list-header-actions');
    if (!container) return;

    const state = AttendX.State;
    const { SecurityConfig, EventService } = AttendX.Backend;
    const { escapeHtml, formatTime } = AttendX.Utils.Sanitizer;

    const canModify =
      SecurityConfig.isCoordinator() &&
      SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id);

    const isExpired = EventService.isEventExpired(state.currentEvent);

    const studentActions = document.getElementById('student-session-actions');
    const clearBtn = document.getElementById('att-search-clear-btn');

    if (studentActions) {
      if (canModify) {
        studentActions.classList.add('hidden');
        studentActions.classList.remove('flex');
      } else {
        studentActions.classList.remove('hidden');
        studentActions.classList.add('flex');
      }
    }

    const searchQuery = String(state.studentSearchQuery || '').trim().toUpperCase();
    if (clearBtn) {
      if (searchQuery) {
        clearBtn.classList.remove('hidden');
      } else {
        clearBtn.classList.add('hidden');
      }
    }

    const allItems = Array.isArray(state.attendance) ? [...state.attendance] : [];
    const validIdsSet = new Set(allItems.map(a => String(a.id ?? a.rollNo)));
    Array.from(selectedEntryIds).forEach(id => {
      if (!validIdsSet.has(String(id))) {
        selectedEntryIds.delete(id);
      }
    });

    updateStatusBanner(allItems, searchQuery);

    let items = allItems;

    if (state.currentFilter !== 'all') {
      items = items.filter(a => a.status === state.currentFilter);
    }

    if (searchQuery) {
      items = items.filter(
        a =>
          a.rollNo.includes(searchQuery) ||
          a.branch.includes(searchQuery) ||
          String(a.yearLabel).toUpperCase().includes(searchQuery)
      );
    }

    items.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const visibleIds = items.map(a => String(a.id ?? a.rollNo));
    const allVisibleSelected =
      visibleIds.length > 0 && visibleIds.every(id => selectedEntryIds.has(id));
    const selectedCount = selectedEntryIds.size;

    if (headerActions) {
      if (canModify && allItems.length > 0) {
        let actionsHtml = '';
        if (isSelectMode) {
          actionsHtml += `
            <label class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                id="att-select-all-checkbox"
                ${allVisibleSelected ? 'checked' : ''}
                class="w-3.5 h-3.5 rounded-sm border-light-outline text-light-primary-container focus:ring-light-primary cursor-pointer"
              >
              <span>Select all</span>
            </label>
          `;
          if (selectedCount > 0) {
            actionsHtml += `
              <button
                type="button"
                id="btn-delete-selected"
                onclick="requestBulkDelete()"
                class="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md bg-light-error-container text-light-on-error-container border border-light-error/30 hover:opacity-90 transition-colors cursor-pointer"
              >
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                <span>Delete Selected (${selectedCount})</span>
              </button>
            `;
          }
        }
        actionsHtml += `
          <button
            type="button"
            id="btn-toggle-select-mode"
            onclick="toggleSelectMode()"
            class="px-gutter-md py-gutter-xs min-h-[44px] rounded-full font-label text-label-md cursor-pointer border transition-colors duration-state-change ${
              isSelectMode
                ? 'bg-light-secondary-container border-light-primary text-light-on-secondary-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container'
            }"
          >
            ${isSelectMode ? 'Done' : 'Select'}
          </button>
        `;
        headerActions.innerHTML = actionsHtml;

        const selectAllCheckbox = document.getElementById('att-select-all-checkbox');
        if (selectAllCheckbox) {
          selectAllCheckbox.addEventListener('change', e => {
            toggleSelectAllVisible(Boolean(e.target.checked), visibleIds);
          });
        }
      } else {
        if (allItems.length === 0 && isSelectMode) {
          resetSelectionState();
        }
        headerActions.innerHTML = '';
      }
    }

    if (items.length === 0) {
      let subText = 'No attendance records found for this event yet.';
      if (searchQuery) {
        subText = `No entries matching "${searchQuery}".`;
      } else if (state.currentFilter !== 'all') {
        subText = 'Try switching to a different status filter.';
      } else if (canModify && !isExpired) {
        subText = 'Start marking attendance in the Take Attendance tab.';
      }

      container.innerHTML = `
        <div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl text-center py-gutter-xl px-gutter-lg">
          <p class="font-title text-title-md text-light-on-surface mb-gutter-xs">No entries present</p>
          <p class="font-body text-body-sm text-light-on-surface-variant">${escapeHtml(subText)}</p>
        </div>
      `;
      renderRecentlyRemovedSection(canModify, isExpired);
      return;
    }

    container.innerHTML =
      '<div class="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-sm">' +
      '<div class="flex items-center justify-between px-gutter-xs"><h2 class="font-headline text-title-lg text-light-on-surface">Checked-In Students</h2><span class="font-label text-label-md text-light-on-surface-variant tabular-nums">' + items.length + ' shown</span></div>' +
      '<div class="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden divide-y divide-light-outline-variant">' +
      items
        .map(a => {
          const rawIdStr = String(a.id ?? a.rollNo);
          const safeId = escapeHtml(rawIdStr);
          const safeRoll = escapeHtml(a.rollNo);
          const safeYear = escapeHtml(a.yearLabel);
          const safeBranch = escapeHtml(a.branch);
          const safeTime = escapeHtml(formatTime(a.timestamp));
          const isAttended = a.status === 'attended';
          const isChecked = selectedEntryIds.has(rawIdStr);
          const badgeHtml = isAttended
            ? '<span class="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Attended</span>'
            : '<span class="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">Pre-reg</span>';

          const selectCheckboxHtml =
            canModify && isSelectMode
              ? `
                <input
                  type="checkbox"
                  data-select-id="${safeId}"
                  aria-label="Select ${safeRoll}"
                  ${isChecked ? 'checked' : ''}
                  class="att-row-checkbox w-4 h-4 rounded-sm border-light-outline text-light-primary-container focus:ring-light-primary cursor-pointer shrink-0"
                >
              `
              : '';

          const deleteActionHtml = canModify
            ? `
                <button
                  type="button"
                  data-delete-id="${safeId}"
                  data-delete-roll="${safeRoll}"
                  title="Delete Entry"
                  aria-label="Delete ${safeRoll}"
                  class="delete-participant-btn inline-flex items-center justify-center w-11 h-11 rounded-full text-light-error hover:bg-light-error-container transition-colors duration-state-change cursor-pointer"
                >
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
                </button>
              `
            : '';

          return `
            <div
              id="entry-${safeRoll}"
              data-entry-id="${safeId}"
              data-entry-roll="${safeRoll}"
              class="att-item flex items-center justify-between py-gutter-sm px-gutter-md ${
                isChecked ? 'bg-light-secondary-container/25' : 'hover:bg-light-surface-container-low/70'
              } gap-gutter-md transition-colors duration-state-change"
            >
              <div class="flex items-center gap-gutter-sm flex-1 min-w-0">
                ${selectCheckboxHtml}
                <div class="flex-1 min-w-0">
                  <div class="font-mono text-mono-md text-light-on-surface truncate">${safeRoll}</div>
                  <div class="font-body text-body-sm text-light-on-surface-variant tabular-nums">${safeYear} Year · ${safeBranch} · ${safeTime}</div>
                </div>
              </div>
              <div class="flex items-center gap-gutter-sm shrink-0">
                ${badgeHtml}
                ${deleteActionHtml}
              </div>
            </div>
          `;
        })
        .join('') +
      '</div></div>';

    if (canModify) {
      container.querySelectorAll('.att-row-checkbox').forEach(cb => {
        cb.addEventListener('change', e => {
          const entryId = cb.getAttribute('data-select-id');
          if (entryId !== null) {
            toggleRowSelection(entryId, Boolean(e.target.checked));
          }
        });
      });

      container.querySelectorAll('.delete-participant-btn').forEach(btn => {
        btn.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          const targetId = btn.getAttribute('data-delete-id');
          const targetRoll = btn.getAttribute('data-delete-roll');
          requestDelete(targetId, targetRoll);
        });
      });
    }

    renderRecentlyRemovedSection(canModify, isExpired);
  }

  function configureDeleteConfirmModal({ isBulk = false, count = 0, rollNo = '' }) {
    const titleEl = document.getElementById('modal-delete-confirm-title');
    const rollWrapEl = document.getElementById('delete-target-roll-wrap');
    const rollEl = document.getElementById('delete-target-roll');

    if (isBulk) {
      if (titleEl) {
        titleEl.textContent = `Delete Selected (${count})?`;
        titleEl.className = 'text-[1.12rem] font-semibold text-danger mb-5';
      }
      if (rollWrapEl) rollWrapEl.classList.add('hidden');
      if (rollEl) rollEl.textContent = '';
    } else {
      if (titleEl) {
        titleEl.textContent = 'Delete Entry?';
        titleEl.className = 'text-[1.12rem] font-semibold text-danger mb-2';
      }
      if (rollWrapEl) rollWrapEl.classList.remove('hidden');
      if (rollEl) rollEl.textContent = rollNo || '';
    }
  }

  function requestDelete(id, rollNo) {
    const state = AttendX.State;
    const { SecurityConfig, AuditService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;

    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id)
    ) {
      AuditService.logAction('UNAUTHORIZED_DELETE_REQUEST_BLOCKED', { id, rollNo });
      toast('Access denied: Student accounts cannot modify or delete attendance records.', 'error');
      return;
    }

    const entry = (state.attendance || []).find(
      a =>
        (rollNo && String(a.rollNo).toUpperCase() === String(rollNo).toUpperCase()) ||
        (id !== undefined && id !== null && String(a.id) === String(id)) ||
        String(a.rollNo).toUpperCase() === String(id).toUpperCase()
    );

    state.pendingBulkDelete = false;
    state.pendingDeleteId = entry ? entry.id : id;
    state.pendingDeleteRoll = entry ? entry.rollNo : rollNo || String(id);

    configureDeleteConfirmModal({
      isBulk: false,
      rollNo: state.pendingDeleteRoll
    });

    if (state.editAuthorized) {
      AttendX.Components.Modals.openModal('modal-delete-confirm');
    } else {
      AttendX.Components.Modals.openModal('modal-edit-auth');
    }
  }

  function requestBulkDelete() {
    const state = AttendX.State;
    const { SecurityConfig, AuditService } = AttendX.Backend;
    const { toast } = AttendX.Components.Toast;

    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id)
    ) {
      AuditService.logAction('UNAUTHORIZED_BULK_DELETE_REQUEST_BLOCKED', {});
      toast('Access denied: Student accounts cannot modify or delete attendance records.', 'error');
      return;
    }

    if (selectedEntryIds.size === 0) return;

    state.pendingBulkDelete = true;
    state.pendingDeleteId = null;
    state.pendingDeleteRoll = null;

    configureDeleteConfirmModal({
      isBulk: true,
      count: selectedEntryIds.size
    });

    if (state.editAuthorized) {
      AttendX.Components.Modals.openModal('modal-delete-confirm');
    } else {
      AttendX.Components.Modals.openModal('modal-edit-auth');
    }
  }

  async function confirmEditAuth() {
    const state = AttendX.State;
    const { toast } = AttendX.Components.Toast;
    const { EventService, SecurityConfig, AuditService } = AttendX.Backend;

    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id)
    ) {
      AuditService.logAction('UNAUTHORIZED_EDIT_AUTH_BLOCKED', {});
      AttendX.Components.Modals.closeModal('modal-edit-auth');
      toast('Access denied: Student accounts are read-only.', 'error');
      return;
    }

    const passInput = document.getElementById('edit-auth-pass');
    const pass = passInput ? passInput.value : '';

    const { valid, error } = await EventService.verifyActiveEventPassword(state.currentEvent, pass);
    if (!valid) {
      toast(error || 'Incorrect password', 'error');
      return;
    }

    state.editAuthorized = true;
    AttendX.Components.Modals.closeModal('modal-edit-auth');
    if (passInput) passInput.value = '';
    AttendX.Components.Modals.openModal('modal-delete-confirm');
  }

  async function executeDelete() {
    if (isDeletingParticipant) return;
    const state = AttendX.State;
    const { toast } = AttendX.Components.Toast;
    const { AttendanceService, Supabase, SecurityConfig, AuditService } = AttendX.Backend;

    if (
      !SecurityConfig.isCoordinator() ||
      !SecurityConfig.isEventCoordinatorVerified(state.currentEvent?.id) ||
      !state.editAuthorized
    ) {
      AuditService.logAction('UNAUTHORIZED_EXECUTE_DELETE_BLOCKED', {});
      AttendX.Components.Modals.closeModal('modal-delete-confirm');
      toast('Access denied: Unauthorized modification attempt.', 'error');
      return;
    }

    if (state.pendingBulkDelete) {
      await executeBulkDeleteInternal();
      return;
    }

    const targetId = state.pendingDeleteId;
    const targetRoll =
      state.pendingDeleteRoll ||
      document.getElementById('delete-target-roll')?.textContent?.trim();

    if ((targetId === null || targetId === undefined) && !targetRoll) {
      AttendX.Components.Modals.closeModal('modal-delete-confirm');
      return;
    }

    const delBtn = document.getElementById('btn-execute-delete');
    isDeletingParticipant = true;
    if (delBtn) {
      delBtn.disabled = true;
      delBtn.textContent = 'Deleting...';
    }

    const previousAttendance = [...(state.attendance || [])];
    const removedEntry = previousAttendance.find(a => {
      if (targetRoll && String(a.rollNo).toUpperCase() === String(targetRoll).toUpperCase()) return true;
      if (targetId !== null && targetId !== undefined && String(a.id) === String(targetId)) return true;
      return false;
    });

    state.attendance = previousAttendance.filter(a => {
      if (targetRoll && String(a.rollNo).toUpperCase() === String(targetRoll).toUpperCase()) {
        return false;
      }
      if (targetId !== null && targetId !== undefined && String(a.id) === String(targetId)) {
        return false;
      }
      return true;
    });

    AttendX.Components.Modals.closeModal('modal-delete-confirm');
    state.pendingDeleteId = null;
    state.pendingDeleteRoll = null;

    AttendX.Pages.Attendance.updateAttendanceUI();

    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        state.attendance = previousAttendance;
        AttendX.Pages.Attendance.updateAttendanceUI();
        toast('Network offline: Failed to delete entry. Row restored.', 'error');
        return;
      }

      if (Supabase.isConfigured() && state.currentEvent?.id) {
        const { error } = await AttendanceService.deleteEntry({
          id: targetId,
          rollNo: targetRoll,
          eventId: state.currentEvent.id
        });

        if (error) {
          state.attendance = previousAttendance;
          AttendX.Pages.Attendance.updateAttendanceUI();
          toast('Failed to delete entry. Student row restored.', 'error');
          return;
        }
      }

      if (removedEntry && state.currentEvent?.id) {
        addEntriesToRecentlyRemoved(state.currentEvent.id, [removedEntry]);
        selectedEntryIds.delete(String(removedEntry.id ?? removedEntry.rollNo));
      }
      AttendX.Pages.Attendance.updateAttendanceUI();
      toast('Entry deleted', 'info');
    } catch (_err) {
      state.attendance = previousAttendance;
      AttendX.Pages.Attendance.updateAttendanceUI();
      toast('Failed to delete entry. Student row restored.', 'error');
    } finally {
      isDeletingParticipant = false;
      if (delBtn) {
        delBtn.disabled = false;
        delBtn.textContent = 'Delete';
      }
    }
  }

  async function executeBulkDeleteInternal() {
    const state = AttendX.State;
    const { toast } = AttendX.Components.Toast;
    const { AttendanceService, Supabase } = AttendX.Backend;

    const idsToDelete = Array.from(selectedEntryIds);
    if (idsToDelete.length === 0) {
      state.pendingBulkDelete = false;
      AttendX.Components.Modals.closeModal('modal-delete-confirm');
      return;
    }

    const delBtn = document.getElementById('btn-execute-delete');
    isDeletingParticipant = true;
    if (delBtn) {
      delBtn.disabled = true;
      delBtn.textContent = 'Deleting...';
    }

    const previousAttendance = [...(state.attendance || [])];
    const idSet = new Set(idsToDelete.map(String));
    const entriesToRemove = previousAttendance.filter(a => idSet.has(String(a.id ?? a.rollNo)));
    const rollNosToDelete = entriesToRemove.map(a => a.rollNo);

    AttendX.Components.Modals.closeModal('modal-delete-confirm');

    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        toast('Network offline: Failed to delete selected entries.', 'error');
        return;
      }

      if (Supabase.isConfigured() && state.currentEvent?.id) {
        const { error } = await AttendanceService.deleteEntriesBulk({
          ids: entriesToRemove.map(a => a.id),
          rollNos: rollNosToDelete,
          eventId: state.currentEvent.id
        });

        if (error) {
          toast('Failed to delete selected entries.', 'error');
          return;
        }
      }

      state.attendance = previousAttendance.filter(a => !idSet.has(String(a.id ?? a.rollNo)));
      if (entriesToRemove.length > 0 && state.currentEvent?.id) {
        addEntriesToRecentlyRemoved(state.currentEvent.id, entriesToRemove);
      }

      resetSelectionState();
      AttendX.Pages.Attendance.updateAttendanceUI();
      toast(`${entriesToRemove.length} entries deleted`, 'info');
    } catch (_err) {
      toast('Failed to delete selected entries.', 'error');
    } finally {
      state.pendingBulkDelete = false;
      isDeletingParticipant = false;
      if (delBtn) {
        delBtn.disabled = false;
        delBtn.textContent = 'Delete';
      }
    }
  }

  async function reAddRemovedEntry(rollNo) {
    if (isReAddingParticipant) return;
    const state = AttendX.State;
    const { toast } = AttendX.Components.Toast;
    const { AttendanceService, EventService, SecurityConfig } = AttendX.Backend;

    const eventId = state.currentEvent?.id;
    if (!eventId || !SecurityConfig.isCoordinator() || !SecurityConfig.isEventCoordinatorVerified(eventId)) {
      return;
    }

    if (EventService.isEventExpired(state.currentEvent)) {
      clearRecentlyRemoved(eventId);
      AttendX.Pages.Attendance.updateAttendanceUI();
      toast('Session has ended. New attendance entries cannot be added.', 'error');
      return;
    }

    const removedList = loadRecentlyRemoved(eventId);
    const target = removedList.find(
      item => String(item.rollNo).toUpperCase() === String(rollNo).toUpperCase()
    );
    if (!target) return;

    if ((state.attendance || []).some(a => a.rollNo === target.rollNo)) {
      removeRollFromRecentlyRemoved(eventId, target.rollNo);
      AttendX.Pages.Attendance.updateAttendanceUI();
      toast('Already marked: ' + target.rollNo, 'error');
      return;
    }

    isReAddingParticipant = true;
    try {
      const { data, error } = await AttendanceService.insertEntry({
        eventId,
        rollNo: target.rollNo,
        year: target.year,
        yearLabel: target.yearLabel,
        branch: target.branch,
        num: target.num,
        status: target.status || 'attended',
        recordedBy: target.recordedBy || state.user?.name || 'Coordinator'
      });

      if (error) {
        if (EventService.isEventExpired(state.currentEvent)) {
          clearRecentlyRemoved(eventId);
          AttendX.Pages.Attendance.updateAttendanceUI();
          toast('Session has ended. New attendance entries cannot be added.', 'error');
          return;
        }
        if (error.code === '23505' || /duplicate|unique/i.test(error.message || '')) {
          removeRollFromRecentlyRemoved(eventId, target.rollNo);
          AttendX.Pages.Attendance.updateAttendanceUI();
          toast('Already marked: ' + target.rollNo, 'error');
          return;
        }
        toast(error.message || 'Unable to re-add entry.', 'error');
        return;
      }

      removeRollFromRecentlyRemoved(eventId, target.rollNo);
      if (data && !state.attendance.some(a => a.rollNo === data.rollNo)) {
        state.attendance.push(data);
      }
      AttendX.Pages.Attendance.updateAttendanceUI();
      toast('Re-added: ' + target.rollNo, 'success');
    } finally {
      isReAddingParticipant = false;
    }
  }

  async function reAddAllRemoved() {
    if (isReAddingParticipant) return;
    const state = AttendX.State;
    const { toast } = AttendX.Components.Toast;
    const { AttendanceService, EventService, SecurityConfig } = AttendX.Backend;

    const eventId = state.currentEvent?.id;
    if (!eventId || !SecurityConfig.isCoordinator() || !SecurityConfig.isEventCoordinatorVerified(eventId)) {
      return;
    }

    if (EventService.isEventExpired(state.currentEvent)) {
      clearRecentlyRemoved(eventId);
      AttendX.Pages.Attendance.updateAttendanceUI();
      toast('Session has ended. New attendance entries cannot be added.', 'error');
      return;
    }

    const removedList = loadRecentlyRemoved(eventId);
    if (removedList.length === 0) return;

    isReAddingParticipant = true;
    let addedCount = 0;

    try {
      for (const target of removedList) {
        if ((state.attendance || []).some(a => a.rollNo === target.rollNo)) {
          removeRollFromRecentlyRemoved(eventId, target.rollNo);
          continue;
        }

        const { data, error } = await AttendanceService.insertEntry({
          eventId,
          rollNo: target.rollNo,
          year: target.year,
          yearLabel: target.yearLabel,
          branch: target.branch,
          num: target.num,
          status: target.status || 'attended',
          recordedBy: target.recordedBy || state.user?.name || 'Coordinator'
        });

        if (!error && data) {
          removeRollFromRecentlyRemoved(eventId, target.rollNo);
          if (!state.attendance.some(a => a.rollNo === data.rollNo)) {
            state.attendance.push(data);
          }
          addedCount++;
        } else if (error && (error.code === '23505' || /duplicate|unique/i.test(error.message || ''))) {
          removeRollFromRecentlyRemoved(eventId, target.rollNo);
        }
      }

      AttendX.Pages.Attendance.updateAttendanceUI();
      if (addedCount > 0) {
        toast(`Re-added ${addedCount} entries`, 'success');
      } else {
        toast('Entries already present in list', 'info');
      }
    } finally {
      isReAddingParticipant = false;
    }
  }

  global.handleSearchRollInput = handleSearchRollInput;
  global.clearSearchRollInput = clearSearchRollInput;
  global.setFilter = setFilter;
  global.toggleSelectMode = toggleSelectMode;
  global.requestBulkDelete = requestBulkDelete;
  global.reAddRemovedEntry = reAddRemovedEntry;
  global.reAddAllRemoved = reAddAllRemoved;
  global.renderList = renderList;
  global.requestDelete = requestDelete;
  global.confirmEditAuth = confirmEditAuth;
  global.executeDelete = executeDelete;

  AttendX.Pages.ViewList = {
    renderViewListTab,
    handleSearchRollInput,
    clearSearchRollInput,
    setFilter,
    toggleSelectMode,
    requestBulkDelete,
    reAddRemovedEntry,
    reAddAllRemoved,
    loadRecentlyRemoved,
    addEntriesToRecentlyRemoved,
    removeRollFromRecentlyRemoved,
    clearRecentlyRemoved,
    resetSelectionState,
    removeIdFromSelection,
    renderList,
    requestDelete,
    confirmEditAuth,
    executeDelete
  };
})(window);
