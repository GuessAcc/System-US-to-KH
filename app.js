(() => {
  'use strict';

  const STORAGE_KEY = 'us_kh_ledger_v1';
  const MIN_ROWS_DEFAULT = 8;

  const MAX_TOASTS = 4;

  const generateId = () =>
    'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);

  function round2(num) {
    const n = Number(num);
    if (!Number.isFinite(n)) return 0;
    const rounded = Math.round((n + Number.EPSILON) * 100) / 100;
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  function toCents(num) {
    const n = Number(num);
    if (!Number.isFinite(n)) return 0;
    return Math.round((n + Number.EPSILON) * 100);
  }

  function sanitizeFilename(title) {
    return (
      String(title ?? '')
        .replace(/[\\/:*?"<>|]/g, '_')
        .replace(/\s+/g, ' ')
        .replace(/[. ]+$/g, '')
        .trim() || 'sheet'
    );
  }

  function isMobileViewport() {
    return window.matchMedia && window.matchMedia('(max-width: 860px)').matches;
  }

  function normalizeEntry(raw, usedIds) {
    if (!raw || typeof raw !== 'object') return null;

    let id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId();
    while (usedIds.has(id)) {
      id = generateId();
    }
    usedIds.add(id);

    const name = typeof raw.name === 'string' ? raw.name.trim() : String(raw.name ?? '').trim();
    const parsedAmount = Number(raw.amount);
    const amount = Number.isFinite(parsedAmount) && parsedAmount >= 0 ? round2(parsedAmount) : 0;

    let weight = null;
    if (raw.weight !== null && raw.weight !== undefined && raw.weight !== '') {
      const parsedWeight = Number(raw.weight);
      if (Number.isFinite(parsedWeight) && parsedWeight >= 0) {
        weight = round2(parsedWeight);
      }
    }

    return { id, name, amount, weight };
  }

  function normalizeSheet(raw, usedSheetIds) {
    if (!raw || typeof raw !== 'object') return null;

    let id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId();
    while (usedSheetIds.has(id)) {
      id = generateId();
    }
    usedSheetIds.add(id);

    const title =
      typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Untitled Sheet';
    const parsedMinRows = Number(raw.minRows);
    const minRows =
      Number.isFinite(parsedMinRows) && parsedMinRows >= 1
        ? Math.floor(parsedMinRows)
        : MIN_ROWS_DEFAULT;

    const usedItemIds = new Set();
    const usa = Array.isArray(raw.usa)
      ? raw.usa.map((item) => normalizeEntry(item, usedItemIds)).filter(Boolean)
      : [];
    const khmer = Array.isArray(raw.khmer)
      ? raw.khmer.map((item) => normalizeEntry(item, usedItemIds)).filter(Boolean)
      : [];

    return { id, title, minRows, usa, khmer };
  }

  function normalizeState(parsed) {
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sheets)) {
      return null;
    }

    const usedSheetIds = new Set();
    const sheets = parsed.sheets
      .map((sheet) => normalizeSheet(sheet, usedSheetIds))
      .filter(Boolean);

    if (sheets.length === 0) return null;

    const activeSheetId = sheets.some((s) => s.id === parsed.activeSheetId)
      ? parsed.activeSheetId
      : sheets[0].id;

    let lastSavedAt = new Date().toISOString();
    if (parsed.lastSavedAt) {
      const d = new Date(parsed.lastSavedAt);
      if (!Number.isNaN(d.getTime())) {
        lastSavedAt = d.toISOString();
      }
    }

    return { activeSheetId, lastSavedAt, sheets };
  }

  // Initial data directly matching the uploaded spreadsheets
  function getDefaultData() {
    return {
      activeSheetId: 'sheet_k213_sales',
      lastSavedAt: new Date().toISOString(),
      sheets: [
        {
          id: 'sheet_k213_sales',
          title: 'K213 អ៊ិវ៉ាន់លក់',
          minRows: 8,
          usa: [
            { id: generateId(), name: 'Amy', amount: 590.0, weight: null },
            { id: generateId(), name: 'Laixing', amount: 6377.0, weight: null },
          ],
          khmer: [
            { id: generateId(), name: 'Chhith Sokmao', amount: 1664.0, weight: null },
            { id: generateId(), name: 'ស្រី', amount: 176.0, weight: null },
            { id: generateId(), name: 'ស្រី', amount: 270.0, weight: null },
            { id: generateId(), name: 'ស្រី', amount: 619.0, weight: null },
            { id: generateId(), name: 'Laixing', amount: 750.0, weight: null },
            { id: generateId(), name: 'Chhay Hort', amount: 143.0, weight: null },
            { id: generateId(), name: 'ស្រី', amount: 125.0, weight: null },
          ],
        },
        {
          id: 'sheet_k213',
          title: 'K213',
          minRows: 24,
          usa: [
            { id: generateId(), name: 'ចែ La', amount: 240.0, weight: 48.5 },
            { id: generateId(), name: 'ចែ La', amount: 196.0, weight: 39.2 },
            { id: generateId(), name: 'MK', amount: 192.0, weight: 38.35 },
            { id: generateId(), name: 'Sok Lin', amount: 34.2, weight: 5.7 },
            { id: generateId(), name: 'K213', amount: 40.0, weight: 5.7 },
          ],
          khmer: [
            { id: generateId(), name: 'SreyVyna', amount: 425.0, weight: 70.95 },
            { id: generateId(), name: 'Amy', amount: 80.4, weight: 13.4 },
            { id: generateId(), name: 'Moch', amount: 392.0, weight: 65.45 },
            { id: generateId(), name: 'Moch', amount: 177.0, weight: 29.5 },
            { id: generateId(), name: 'Laixing', amount: 147.0, weight: 24.65 },
            { id: generateId(), name: 'Linda', amount: 64.8, weight: 10.8 },
            { id: generateId(), name: 'Mie', amount: 41.5, weight: 5.95 },
            { id: generateId(), name: 'Pyn Ng', amount: 26.4, weight: 4.4 },
            { id: generateId(), name: 'Then Sothy', amount: 21.0, weight: 3.5 },
            { id: generateId(), name: 'SreyVyna', amount: 18.0, weight: 3.05 },
            { id: generateId(), name: 'Sokunna', amount: 10.5, weight: 1.5 },
            { id: generateId(), name: 'ស្រី', amount: 42.0, weight: 7.05 },
            { id: generateId(), name: 'Rothea', amount: 183.0, weight: 26.2 },
            { id: generateId(), name: 'Kong Sokhanin', amount: 33.0, weight: 6.6 },
            { id: generateId(), name: 'EC ឡាយ', amount: 268.5, weight: 44.75 },
            { id: generateId(), name: 'Hour', amount: 411.0, weight: 68.55 },
            { id: generateId(), name: 'Hour', amount: 283.0, weight: 51.8 },
            { id: generateId(), name: 'Sokunna', amount: 32.2, weight: 4.6 },
            { id: generateId(), name: 'Rothea', amount: 80.0, weight: 11.45 },
            { id: generateId(), name: 'SreyVyna', amount: 492.0, weight: 82.0 },
            { id: generateId(), name: 'Chetta', amount: 7.0, weight: null },
            { id: generateId(), name: 'Sothy Then', amount: 10.5, weight: 1.75 },
            { id: generateId(), name: 'Alisa', amount: 30.0, weight: 5.95 },
          ],
        },
      ],
    };
  }

  let state = loadFromStorage();
  let lastRenderedSheetId = null;
  let editingTarget = null; // { side: 'usa'|'khmer', id: string }
  let lastFlashedItem = null; // { side: 'usa'|'khmer', id: string }
  let flashTimer = null;
  let lastKpiTotals = null;
  let searchQuery = '';
  let modalMode = 'new'; // 'new' | 'rename'

  // DOM References
  const el = {
    saveStatus: document.getElementById('saveStatus'),
    btnSave: document.getElementById('btnSave'),
    btnSavePng: document.getElementById('btnSavePng'),
    btnSaveJpg: document.getElementById('btnSaveJpg'),
    btnPrint: document.getElementById('btnPrint'),
    btnExportMenu: document.getElementById('btnExportMenu'),
    exportMenu: document.getElementById('exportMenu'),
    btnExportCsv: document.getElementById('btnExportCsv'),
    btnExportJson: document.getElementById('btnExportJson'),
    inputImportJson: document.getElementById('inputImportJson'),
    btnResetSample: document.getElementById('btnResetSample'),
    sheetTabs: document.getElementById('sheetTabs'),
    btnNewSheet: document.getElementById('btnNewSheet'),
    btnRenameSheet: document.getElementById('btnRenameSheet'),
    btnDuplicateSheet: document.getElementById('btnDuplicateSheet'),
    btnDeleteSheet: document.getElementById('btnDeleteSheet'),
    kpiUsaAmount: document.getElementById('kpiUsaAmount'),
    kpiUsaWeight: document.getElementById('kpiUsaWeight'),
    kpiUsaCount: document.getElementById('kpiUsaCount'),
    kpiKhmerAmount: document.getElementById('kpiKhmerAmount'),
    kpiKhmerWeight: document.getElementById('kpiKhmerWeight'),
    kpiKhmerCount: document.getElementById('kpiKhmerCount'),
    kpiGrandAmount: document.getElementById('kpiGrandAmount'),
    kpiGrandWeight: document.getElementById('kpiGrandWeight'),
    kpiGrandCount: document.getElementById('kpiGrandCount'),
    entryForm: document.getElementById('entryForm'),
    entrySide: document.getElementById('entrySide'),
    entryName: document.getElementById('entryName'),
    entryAmount: document.getElementById('entryAmount'),
    entryWeight: document.getElementById('entryWeight'),
    btnSubmitEntry: document.getElementById('btnSubmitEntry'),
    btnCancelEdit: document.getElementById('btnCancelEdit'),
    customerNamesList: document.getElementById('customerNamesList'),
    searchInput: document.getElementById('searchInput'),
    btnClearSearch: document.getElementById('btnClearSearch'),
    chkShowBlankRows: document.getElementById('chkShowBlankRows'),
    printableSheet: document.getElementById('printableSheet'),
    sheetBannerTitle: document.getElementById('sheetBannerTitle'),
    ledgerBody: document.getElementById('ledgerBody'),
    usaTotalAmount: document.getElementById('usaTotalAmount'),
    usaTotalWeight: document.getElementById('usaTotalWeight'),
    khmerTotalAmount: document.getElementById('khmerTotalAmount'),
    khmerTotalWeight: document.getElementById('khmerTotalWeight'),
    printDateStamp: document.getElementById('printDateStamp'),
    toastContainer: document.getElementById('toastContainer'),
    sheetModal: document.getElementById('sheetModal'),
    sheetModalTitle: document.getElementById('sheetModalTitle'),
    sheetModalForm: document.getElementById('sheetModalForm'),
    sheetTitleInput: document.getElementById('sheetTitleInput'),
    btnCloseSheetModal: document.getElementById('btnCloseSheetModal'),
  };

  // Helpers
  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const normalized = normalizeState(parsed);
        if (normalized) {
          return normalized;
        }
      }
    } catch (err) {
      console.error('Failed to read localStorage:', err);
    }
    const defaults = getDefaultData();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
    } catch (err) {
      console.error('Failed to initialize localStorage:', err);
    }
    return defaults;
  }

  function saveToStorage(showToastMsg = false) {
    try {
      state.lastSavedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      updateSaveStatus();
      if (showToastMsg) {
        showToast('Saved to internal storage', 'success');
      }
      return true;
    } catch (err) {
      console.error('Failed to save:', err);
      showToast('Could not save to internal storage (storage full or blocked)', 'error');
      return false;
    }
  }

  function updateSaveStatus() {
    if (!state.lastSavedAt) {
      el.saveStatus.textContent = 'Not saved yet';
      return;
    }
    const d = new Date(state.lastSavedAt);
    if (Number.isNaN(d.getTime())) {
      el.saveStatus.textContent = 'Saved to internal storage';
      el.saveStatus.classList.remove('unsaved');
      return;
    }
    const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    el.saveStatus.textContent = `Saved to internal storage • ${timeStr}`;
    el.saveStatus.classList.remove('unsaved');
  }

  function getActiveSheet() {
    let sheet = state.sheets.find((s) => s.id === state.activeSheetId);
    if (!sheet) {
      sheet = state.sheets[0];
      state.activeSheetId = sheet.id;
    }
    return sheet;
  }

  function formatNumber(num) {
    return round2(num).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function formatMoney(num) {
    return formatNumber(num);
  }

  function formatWeight(num) {
    if (num === null || num === undefined || num === '') {
      return '';
    }
    const parsed = Number(num);
    if (!Number.isFinite(parsed)) {
      return '';
    }
    return formatNumber(parsed);
  }

  function formatWeightTotal(num) {
    return formatNumber(num);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, type = 'info') {
    while (el.toastContainer.children.length >= MAX_TOASTS) {
      el.toastContainer.firstElementChild.remove();
    }
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.setAttribute('role', 'status');
    t.textContent = message;
    el.toastContainer.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateY(6px)';
      t.style.transition = 'opacity 0.22s ease, transform 0.22s ease';
      setTimeout(() => t.remove(), 240);
    }, 2400);
  }

  function calcTotals(items) {
    let amountCents = 0;
    let weightCents = 0;
    for (const item of items) {
      amountCents += toCents(item.amount);
      if (item.weight !== null && item.weight !== undefined && item.weight !== '') {
        weightCents += toCents(item.weight);
      }
    }
    return {
      amount: round2(amountCents / 100),
      weight: round2(weightCents / 100),
      count: items.length,
    };
  }

  function updateCustomerDatalist() {
    const names = new Set();
    for (const sheet of state.sheets) {
      for (const item of sheet.usa) {
        const name = String(item.name ?? '').trim();
        if (name) names.add(name);
      }
      for (const item of sheet.khmer) {
        const name = String(item.name ?? '').trim();
        if (name) names.add(name);
      }
    }
    el.customerNamesList.innerHTML = Array.from(names)
      .sort((a, b) => a.localeCompare(b))
      .map((n) => `<option value="${escapeHtml(n)}"></option>`)
      .join('');
  }

  function renderTabs() {
    const prevScrollLeft = el.sheetTabs.scrollLeft;
    el.sheetTabs.innerHTML = state.sheets
      .map(
        (s) => `
        <button
          type="button"
          class="sheet-tab ${s.id === state.activeSheetId ? 'active' : ''}"
          data-sheet-id="${escapeHtml(s.id)}"
        >${escapeHtml(s.title)}</button>`
      )
      .join('');
    el.sheetTabs.scrollLeft = prevScrollLeft;

    if (lastRenderedSheetId !== state.activeSheetId) {
      lastRenderedSheetId = state.activeSheetId;
      const activeTab = el.sheetTabs.querySelector('.sheet-tab.active');
      if (activeTab) {
        const tabLeft = activeTab.offsetLeft;
        const tabRight = tabLeft + activeTab.offsetWidth;
        const viewLeft = el.sheetTabs.scrollLeft;
        const viewRight = viewLeft + el.sheetTabs.clientWidth;
        if (tabLeft < viewLeft || tabRight > viewRight) {
          el.sheetTabs.scrollTo({
            left: Math.max(0, tabLeft - (el.sheetTabs.clientWidth - activeTab.offsetWidth) / 2),
            behavior: 'smooth',
          });
        }
      }
    }

    const isLastSheet = state.sheets.length <= 1;
    el.btnDeleteSheet.disabled = isLastSheet;
    el.btnDeleteSheet.title = isLastSheet ? 'Cannot delete the last sheet' : 'Delete active sheet';
  }

  function renderCellSide(item, side, q) {
    if (!item) {
      return `
        <td class="col-name"></td>
        <td class="col-amount"></td>
        <td class="col-weight"></td>
        <td class="col-unit ${side === 'usa' ? 'usa-border-right' : ''}">lbs</td>
        <td class="col-actions no-print"></td>
      `;
    }

    const nameStr = String(item.name ?? '');
    const isEditing =
      editingTarget && editingTarget.side === side && editingTarget.id === item.id;
    const isFlashing =
      lastFlashedItem && lastFlashedItem.side === side && lastFlashedItem.id === item.id;
    const matchesSearch = q && nameStr.toLowerCase().includes(q);
    const classes = [];
    if (isEditing) classes.push('row-editing');
    else if (matchesSearch) classes.push('row-highlight');
    if (isFlashing) classes.push('row-flash');
    const rowClass = classes.join(' ');

    return `
      <td class="col-name cell-editable ${rowClass}">${escapeHtml(nameStr)}</td>
      <td class="col-amount cell-editable ${rowClass}">
        <span class="currency-prefix">$</span>${formatMoney(item.amount)}
      </td>
      <td class="col-weight cell-editable ${rowClass}">${formatWeight(item.weight)}</td>
      <td class="col-unit cell-editable ${rowClass} ${side === 'usa' ? 'usa-border-right' : ''}">lbs</td>
      <td class="col-actions no-print">
        <div class="cell-actions">
          <button
            type="button"
            class="icon-btn edit"
            title="Edit"
            data-action="edit"
            data-side="${side}"
            data-id="${escapeHtml(item.id)}"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button
            type="button"
            class="icon-btn delete"
            title="Delete"
            data-action="delete"
            data-side="${side}"
            data-id="${escapeHtml(item.id)}"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6"></path>
              <path d="M14 11v6"></path>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
            </svg>
          </button>
        </div>
      </td>
    `;
  }

  function flashRow(side, id) {
    lastFlashedItem = { side, id };
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      lastFlashedItem = null;
      flashTimer = null;
    }, 950);
  }

  function triggerSheetSwitchAnimation() {
    if (!el.printableSheet) return;
    el.printableSheet.classList.remove('is-switching');
    void el.printableSheet.offsetWidth;
    el.printableSheet.classList.add('is-switching');
  }

  function bumpKpiIfChanged(elNode, nextText, prevText) {
    if (prevText !== null && prevText !== nextText) {
      elNode.classList.remove('kpi-bump');
      void elNode.offsetWidth;
      elNode.classList.add('kpi-bump');
    }
  }

  function render() {
    const sheet = getActiveSheet();
    const q = searchQuery.trim().toLowerCase();
    const didSwitchSheet = lastRenderedSheetId !== null && lastRenderedSheetId !== sheet.id;
    renderTabs();
    if (didSwitchSheet) {
      triggerSheetSwitchAnimation();
    }
    el.sheetBannerTitle.textContent = sheet.title;

    const usaList = q
      ? sheet.usa.filter((i) => i.name.toLowerCase().includes(q))
      : sheet.usa;
    const khmerList = q
      ? sheet.khmer.filter((i) => i.name.toLowerCase().includes(q))
      : sheet.khmer;

    const maxDataRows = Math.max(usaList.length, khmerList.length);
    const keepBlanks = el.chkShowBlankRows.checked && !q;
    const minRows = keepBlanks ? Math.max(sheet.minRows || MIN_ROWS_DEFAULT, maxDataRows + 1) : Math.max(1, maxDataRows);

    const rowsHtml = [];
    for (let i = 0; i < minRows; i++) {
      rowsHtml.push(`
        <tr class="data-row">
          ${renderCellSide(usaList[i], 'usa', q)}
          ${renderCellSide(khmerList[i], 'khmer', q)}
        </tr>
      `);
    }
    el.ledgerBody.innerHTML = rowsHtml.join('');

    // Totals (always reflect the active view — full sheet when no search, filtered when searching)
    const usaTotals = calcTotals(usaList);
    const khmerTotals = calcTotals(khmerList);
    const grandAmount = round2((toCents(usaTotals.amount) + toCents(khmerTotals.amount)) / 100);
    const grandWeight = round2((toCents(usaTotals.weight) + toCents(khmerTotals.weight)) / 100);
    const grandCount = usaTotals.count + khmerTotals.count;

    el.usaTotalAmount.textContent = formatMoney(usaTotals.amount);
    el.usaTotalWeight.textContent = formatWeightTotal(usaTotals.weight);
    el.khmerTotalAmount.textContent = formatMoney(khmerTotals.amount);
    el.khmerTotalWeight.textContent = formatWeightTotal(khmerTotals.weight);

    const usaAmtText = '$' + formatMoney(usaTotals.amount);
    const khmerAmtText = '$' + formatMoney(khmerTotals.amount);
    const grandAmtText = '$' + formatMoney(grandAmount);

    el.kpiUsaAmount.textContent = usaAmtText;
    el.kpiUsaWeight.textContent = formatWeightTotal(usaTotals.weight) + ' lbs';
    el.kpiUsaCount.textContent = `${usaTotals.count} ${usaTotals.count === 1 ? 'item' : 'items'}`;

    el.kpiKhmerAmount.textContent = khmerAmtText;
    el.kpiKhmerWeight.textContent = formatWeightTotal(khmerTotals.weight) + ' lbs';
    el.kpiKhmerCount.textContent = `${khmerTotals.count} ${khmerTotals.count === 1 ? 'item' : 'items'}`;

    el.kpiGrandAmount.textContent = grandAmtText;
    el.kpiGrandWeight.textContent = formatWeightTotal(grandWeight) + ' lbs';
    el.kpiGrandCount.textContent = `${grandCount} ${grandCount === 1 ? 'item' : 'items'}`;

    if (lastKpiTotals && !didSwitchSheet) {
      bumpKpiIfChanged(el.kpiUsaAmount, usaAmtText, lastKpiTotals.usa);
      bumpKpiIfChanged(el.kpiKhmerAmount, khmerAmtText, lastKpiTotals.khmer);
      bumpKpiIfChanged(el.kpiGrandAmount, grandAmtText, lastKpiTotals.grand);
    }
    lastKpiTotals = { usa: usaAmtText, khmer: khmerAmtText, grand: grandAmtText };

    el.btnClearSearch.classList.toggle('hidden', !searchQuery);
    el.printDateStamp.textContent = `Printed: ${new Date().toLocaleString()}`;

    updateCustomerDatalist();
    updateSaveStatus();
  }

  function clearSearch() {
    searchQuery = '';
    el.searchInput.value = '';
  }

  function resetForm(shouldFocus = false) {
    editingTarget = null;
    el.entryName.value = '';
    el.entryAmount.value = '';
    el.entryWeight.value = '';
    el.btnSubmitEntry.textContent = '+ Insert';
    el.btnCancelEdit.classList.add('hidden');
    if (shouldFocus && !isMobileViewport()) {
      el.entryName.focus();
    }
  }

  function startEdit(side, id) {
    const sheet = getActiveSheet();
    const item = sheet[side].find((x) => x.id === id);
    if (!item) return;

    editingTarget = { side, id };
    el.entrySide.value = side;
    el.entryName.value = String(item.name ?? '');
    el.entryAmount.value = round2(item.amount);
    el.entryWeight.value = item.weight === null || item.weight === undefined ? '' : round2(item.weight);
    el.btnSubmitEntry.textContent = 'Update';
    el.btnCancelEdit.classList.remove('hidden');
    if (isMobileViewport()) {
      el.entryForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    el.entryName.focus();
    el.entryName.select();
    render();
  }

  function deleteEntry(side, id) {
    const sheet = getActiveSheet();
    const idx = sheet[side].findIndex((x) => x.id === id);
    if (idx === -1) return;
    const item = sheet[side][idx];
    if (!confirm(`Delete "${item.name}" ($${formatMoney(item.amount)}) from ${side.toUpperCase()}?`)) {
      return;
    }

    sheet[side].splice(idx, 1);
    if (editingTarget && editingTarget.side === side && editingTarget.id === id) {
      resetForm(false);
    }
    saveToStorage(false);
    render();
    showToast(`Deleted "${item.name}"`);
  }

  function openSheetModal(mode) {
    modalMode = mode;
    const sheet = getActiveSheet();
    if (mode === 'rename') {
      el.sheetModalTitle.textContent = 'Rename Sheet';
      el.sheetTitleInput.value = sheet.title;
    } else {
      el.sheetModalTitle.textContent = 'Create New Sheet';
      el.sheetTitleInput.value = '';
    }
    el.sheetModal.classList.remove('hidden');
    setTimeout(() => {
      el.sheetTitleInput.focus();
      el.sheetTitleInput.select();
    }, 10);
  }

  function closeSheetModal() {
    el.sheetModal.classList.add('hidden');
  }

  // Export CSV (UTF-8 with BOM for proper Khmer display in Excel)
  function exportCurrentSheetCsv() {
    const sheet = getActiveSheet();
    const maxRows = Math.max(sheet.usa.length, sheet.khmer.length);
    const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const lines = [];
    lines.push([csvCell(sheet.title), '', '', '', '', '', '', ''].join(','));
    lines.push(['USA', '', '', '', 'Khmer', '', '', ''].map(csvCell).join(','));
    lines.push(['Name', 'Amount ($)', 'Weight', 'Unit', 'Name', 'Amount ($)', 'Weight', 'Unit'].map(csvCell).join(','));

    for (let i = 0; i < maxRows; i++) {
      const u = sheet.usa[i];
      const k = sheet.khmer[i];
      const fmtCsvNum = (val) =>
        val !== null && val !== undefined && val !== '' && Number.isFinite(Number(val))
          ? round2(val).toFixed(2)
          : '';
      lines.push(
        [
          u ? u.name : '',
          u ? fmtCsvNum(u.amount) : '',
          u ? fmtCsvNum(u.weight) : '',
          'lbs',
          k ? k.name : '',
          k ? fmtCsvNum(k.amount) : '',
          k ? fmtCsvNum(k.weight) : '',
          'lbs',
        ]
          .map(csvCell)
          .join(',')
      );
    }

    const ut = calcTotals(sheet.usa);
    const kt = calcTotals(sheet.khmer);
    lines.push(
      ['TOTAL', ut.amount.toFixed(2), ut.weight.toFixed(2), 'lbs', 'TOTAL', kt.amount.toFixed(2), kt.weight.toFixed(2), 'lbs']
        .map(csvCell)
        .join(',')
    );

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const safeName = sanitizeFilename(sheet.title);
    downloadBlob(blob, `${safeName}.csv`);
    showToast('Exported CSV for Excel', 'success');
  }

  function exportJsonBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const datePart = new Date().toISOString().slice(0, 10);
    downloadBlob(blob, `us-kh-ledger-backup-${datePart}.json`);
    showToast('Backup JSON saved', 'success');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Export current sheet directly as a sharp PNG or JPG image (works 100% offline)
  async function exportCurrentSheetImage(format = 'png') {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (_) {
        // Ignore font-loading errors when offline
      }
    }

    const sheet = getActiveSheet();
    const q = searchQuery.trim().toLowerCase();
    const usaList = q
      ? sheet.usa.filter((i) => i.name.toLowerCase().includes(q))
      : sheet.usa;
    const khmerList = q
      ? sheet.khmer.filter((i) => i.name.toLowerCase().includes(q))
      : sheet.khmer;

    const maxDataRows = Math.max(usaList.length, khmerList.length);
    const keepBlanks = el.chkShowBlankRows.checked && !q;
    const totalRows = keepBlanks
      ? Math.max(sheet.minRows || MIN_ROWS_DEFAULT, maxDataRows + 1)
      : Math.max(1, maxDataRows);

    const fontFamily = "'Inter', 'Noto Sans Khmer', 'Khmer OS Battambang', 'Leelawadee UI', 'Segoe UI', sans-serif";

    // Logical dimensions (rendered at 2x when within safe canvas limits)
    const padX = 28;
    const padY = 24;
    const bannerH = 54;
    const bannerGap = 14;
    const regionHeaderH = 42;
    const rowH = 30;
    const totalRowH = 34;

    // Dynamically measure columns so long names and large amounts never overlap '$'
    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');
    mCtx.font = `700 14px ${fontFamily}`;

    const dollarW = mCtx.measureText('$').width;
    let nameColW = 190;
    let amountColW = 145;
    let weightColW = 115;
    const unitColW = 70;

    const usaTotals = calcTotals(usaList);
    const khmerTotals = calcTotals(khmerList);

    const inspectSide = (items, totals) => {
      for (const item of items) {
        const nw = Math.ceil(mCtx.measureText(String(item.name ?? '')).width + 20);
        if (nw > nameColW) nameColW = nw;

        const aw = Math.ceil(dollarW + 10 + mCtx.measureText(formatMoney(item.amount)).width + 16);
        if (aw > amountColW) amountColW = aw;

        const wt = formatWeight(item.weight);
        if (wt) {
          const ww = Math.ceil(mCtx.measureText(wt).width + 18);
          if (ww > weightColW) weightColW = ww;
        }
      }

      const totAw = Math.ceil(dollarW + 10 + mCtx.measureText(formatMoney(totals.amount)).width + 16);
      if (totAw > amountColW) amountColW = totAw;

      const totWw = Math.ceil(mCtx.measureText(formatWeightTotal(totals.weight)).width + 18);
      if (totWw > weightColW) weightColW = totWw;
    };

    inspectSide(usaList, usaTotals);
    inspectSide(khmerList, khmerTotals);

    nameColW = Math.min(nameColW, 300);

    // Column widths per side: Name, Amount, Weight, Unit
    const colWidths = [nameColW, amountColW, weightColW, unitColW];
    const sideW = colWidths.reduce((a, b) => a + b, 0);
    const tableW = sideW * 2;
    const tableH = regionHeaderH + totalRows * rowH + totalRowH;

    const canvasW = padX * 2 + tableW;
    const canvasH = padY * 2 + bannerH + bannerGap + tableH;

    let scale = 2;
    const maxDim = Math.max(canvasW, canvasH);
    const maxPixels = 16000000;
    if (maxDim * scale > 8192 || canvasW * canvasH * scale * scale > maxPixels) {
      scale = Math.max(
        1,
        Math.min(8192 / maxDim, Math.sqrt(maxPixels / (canvasW * canvasH)))
      );
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(canvasW * scale);
    canvas.height = Math.round(canvasH * scale);

    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // White background (important for JPG)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Green banner header
    const tableX = padX;
    const bannerY = padY;
    ctx.fillStyle = '#c9ead0';
    ctx.fillRect(tableX, bannerY, tableW, bannerH);

    ctx.fillStyle = '#1b6b28';
    ctx.font = `700 24px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(sheet.title ?? ''), tableX + tableW / 2, bannerY + bannerH / 2 + 1, tableW - 24);

    // Table origin
    const tableY = bannerY + bannerH + bannerGap;

    // Helper to draw one side (USA or Khmer)
    const drawSide = (items, totals, label, offsetX) => {
      // Region header ("USA" / "Khmer")
      ctx.fillStyle = '#ff0000';
      ctx.font = `700 18px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tableX + offsetX + sideW / 2, tableY + regionHeaderH / 2 + 1);

      // Column x-positions
      const x0 = tableX + offsetX;
      const x1 = x0 + colWidths[0]; // Name | Amount
      const x2 = x1 + colWidths[1]; // Amount | Weight
      const x3 = x2 + colWidths[2]; // Weight | Unit
      const x4 = x3 + colWidths[3]; // End
      const amountMaxW = Math.max(20, colWidths[1] - dollarW - 22);
      const weightMaxW = Math.max(20, colWidths[2] - 16);

      // Data rows
      ctx.font = `700 14px ${fontFamily}`;
      ctx.textBaseline = 'middle';
      for (let r = 0; r < totalRows; r++) {
        const y = tableY + regionHeaderH + r * rowH;
        const midY = y + rowH / 2 + 0.5;
        const item = items[r];

        ctx.fillStyle = '#000000';

        if (item) {
          // Name (centered)
          ctx.textAlign = 'center';
          ctx.fillText(String(item.name ?? ''), (x0 + x1) / 2, midY, colWidths[0] - 12);

          // Amount ($ left, number right)
          ctx.textAlign = 'left';
          ctx.fillText('$', x1 + 8, midY);
          ctx.textAlign = 'right';
          ctx.fillText(formatMoney(item.amount), x2 - 8, midY, amountMaxW);

          // Weight (right)
          const wText = formatWeight(item.weight);
          if (wText) {
            ctx.textAlign = 'right';
            ctx.fillText(wText, x3 - 8, midY, weightMaxW);
          }
        }

        // Unit ("lbs" always shown like the Excel sheet)
        ctx.textAlign = 'left';
        ctx.fillText('lbs', x3 + 8, midY);

        // Horizontal grid line
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(x4, y);
        ctx.stroke();
      }

      // Totals row
      const totalY = tableY + regionHeaderH + totalRows * rowH;
      const totalMidY = totalY + totalRowH / 2 + 0.5;

      ctx.fillStyle = '#ff0000';
      ctx.font = `700 14px ${fontFamily}`;
      ctx.textBaseline = 'middle';

      ctx.textAlign = 'left';
      ctx.fillText('$', x1 + 8, totalMidY);
      ctx.textAlign = 'right';
      ctx.fillText(formatMoney(totals.amount), x2 - 8, totalMidY, amountMaxW);

      ctx.textAlign = 'right';
      ctx.fillText(formatWeightTotal(totals.weight), x3 - 8, totalMidY, weightMaxW);

      ctx.textAlign = 'left';
      ctx.fillText('lbs', x3 + 8, totalMidY);

      // Vertical inner grid lines (below region header)
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      for (const vx of [x1, x2, x3]) {
        ctx.beginPath();
        ctx.moveTo(vx, tableY + regionHeaderH);
        ctx.lineTo(vx, tableY + tableH);
        ctx.stroke();
      }
    };

    drawSide(usaList, usaTotals, 'USA', 0);
    drawSide(khmerList, khmerTotals, 'Khmer', sideW);

    // Bold borders: header underline, totals top line, center divider, outer frame
    ctx.strokeStyle = '#000000';

    // Region header bottom border
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tableX, tableY + regionHeaderH);
    ctx.lineTo(tableX + tableW, tableY + regionHeaderH);
    ctx.stroke();

    // Totals row top border
    const totalTopY = tableY + regionHeaderH + totalRows * rowH;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tableX, totalTopY);
    ctx.lineTo(tableX + tableW, totalTopY);
    ctx.stroke();

    // Center divider between USA and Khmer
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tableX + sideW, tableY);
    ctx.lineTo(tableX + sideW, tableY + tableH);
    ctx.stroke();

    // Outer table border
    ctx.lineWidth = 2.5;
    ctx.strokeRect(tableX, tableY, tableW, tableH);

    // Export as PNG or JPG
    const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const ext = format === 'jpg' ? 'jpg' : 'png';
    const safeName = sanitizeFilename(sheet.title);
    const filterNote = q ? ' (filtered)' : '';

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          showToast(`Could not create ${ext.toUpperCase()} image`, 'error');
          return;
        }
        downloadBlob(blob, `${safeName}.${ext}`);
        showToast(`Saved ${safeName}.${ext}${filterNote} to Downloads`, 'success');
      },
      mime,
      format === 'jpg' ? 0.95 : undefined
    );
  }

  function setDropdownOpen(isOpen) {
    el.btnExportMenu.parentElement.classList.toggle('open', isOpen);
    el.btnExportMenu.setAttribute('aria-expanded', String(isOpen));
  }

  // Event Listeners
  el.entryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const sheet = getActiveSheet();
    const side = el.entrySide.value === 'khmer' ? 'khmer' : 'usa';
    const name = el.entryName.value.trim();
    const amountRaw = el.entryAmount.value.trim();
    const amountParsed = Number(amountRaw);
    const weightRaw = el.entryWeight.value.trim();
    const weightParsed = weightRaw === '' ? null : Number(weightRaw);

    if (!name) {
      showToast('Please enter a name', 'error');
      el.entryName.focus();
      return;
    }
    if (amountRaw === '' || !Number.isFinite(amountParsed) || amountParsed < 0) {
      showToast('Please enter a valid amount', 'error');
      el.entryAmount.focus();
      return;
    }
    if (weightParsed !== null && (!Number.isFinite(weightParsed) || weightParsed < 0)) {
      showToast('Please enter a valid weight', 'error');
      el.entryWeight.focus();
      return;
    }

    const amount = round2(amountParsed);
    const weight = weightParsed === null ? null : round2(weightParsed);
    const q = searchQuery.trim().toLowerCase();
    const hiddenBySearch = Boolean(q && !name.toLowerCase().includes(q));

    if (editingTarget) {
      const oldList = sheet[editingTarget.side];
      const targetId = editingTarget.id;
      const idx = oldList.findIndex((x) => x.id === targetId);
      if (idx !== -1) {
        if (editingTarget.side === side) {
          oldList[idx] = { id: targetId, name, amount, weight };
        } else {
          oldList.splice(idx, 1);
          sheet[side].push({ id: targetId, name, amount, weight });
        }
        flashRow(side, targetId);
      }
      saveToStorage(false);
      resetForm(false);
      render();
      showToast(
        hiddenBySearch ? `Updated "${name}" (hidden by search filter)` : `Updated "${name}"`,
        'success'
      );
    } else {
      const newId = generateId();
      sheet[side].push({ id: newId, name, amount, weight });
      flashRow(side, newId);
      saveToStorage(false);
      resetForm(true);
      render();
      showToast(
        hiddenBySearch
          ? `Inserted "${name}" to ${side.toUpperCase()} (hidden by search filter)`
          : `Inserted "${name}" to ${side.toUpperCase()}`,
        'success'
      );
    }
  });

  el.btnCancelEdit.addEventListener('click', () => {
    resetForm(false);
    render();
  });

  el.ledgerBody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const side = btn.dataset.side;
    const id = btn.dataset.id;
    if (action === 'edit') startEdit(side, id);
    if (action === 'delete') deleteEntry(side, id);
  });

  el.sheetTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('button[data-sheet-id]');
    if (!tab) return;
    const nextId = tab.dataset.sheetId;
    if (nextId !== state.activeSheetId) {
      state.activeSheetId = nextId;
      clearSearch();
      resetForm(false);
      saveToStorage(false);
      render();
    }
  });

  el.btnSave.addEventListener('click', () => saveToStorage(true));
  el.btnSavePng.addEventListener('click', () => {
    saveToStorage(false);
    exportCurrentSheetImage('png');
  });
  el.btnSaveJpg.addEventListener('click', () => {
    saveToStorage(false);
    exportCurrentSheetImage('jpg');
  });

  el.btnPrint.addEventListener('click', () => {
    saveToStorage(false);
    setDropdownOpen(false);
    el.printDateStamp.textContent = `Printed: ${new Date().toLocaleString()}`;
    window.print();
  });

  window.addEventListener('beforeprint', () => {
    setDropdownOpen(false);
    closeSheetModal();
    el.printDateStamp.textContent = `Printed: ${new Date().toLocaleString()}`;
  });

  // Dropdown
  el.btnExportMenu.setAttribute('aria-haspopup', 'menu');
  el.btnExportMenu.setAttribute('aria-expanded', 'false');
  el.btnExportMenu.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = el.btnExportMenu.parentElement.classList.contains('open');
    setDropdownOpen(!isOpen);
  });

  document.addEventListener('click', () => {
    setDropdownOpen(false);
  });

  el.btnExportCsv.addEventListener('click', exportCurrentSheetCsv);
  el.btnExportJson.addEventListener('click', exportJsonBackup);

  el.inputImportJson.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const normalized = normalizeState(parsed);
        if (!normalized) {
          throw new Error('Invalid backup format');
        }
        state = normalized;
        lastRenderedSheetId = null;
        clearSearch();
        resetForm(false);
        saveToStorage(false);
        render();
        showToast('Backup restored successfully', 'success');
      } catch (err) {
        showToast('Invalid JSON backup file', 'error');
      }
    };
    reader.onerror = () => {
      showToast('Could not read backup file', 'error');
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  el.btnResetSample.addEventListener('click', () => {
    if (!confirm('Reset all data back to the original K213 sample sheets? This will overwrite your current saved data.')) {
      return;
    }
    state = getDefaultData();
    lastRenderedSheetId = null;
    clearSearch();
    resetForm(false);
    saveToStorage(false);
    render();
    showToast('Reset to original sample data');
  });

  // Sheet CRUD
  el.btnNewSheet.addEventListener('click', () => openSheetModal('new'));
  el.btnRenameSheet.addEventListener('click', () => openSheetModal('rename'));
  el.sheetBannerTitle.addEventListener('dblclick', () => openSheetModal('rename'));

  el.btnDuplicateSheet.addEventListener('click', () => {
    const current = getActiveSheet();
    const minRows =
      Number.isFinite(Number(current.minRows)) && Number(current.minRows) >= 1
        ? Math.floor(Number(current.minRows))
        : MIN_ROWS_DEFAULT;
    const copy = {
      id: generateId(),
      title: `${current.title} (Copy)`,
      minRows,
      usa: current.usa.map((i) => ({ ...i, id: generateId() })),
      khmer: current.khmer.map((i) => ({ ...i, id: generateId() })),
    };
    state.sheets.push(copy);
    state.activeSheetId = copy.id;
    clearSearch();
    resetForm(false);
    saveToStorage(false);
    render();
    showToast('Sheet duplicated', 'success');
  });

  el.btnDeleteSheet.addEventListener('click', () => {
    if (state.sheets.length <= 1) return;
    const current = getActiveSheet();
    if (!confirm(`Delete sheet "${current.title}" and all of its entries?`)) return;
    state.sheets = state.sheets.filter((s) => s.id !== current.id);
    state.activeSheetId = state.sheets[0].id;
    clearSearch();
    resetForm(false);
    saveToStorage(false);
    render();
    showToast(`Deleted sheet "${current.title}"`);
  });

  el.sheetModalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = el.sheetTitleInput.value.trim();
    if (!title) return;

    if (modalMode === 'rename') {
      getActiveSheet().title = title;
      showToast('Sheet renamed', 'success');
    } else {
      const newSheet = {
        id: generateId(),
        title,
        minRows: MIN_ROWS_DEFAULT,
        usa: [],
        khmer: [],
      };
      state.sheets.push(newSheet);
      state.activeSheetId = newSheet.id;
      clearSearch();
      resetForm(false);
      showToast(`Created sheet "${title}"`, 'success');
    }
    saveToStorage(false);
    closeSheetModal();
    render();
  });

  el.btnCloseSheetModal.addEventListener('click', closeSheetModal);
  el.sheetModal.addEventListener('click', (e) => {
    if (e.target === el.sheetModal) closeSheetModal();
  });

  // Search & blank rows toggle
  el.searchInput.addEventListener('input', () => {
    searchQuery = el.searchInput.value;
    render();
  });

  el.btnClearSearch.addEventListener('click', () => {
    clearSearch();
    render();
    el.searchInput.focus();
  });

  el.chkShowBlankRows.addEventListener('change', render);

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveToStorage(true);
    } else if (e.key === 'Escape') {
      if (el.btnExportMenu.parentElement.classList.contains('open')) {
        setDropdownOpen(false);
        el.btnExportMenu.focus();
      } else if (!el.sheetModal.classList.contains('hidden')) {
        closeSheetModal();
      } else if (editingTarget) {
        resetForm(false);
        render();
      }
    }
  });

  // Initial render
  render();
})();
