/* ============================================================================
   ZELUS BILLING — FULL INTERACTIVE 4-THEME NUI (FiveM CEF + ?dev Preview)
   Themes: obsidian | paper | tactical | bento
   Features: My Bills, Send Invoice, Society Ledger, Templates, Per-Theme SFX
   ============================================================================ */

const IS_FIVEM = typeof window.GetParentResourceName === 'function' || typeof window.invokeNative === 'function';
const URL_PARAMS = new URLSearchParams(window.location.search);
const IS_DEV = URL_PARAMS.has('dev') || !IS_FIVEM;

const THEMES = [
  { id: 'obsidian', label: 'Obsidian' },
  { id: 'paper',    label: 'Paper' },
  { id: 'tactical', label: 'Tactical' },
  { id: 'bento',    label: 'Bento' },
];

const ICONS = {
  bills: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
  send: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
  ledger: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
  templates: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  soundOn: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  soundOff: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
};

const MOCK_STATE = {
  player: {
    name: 'Marcus Vance',
    initials: 'MV',
    id: 14,
    job: 'LSPD Sgt.',
    jobName: 'police',
    society: 'LSPD',
    societyLabel: 'LSPD Traffic Division',
    bank: 42850,
    societyVault: 184200,
    paidThisWeek: 12400,
    hasSociety: true,
    canIssue: true,
    canCancel: true,
    societyPct: 85,
    commissionPct: 15,
  },
  nearbyPlayers: [
    { id: 27, name: 'L. Rivera', dist: '2.4m' },
    { id: 41, name: 'M. Lin', dist: '4.1m' },
    { id: 8,  name: 'D. Brooks', dist: '6.8m' },
  ],
  presets: [
    { id: 'lspd_speeding', label: 'Speeding (+35 mph)', reason: 'Excessive Speeding (+35 mph over limit)', amount: 1250, category: 'Traffic' },
    { id: 'lspd_reckless', label: 'Reckless Driving', reason: 'Reckless Driving & Endangerment', amount: 1850, category: 'Traffic' },
    { id: 'lspd_redlight', label: 'Running Red Light', reason: 'Failure to Obey Traffic Signal', amount: 650, category: 'Traffic' },
    { id: 'lspd_evading',  label: 'Evading Peace Officer', reason: 'Felony Evading & Reckless Flight', amount: 4500, category: 'Criminal' },
    { id: 'lspd_parking',  label: 'Illegal Parking', reason: 'Unlawful Parking in Restricted Zone', amount: 350, category: 'Traffic' },
    { id: 'mech_repair',   label: 'Vehicle Impound Fee', reason: 'LSPD Towing & Impound Yard Release', amount: 900, category: 'Traffic' },
  ],
  paymentTerms: [
    { id: 'instant', label: 'Instant', hours: 0 },
    { id: '24h',     label: '24 Hours', hours: 24 },
    { id: '48h',     label: '48 Hours', hours: 48 },
    { id: '7d',      label: '7 Days', hours: 168 },
  ],
  taxPercent: 5,
  currency: '$',
  allowManualTargetId: true,
  minAmount: 1,
  maxAmount: 250000,
  invoices: [
    {
      dbId: 101, id: 'INV-4092', issuer: 'LSPD Traffic Division', jobName: 'police',
      officer: 'Sgt. Elena Rostova', recipient: 'Marcus Vance',
      reason: 'Reckless Driving & Speeding (+35 mph)',
      subtotal: 1762, tax: 88, amount: 1850, societyAmount: 1498, commissionAmount: 264,
      status: 'unpaid', due: 'Due in 48h', date: 'Today, 18:42', societyPct: 85, staffPct: 15,
    },
    {
      dbId: 102, id: 'INV-4088', issuer: "Benny's Original Motor Works", jobName: 'mechanic',
      officer: 'T. Morales', recipient: 'Marcus Vance',
      reason: 'Stage 2 Turbo + Full Repair',
      subtotal: 4000, tax: 200, amount: 4200, societyAmount: 3400, commissionAmount: 600,
      status: 'unpaid', due: 'Due in 5d', date: 'Today, 16:15', societyPct: 85, staffPct: 15,
    },
    {
      dbId: 103, id: 'INV-4079', issuer: 'Pillbox Hill Medical Center', jobName: 'ambulance',
      officer: 'Dr. K. Chen', recipient: 'Marcus Vance',
      reason: 'Emergency Trauma Treatment',
      subtotal: 905, tax: 45, amount: 950, societyAmount: 815, commissionAmount: 90,
      status: 'overdue', due: 'Overdue 12h', date: 'Dec 19, 23:10', societyPct: 90, staffPct: 10,
    },
    {
      dbId: 104, id: 'INV-4065', issuer: 'Dynasty 8 Real Estate', jobName: 'realestate',
      officer: 'A. Sterling', recipient: 'Marcus Vance',
      reason: 'Weekly Garage Lease — Vinewood #4',
      subtotal: 2381, tax: 119, amount: 2500, societyAmount: 2024, commissionAmount: 357,
      status: 'paid', due: 'Paid Dec 18', date: 'Dec 17, 11:05', societyPct: 85, staffPct: 15,
    },
  ],
  societyInvoices: [
    {
      dbId: 201, id: 'INV-4104', issuer: 'LSPD Traffic Division', jobName: 'police',
      officer: 'Marcus Vance', recipient: 'L. Rivera',
      reason: 'Excessive Speeding (+35 mph over limit)',
      subtotal: 1250, tax: 63, amount: 1313, societyAmount: 1063, commissionAmount: 187,
      status: 'unpaid', due: 'Due in 48h', date: 'Today, 19:05', societyPct: 85, staffPct: 15,
    },
    {
      dbId: 202, id: 'INV-4099', issuer: 'LSPD Traffic Division', jobName: 'police',
      officer: 'Sgt. Elena Rostova', recipient: 'M. Lin',
      reason: 'Felony Evading & Reckless Flight',
      subtotal: 4500, tax: 225, amount: 4725, societyAmount: 3825, commissionAmount: 675,
      status: 'paid', due: 'Paid Today', date: 'Today, 15:20', societyPct: 85, staffPct: 15,
    },
    {
      dbId: 203, id: 'INV-4091', issuer: 'LSPD Traffic Division', jobName: 'police',
      officer: 'Ofc. K. Reyes', recipient: 'D. Brooks',
      reason: 'Failure to Obey Traffic Signal',
      subtotal: 650, tax: 33, amount: 683, societyAmount: 553, commissionAmount: 97,
      status: 'overdue', due: 'Overdue 6h', date: 'Dec 20, 11:40', societyPct: 85, staffPct: 15,
    },
  ],
  revenue7d: [
    { day: 'Tue', total: 6200 },
    { day: 'Wed', total: 9400 },
    { day: 'Thu', total: 7800 },
    { day: 'Fri', total: 11500 },
    { day: 'Sat', total: 8900 },
    { day: 'Sun', total: 13200 },
    { day: 'Mon', total: 14850 },
  ],
};

function cloneObj(o) { return JSON.parse(JSON.stringify(o)); }

const STATE = {
  isOpen: false,
  theme: 'obsidian',
  allowThemeSwitch: true,
  soundEnabled: window.ZelusSFX ? window.ZelusSFX.isEnabled() : true,
  tab: 'bills',
  filter: 'all',
  search: '',
  ledgerSearch: '',
  selectedId: 'INV-4092',
  currency: '$',
  taxPercent: 5,
  allowManualTargetId: true,
  minAmount: 1,
  maxAmount: 250000,
  player: cloneObj(MOCK_STATE.player),
  nearbyPlayers: cloneObj(MOCK_STATE.nearbyPlayers),
  presets: cloneObj(MOCK_STATE.presets),
  paymentTerms: cloneObj(MOCK_STATE.paymentTerms),
  invoices: cloneObj(MOCK_STATE.invoices),
  societyInvoices: cloneObj(MOCK_STATE.societyInvoices),
  revenue7d: cloneObj(MOCK_STATE.revenue7d),
  issueDraft: {
    targetId: 27,
    manualTargetId: '',
    reason: 'Reckless Driving & Speeding (+35 mph)',
    amount: 1250,
    dueTerm: '48h',
  },
};

function escHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtMoney(n) {
  return STATE.currency + Math.round(Number(n) || 0).toLocaleString('en-US');
}

function sfx(action, overrideTheme) {
  if (window.ZelusSFX && STATE.soundEnabled) {
    window.ZelusSFX.play(overrideTheme || STATE.theme, action);
  }
}

function nuiPost(endpoint, payload) {
  if (!IS_FIVEM) return Promise.resolve({ ok: true });
  const resName = typeof window.GetParentResourceName === 'function'
    ? window.GetParentResourceName()
    : 'zelus_billing';
  return fetch('https://' + resName + '/' + endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(payload || {}),
  }).catch(() => ({ ok: false }));
}

function showToast(msg, kind) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'toast show' + (kind === 'error' ? ' is-error' : kind === 'success' ? ' is-success' : '');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function getUnpaidInvoices() {
  return STATE.invoices.filter((i) => i.status === 'unpaid' || i.status === 'overdue');
}

function getUnpaidTotal() {
  return getUnpaidInvoices().reduce((acc, i) => acc + (Number(i.amount) || 0), 0);
}

function getFilteredInvoices() {
  const q = STATE.search.trim().toLowerCase();
  return STATE.invoices.filter((inv) => {
    if (STATE.filter !== 'all' && inv.status !== STATE.filter) return false;
    if (!q) return true;
    return (
      String(inv.id).toLowerCase().includes(q) ||
      String(inv.issuer).toLowerCase().includes(q) ||
      String(inv.reason).toLowerCase().includes(q)
    );
  });
}

function getFilteredLedger() {
  const q = STATE.ledgerSearch.trim().toLowerCase();
  return STATE.societyInvoices.filter((inv) => {
    if (!q) return true;
    return (
      String(inv.id).toLowerCase().includes(q) ||
      String(inv.recipient).toLowerCase().includes(q) ||
      String(inv.officer).toLowerCase().includes(q) ||
      String(inv.reason).toLowerCase().includes(q)
    );
  });
}

function getSelectedInvoice() {
  return STATE.invoices.find((i) => i.id === STATE.selectedId) || STATE.invoices[0] || null;
}

function statusPillHTML(status) {
  const s = escHtml(status || 'unpaid');
  return '<span class="pill ' + s + '"><span class="dot"></span>' + s + '</span>';
}

function renderHeaderControls() {
  const switcher = STATE.allowThemeSwitch
    ? '<div class="theme-switcher" role="tablist" aria-label="Theme Switcher">' +
        THEMES.map((t) =>
          '<button class="theme-pill ' + (STATE.theme === t.id ? 'active' : '') + '" data-set-theme="' + t.id + '">' + t.label + '</button>'
        ).join('') +
      '</div>'
    : '';

  const sfxBtn =
    '<button class="icon-ctrl-btn ' + (STATE.soundEnabled ? '' : 'is-muted') + '" data-toggle-sfx title="Toggle per-theme SFX">' +
      (STATE.soundEnabled ? ICONS.soundOn : ICONS.soundOff) +
      '<span>' + (STATE.soundEnabled ? 'SFX' : 'Muted') + '</span>' +
    '</button>';

  const closeBtn = '<button class="icon-ctrl-btn close-ctrl" data-close-ui title="Close (ESC)" aria-label="Close">&times;</button>';
  return '<div class="header-controls">' + switcher + sfxBtn + closeBtn + '</div>';
}

/* ============================================================================
   SHARED SUBVIEWS (SEND INVOICE / SOCIETY LEDGER / TEMPLATES)
   ============================================================================ */
function renderSendInvoiceView() {
  const baseAmt = Math.max(0, Math.floor(Number(STATE.issueDraft.amount) || 0));
  const taxAmt = Math.round(baseAmt * (STATE.taxPercent / 100));
  const totalAmt = baseAmt + taxAmt;
  const socPct = STATE.player.hasSociety ? (STATE.player.societyPct || 85) : 0;
  const staffPct = STATE.player.hasSociety ? (STATE.player.commissionPct || 15) : 100;
  const socAmt = Math.round(baseAmt * (socPct / 100));
  const staffAmt = Math.round(baseAmt * (staffPct / 100));

  const targetList = STATE.nearbyPlayers.length
    ? STATE.nearbyPlayers.map((p) =>
        '<button class="zb-chip ' + (STATE.issueDraft.targetId === p.id && !STATE.issueDraft.manualTargetId ? 'active' : '') + '" data-select-target="' + p.id + '">' +
          '<span class="mono">#' + p.id + '</span> ' + escHtml(p.name) + ' <span style="opacity:.65">' + escHtml(p.dist) + '</span>' +
        '</button>'
      ).join('')
    : '<span style="font-size:12px;color:#64748b">No nearby citizens detected within range.</span>';

  const presetChips = STATE.presets.length
    ? STATE.presets.slice(0, 6).map((pr) =>
        '<button class="zb-chip" data-apply-preset="' + escHtml(pr.id) + '">' +
          escHtml(pr.label) + ' <strong class="tnum">' + fmtMoney(pr.amount) + '</strong>' +
        '</button>'
      ).join('')
    : '<span style="font-size:12px;color:#64748b">No job presets configured.</span>';

  const termButtons = (STATE.paymentTerms || []).map((t) =>
    '<button class="zb-chip ' + (STATE.issueDraft.dueTerm === t.id ? 'active' : '') + '" style="justify-content:center" data-select-due="' + escHtml(t.id) + '">' +
      escHtml(t.label) +
    '</button>'
  ).join('');

  const manualBox = STATE.allowManualTargetId
    ? '<div style="margin-top:8px"><input class="zb-input mono" type="number" min="1" placeholder="Or enter Server ID manually..." value="' + escHtml(STATE.issueDraft.manualTargetId) + '" data-draft-manual-id /></div>'
    : '';

  return [
    '<div class="zb-panel-grid">',
    '  <div class="zb-card">',
    '    <div class="zb-card-title"><span>Issue New Invoice / Fine</span><button class="zb-chip" style="padding:4px 9px;font-size:11px" data-refresh-nearby>Refresh Nearby</button></div>',
    '    <div><label class="zb-field-label">1. Select Nearby Citizen</label><div class="zb-pill-grid">' + targetList + '</div>' + manualBox + '</div>',
    '    <div><label class="zb-field-label">2. Quick Presets (' + escHtml(STATE.player.society) + ')</label><div class="zb-pill-grid">' + presetChips + '</div></div>',
    '    <div><label class="zb-field-label">3. Charge Reason &amp; Base Amount (' + escHtml(STATE.currency) + ')</label>',
    '      <div class="zb-input-row">',
    '        <input class="zb-input" type="text" maxlength="120" placeholder="Enter charge or service description..." value="' + escHtml(STATE.issueDraft.reason) + '" data-draft-reason />',
    '        <input class="zb-input mono tnum" type="number" min="' + STATE.minAmount + '" max="' + STATE.maxAmount + '" value="' + baseAmt + '" data-draft-amount />',
    '      </div>',
    '    </div>',
    '    <div><label class="zb-field-label">4. Payment Term</label><div class="zb-terms-grid">' + termButtons + '</div></div>',
    '  </div>',
    '  <div class="zb-card">',
    '    <div class="zb-card-title"><span>Live Settlement Preview</span><span class="mono" style="font-size:11px;opacity:.7">' + escHtml(STATE.player.society) + '</span></div>',
    '    <div class="zb-summary-box tnum">',
    '      <div class="zb-summary-row"><span>Issuing Desk</span><strong>' + escHtml(STATE.player.societyLabel || STATE.player.society) + '</strong></div>',
    '      <div class="zb-summary-row"><span>Officer / Issuer</span><strong>' + escHtml(STATE.player.name) + '</strong></div>',
    '      <div class="zb-summary-row"><span>Base Charge</span><strong>' + fmtMoney(baseAmt) + '</strong></div>',
    '      <div class="zb-summary-row"><span>State Sales Tax (' + STATE.taxPercent + '%)</span><strong>+' + fmtMoney(taxAmt) + '</strong></div>',
    '      <div class="zb-summary-row"><span>Society Share (' + socPct + '%)</span><strong>' + fmtMoney(socAmt) + '</strong></div>',
    '      <div class="zb-summary-row"><span>Staff Commission (' + staffPct + '%)</span><strong>' + fmtMoney(staffAmt) + '</strong></div>',
    '      <div class="zb-summary-total"><span>Total Billed</span><span class="amt">' + fmtMoney(totalAmt) + '</span></div>',
    '    </div>',
    '    <p style="font-size:11.5px;color:#64748b;line-height:1.45">All amounts, state tax, proximity checks, and society/staff splits are recalculated and verified server-side.</p>',
    '    <button class="zb-submit-btn tnum" data-issue-invoice ' + (!STATE.player.canIssue ? 'disabled' : '') + '>' + (STATE.player.canIssue ? 'Issue Invoice — ' + fmtMoney(totalAmt) : 'No Billing Permission') + '</button>',
    '  </div>',
    '</div>',
  ].join('\n');
}

function renderSocietyLedgerView() {
  const rows = getFilteredLedger();
  const rev = STATE.revenue7d && STATE.revenue7d.length
    ? STATE.revenue7d
    : [{ day: 'Mon', total: 0 }, { day: 'Tue', total: 0 }, { day: 'Wed', total: 0 }, { day: 'Thu', total: 0 }, { day: 'Fri', total: 0 }, { day: 'Sat', total: 0 }, { day: 'Sun', total: 0 }];
  const maxRev = Math.max(1, ...rev.map((r) => Number(r.total) || 0));
  const weekTotal = rev.reduce((a, r) => a + (Number(r.total) || 0), 0);

  const barsHtml = rev.map((r) => {
    const h = Math.max(10, Math.round(((Number(r.total) || 0) / maxRev) * 100));
    return '<div class="zb-rev-col" title="' + escHtml(r.day) + ': ' + fmtMoney(r.total) + '"><div class="zb-rev-bar" style="height:' + h + '%"></div><span class="zb-rev-lbl">' + escHtml(r.day) + '</span></div>';
  }).join('');

  const rowsHtml = rows.length ? rows.map((inv) => {
    const actionCell = (STATE.player.canCancel && (inv.status === 'unpaid' || inv.status === 'overdue'))
      ? '<button class="zb-cancel-btn" data-cancel-inv="' + inv.dbId + '">Cancel</button>'
      : '<span style="font-size:11px;color:#64748b">' + escHtml(inv.date) + '</span>';
    return '<div class="zb-ledger-row">' +
      '<span class="mono" style="font-weight:600">#' + escHtml(inv.id) + '</span>' +
      '<div><div style="font-weight:600">' + escHtml(inv.recipient) + '</div><div style="font-size:11px;color:#94a3b8">By ' + escHtml(inv.officer) + '</div></div>' +
      '<div style="color:#94a3b8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + escHtml(inv.reason) + '</div>' +
      '<div class="tnum" style="font-weight:700">' + fmtMoney(inv.amount) + '</div>' +
      '<div>' + statusPillHTML(inv.status) + '</div>' +
      '<div style="text-align:right">' + actionCell + '</div>' +
    '</div>';
  }).join('') : '<div class="zb-empty">No society invoices found matching your filter.</div>';

  return [
    '<div class="zb-ledger-wrap">',
    '  <div class="zb-ledger-top">',
    '    <div class="zb-card">',
    '      <div class="zb-card-title"><span>Society Vault</span><span class="mono" style="font-size:11px">' + escHtml(STATE.player.society) + '</span></div>',
    '      <div style="font-size:28px;font-weight:700" class="tnum">' + fmtMoney(STATE.player.societyVault) + '</div>',
    '      <div style="font-size:12px;color:#94a3b8">7-Day Collected: <strong class="tnum">' + fmtMoney(weekTotal) + '</strong></div>',
    '    </div>',
    '    <div class="zb-card">',
    '      <div class="zb-card-title"><span>7-Day Society Revenue</span><span class="mono" style="font-size:11px;opacity:.7">PAID INVOICES</span></div>',
    '      <div class="zb-rev-bars">' + barsHtml + '</div>',
    '    </div>',
    '  </div>',
    '  <div style="display:flex;gap:10px;align-items:center">',
    '    <input class="zb-input" type="text" placeholder="Search society ledger by #INV, citizen, officer, or reason..." value="' + escHtml(STATE.ledgerSearch) + '" data-ledger-search />',
    '  </div>',
    '  <div class="zb-ledger-list">' + rowsHtml + '</div>',
    '</div>',
  ].join('\n');
}

function renderTemplatesView() {
  if (!STATE.presets.length) {
    return '<div class="zb-empty">No billing preset templates are configured for your current job.</div>';
  }
  return '<div class="zb-templates-grid">' + STATE.presets.map((pr) =>
    '<article class="zb-tpl-card">' +
      '<div class="zb-tpl-cat">' + escHtml(pr.category || STATE.player.society) + '</div>' +
      '<div class="zb-tpl-name">' + escHtml(pr.label) + '</div>' +
      '<div class="zb-tpl-reason">' + escHtml(pr.reason || pr.label) + '</div>' +
      '<div class="zb-tpl-foot">' +
        '<span class="zb-tpl-amt tnum">' + fmtMoney(pr.amount) + '</span>' +
        '<button class="zb-tpl-use" data-use-template="' + escHtml(pr.id) + '">Use Template</button>' +
      '</div>' +
    '</article>'
  ).join('') + '</div>';
}

/* ============================================================================
   THEME 1: OBSIDIAN
   ============================================================================ */
function renderObsidian() {
  const unpaidCount = getUnpaidInvoices().length;
  const unpaidTotal = getUnpaidTotal();
  const rows = getFilteredInvoices();
  const sel = getSelectedInvoice();
  const socAmt = sel ? (sel.societyAmount || Math.round(sel.subtotal * ((sel.societyPct || 85) / 100))) : 0;
  const staffAmt = sel ? (sel.commissionAmount || Math.round(sel.subtotal * ((sel.staffPct || 15) / 100))) : 0;

  let mainBody = '';
  if (STATE.tab === 'send') mainBody = renderSendInvoiceView();
  else if (STATE.tab === 'ledger') mainBody = renderSocietyLedgerView();
  else if (STATE.tab === 'templates') mainBody = renderTemplatesView();
  else {
    const filterBtns = ['all', 'unpaid', 'overdue', 'paid'].map((f) =>
      '<button class="ob-filter-btn ' + (STATE.filter === f ? 'active' : '') + '" data-set-filter="' + f + '">' + (f[0].toUpperCase() + f.slice(1)) + '</button>'
    ).join('');
    const rowsHtml = rows.length ? rows.map((inv) =>
      '<div class="ob-row ' + (sel && inv.id === sel.id ? 'selected' : '') + '" data-select-inv="' + escHtml(inv.id) + '">' +
        '<div class="ob-inv-id mono">#' + escHtml(inv.id) + '</div>' +
        '<div><div class="ob-issuer-main">' + escHtml(inv.issuer) + '</div><div class="ob-issuer-sub">' + escHtml(inv.reason) + '</div></div>' +
        '<div class="ob-amount tnum">' + fmtMoney(inv.amount) + '</div>' +
        '<div>' + statusPillHTML(inv.status) + '</div>' +
        '<div class="ob-due">' + escHtml(inv.due) + '</div>' +
      '</div>'
    ).join('') : '<div class="zb-empty">No invoices match your current filter.</div>';

    mainBody = [
      '<section class="ob-kpis">',
      '  <div class="ob-kpi"><div class="ob-kpi-label"><span>Unpaid Total</span><span style="color:#fbbf24">' + unpaidCount + ' due</span></div><div class="ob-kpi-val lime tnum">' + fmtMoney(unpaidTotal) + '</div><div class="ob-kpi-meta">Includes ' + STATE.taxPercent + '% state tax</div></div>',
      '  <div class="ob-kpi"><div class="ob-kpi-label"><span>Society Vault (' + escHtml(STATE.player.society) + ')</span><span style="color:#34d399">Active</span></div><div class="ob-kpi-val tnum">' + fmtMoney(STATE.player.societyVault) + '</div><div class="ob-kpi-meta">Auto-routed on settlement</div></div>',
      '  <div class="ob-kpi"><div class="ob-kpi-label"><span>Paid This Week</span><span>Archived</span></div><div class="ob-kpi-val emerald tnum">' + fmtMoney(STATE.player.paidThisWeek) + '</div><div class="ob-kpi-meta">All receipts archived</div></div>',
      '</section>',
      '<div class="ob-controls">',
      '  <div class="ob-search-wrap">' + ICONS.search + '<input class="ob-search" type="text" placeholder="Search #INV, issuer or reason..." value="' + escHtml(STATE.search) + '" data-search-input /></div>',
      '  <div class="ob-filters">' + filterBtns + '</div>',
      '  <button class="ob-payall-btn tnum" data-pay-all ' + (unpaidCount === 0 ? 'disabled' : '') + '>Pay All (' + fmtMoney(unpaidTotal) + ')</button>',
      '</div>',
      '<div class="ob-table-wrap">',
      '  <div class="ob-table-head"><span>Invoice</span><span>Issuer &amp; Reason</span><span>Amount</span><span>Status</span><span style="text-align:right">Due</span></div>',
      '  <div class="ob-table-body">' + rowsHtml + '</div>',
      '</div>',
    ].join('\n');
  }

  const drawerHtml = STATE.tab !== 'bills' ? '' : (
    '<aside class="ob-drawer">' + (sel ? [
      '<div class="ob-drawer-head"><div><div class="ob-drawer-id mono">#' + escHtml(sel.id) + '</div><div class="ob-drawer-date">' + escHtml(sel.date) + '</div></div>' + statusPillHTML(sel.status) + '</div>',
      '<div class="ob-drawer-amount"><div class="ob-drawer-amount-lbl">Total Settlement Due</div><div class="ob-drawer-amount-val tnum">' + fmtMoney(sel.amount) + '</div></div>',
      '<div class="ob-detail-list">',
      '  <div class="ob-detail-row"><span>Issuer</span><strong>' + escHtml(sel.issuer) + '</strong></div>',
      '  <div class="ob-detail-row"><span>Officer / Staff</span><strong>' + escHtml(sel.officer) + '</strong></div>',
      '  <div class="ob-detail-row"><span>Reason</span><strong>' + escHtml(sel.reason) + '</strong></div>',
      '  <div class="ob-detail-row"><span>Subtotal</span><strong class="tnum">' + fmtMoney(sel.subtotal) + '</strong></div>',
      '  <div class="ob-detail-row"><span>State Tax (' + STATE.taxPercent + '%)</span><strong class="tnum">' + fmtMoney(sel.tax) + '</strong></div>',
      '  <div class="ob-detail-row"><span>Due Date</span><strong>' + escHtml(sel.due) + '</strong></div>',
      '</div>',
      '<div class="ob-split-box">',
      '  <div class="ob-split-head"><span>Revenue Split</span><span class="mono">' + sel.societyPct + '% / ' + sel.staffPct + '%</span></div>',
      '  <div class="ob-split-bar"><div class="ob-split-soc" style="width:' + sel.societyPct + '%"></div><div class="ob-split-staff" style="width:' + sel.staffPct + '%"></div></div>',
      '  <div class="ob-split-legend tnum"><span>Society: <strong>' + fmtMoney(socAmt) + '</strong></span><span>Staff: <strong>' + fmtMoney(staffAmt) + '</strong></span></div>',
      '</div>',
      '<div class="ob-drawer-actions">',
      (sel.status === 'paid' ? '<button class="ob-pay-btn paid-done">Paid in Full</button>' : '<button class="ob-pay-btn tnum" data-pay-one="' + escHtml(sel.id) + '">Pay Now — ' + fmtMoney(sel.amount) + '</button>'),
      '  <button class="ob-sec-btn" data-set-tab="send">+ Create New Invoice</button>',
      '</div>',
    ].join('\n') : '<div class="zb-empty">Select an invoice to inspect details.</div>') + '</aside>'
  );

  const tabTitle = STATE.tab === 'bills' ? 'Invoices &amp; Fines' : STATE.tab === 'send' ? 'Send Invoice' : STATE.tab === 'ledger' ? 'Society Ledger' : 'Billing Templates';

  return [
    '<div class="ob-shell">',
    '  <aside class="ob-sidebar">',
    '    <div class="ob-brand"><div class="ob-logo">Z</div><div><div class="ob-brand-name">Zelus Billing</div><div class="ob-brand-sub">Los Santos Financial</div></div></div>',
    '    <nav class="ob-nav">',
    '      <div class="ob-nav-label">Workspace</div>',
    '      <button class="ob-nav-btn ' + (STATE.tab === 'bills' ? 'active' : '') + '" data-set-tab="bills"><span class="left">' + ICONS.bills + ' My Bills</span><span class="ob-badge tnum">' + unpaidCount + '</span></button>',
    '      <button class="ob-nav-btn ' + (STATE.tab === 'send' ? 'active' : '') + '" data-set-tab="send"><span class="left">' + ICONS.send + ' Send Invoice</span></button>',
    '      <button class="ob-nav-btn ' + (STATE.tab === 'ledger' ? 'active' : '') + '" data-set-tab="ledger"><span class="left">' + ICONS.ledger + ' Society Ledger</span></button>',
    '      <button class="ob-nav-btn ' + (STATE.tab === 'templates' ? 'active' : '') + '" data-set-tab="templates"><span class="left">' + ICONS.templates + ' Templates</span></button>',
    '    </nav>',
    '    <div class="ob-vault-card">',
    '      <div class="ob-vault-top"><span>Society Vault</span><span class="ob-vault-tag">' + escHtml(STATE.player.society) + '</span></div>',
    '      <div class="ob-vault-val tnum">' + fmtMoney(STATE.player.societyVault) + '</div>',
    '      <div class="ob-vault-sub">' + STATE.player.societyPct + '% society · ' + STATE.player.commissionPct + '% staff split</div>',
    '    </div>',
    '    <div class="ob-user"><div class="ob-avatar">' + escHtml(STATE.player.initials) + '</div><div><div class="ob-user-name">' + escHtml(STATE.player.name) + '</div><div class="ob-user-role">ID #' + STATE.player.id + ' · ' + escHtml(STATE.player.job) + '</div></div></div>',
    '  </aside>',
    '  <main class="ob-main" style="' + (STATE.tab !== 'bills' ? 'grid-column: span 2;' : '') + '">',
    '    <header class="ob-topbar">',
    '      <div class="ob-title"><h1>' + tabTitle + '</h1><p>Bank Balance: <strong class="tnum" style="color:#e2e8f0">' + fmtMoney(STATE.player.bank) + '</strong> · ' + escHtml(STATE.player.societyLabel || STATE.player.society) + '</p></div>',
    '      <div class="ob-topbar-right">' + renderHeaderControls() + '</div>',
    '    </header>',
    mainBody,
    '  </main>',
    drawerHtml,
    '</div>',
  ].join('\n');
}

/* ============================================================================
   THEME 2: PAPER
   ============================================================================ */
function renderPaper() {
  const unpaidCount = getUnpaidInvoices().length;
  const unpaidTotal = getUnpaidTotal();
  const rows = getFilteredInvoices();
  const sel = getSelectedInvoice();
  const socAmt = sel ? (sel.societyAmount || Math.round(sel.subtotal * ((sel.societyPct || 85) / 100))) : 0;
  const staffAmt = sel ? (sel.commissionAmount || Math.round(sel.subtotal * ((sel.staffPct || 15) / 100))) : 0;
  const barWidths = [2,1,3,1,2,2,1,3,1,1,2,3,1,2,1,2,3,1,2,1,3,1,2];

  let bodyHtml = '';
  if (STATE.tab !== 'bills') {
    const inner = STATE.tab === 'send' ? renderSendInvoiceView() : STATE.tab === 'ledger' ? renderSocietyLedgerView() : renderTemplatesView();
    bodyHtml = '<div class="pp-body" style="grid-template-columns:1fr">' + inner + '</div>';
  } else {
    const filtersHtml = ['all', 'unpaid', 'overdue', 'paid'].map((f) =>
      '<button class="pp-filter ' + (STATE.filter === f ? 'active' : '') + '" data-set-filter="' + f + '">' + (f[0].toUpperCase() + f.slice(1)) + '</button>'
    ).join('');
    const cardsHtml = rows.length ? rows.map((inv) =>
      '<div class="pp-card st-' + escHtml(inv.status) + ' ' + (sel && inv.id === sel.id ? 'selected' : '') + '" data-select-inv="' + escHtml(inv.id) + '">' +
        '<div><div class="pp-card-top"><span class="pp-card-id mono">#' + escHtml(inv.id) + '</span><span class="pp-pill ' + escHtml(inv.status) + '">' + escHtml(inv.status).toUpperCase() + '</span></div>' +
        '<div class="pp-card-issuer">' + escHtml(inv.issuer) + '</div><div class="pp-card-desc">' + escHtml(inv.reason) + '</div></div>' +
        '<div class="pp-card-right"><div class="pp-card-amt tnum">' + fmtMoney(inv.amount) + '</div><div class="pp-card-due">' + escHtml(inv.due) + '</div></div>' +
      '</div>'
    ).join('') : '<div class="zb-empty">No invoices found.</div>';

    const receiptHtml = sel ? [
      '<div class="pp-receipt">',
      '  <div class="pp-stamp ' + escHtml(sel.status) + '">' + escHtml(sel.status).toUpperCase() + '</div>',
      '  <div class="pp-receipt-head"><div class="pp-receipt-org">' + escHtml(sel.issuer) + '</div><div class="pp-receipt-sub mono">OFFICIAL RECEIPT · #' + escHtml(sel.id) + '</div></div>',
      '  <div class="pp-receipt-meta"><div><span>Billed To</span><strong>' + escHtml(STATE.player.name) + '</strong></div><div><span>Issued By</span><strong>' + escHtml(sel.officer) + '</strong></div><div><span>Date</span><strong>' + escHtml(sel.date) + '</strong></div><div><span>Status</span><strong>' + escHtml(sel.due) + '</strong></div></div>',
      '  <div class="pp-receipt-item"><div class="pp-receipt-item-lbl">Charge Description</div><div class="pp-receipt-item-val">' + escHtml(sel.reason) + '</div></div>',
      '  <div class="pp-receipt-lines tnum"><div class="pp-line"><span>Base Subtotal</span><span>' + fmtMoney(sel.subtotal) + '</span></div><div class="pp-line"><span>State Sales Tax (' + STATE.taxPercent + '%)</span><span>' + fmtMoney(sel.tax) + '</span></div><div class="pp-line"><span>Society / Staff Split</span><span>' + fmtMoney(socAmt) + ' / ' + fmtMoney(staffAmt) + '</span></div><div class="pp-line total"><span>TOTAL DUE</span><span>' + fmtMoney(sel.amount) + '</span></div></div>',
      '  <div class="pp-barcode-wrap"><div class="pp-barcode">' + barWidths.map((w) => '<span style="width:' + (w * 2) + 'px"></span>').join('') + '</div><span class="mono" style="font-size:11px;color:#64748b">LS-' + escHtml(sel.id) + '-VERIFIED</span></div>',
      '  <div class="pp-receipt-note">Instant bank settlement · Digital copy archived in Citizen Ledger</div>',
      (sel.status === 'paid' ? '<button class="pp-pay-btn paid-done">Receipt Settled</button>' : '<button class="pp-pay-btn tnum" data-pay-one="' + escHtml(sel.id) + '">Pay Invoice — ' + fmtMoney(sel.amount) + '</button>'),
      '</div>',
    ].join('\n') : '<div class="zb-empty">No invoice selected.</div>';

    bodyHtml = [
      '<div class="pp-body">',
      '  <section class="pp-left">',
      '    <div class="pp-summary-banner"><div><div class="pp-sum-label">Outstanding Balance · ' + escHtml(STATE.player.society) + ' Vault ' + fmtMoney(STATE.player.societyVault) + '</div><div class="pp-sum-val tnum">' + fmtMoney(unpaidTotal) + '</div><div class="pp-sum-sub">' + unpaidCount + ' unpaid invoices · Select any bill to inspect printed receipt</div></div><button class="pp-payall-btn tnum" data-pay-all ' + (unpaidCount === 0 ? 'disabled' : '') + '>Pay All (' + fmtMoney(unpaidTotal) + ')</button></div>',
      '    <div class="pp-controls"><input class="pp-search" type="text" placeholder="Filter by invoice #, sender, or charge..." value="' + escHtml(STATE.search) + '" data-search-input /><div class="pp-filters">' + filtersHtml + '</div></div>',
      '    <div class="pp-list">' + cardsHtml + '</div>',
      '  </section>',
      '  <aside class="pp-right">' + receiptHtml + '</aside>',
      '</div>',
    ].join('\n');
  }

  return [
    '<div class="pp-shell">',
    '  <header class="pp-header">',
    '    <div class="pp-brand"><div class="pp-logo">Z</div><div><div class="pp-brand-title">Zelus Billing</div><div class="pp-brand-tag">' + escHtml(STATE.player.name) + ' · ID #' + STATE.player.id + '</div></div></div>',
    '    <nav class="pp-tabs">',
    '      <button class="pp-tab ' + (STATE.tab === 'bills' ? 'active' : '') + '" data-set-tab="bills">My Bills<span class="pp-tab-count">(' + unpaidCount + ')</span></button>',
    '      <button class="pp-tab ' + (STATE.tab === 'send' ? 'active' : '') + '" data-set-tab="send">Send Invoice</button>',
    '      <button class="pp-tab ' + (STATE.tab === 'ledger' ? 'active' : '') + '" data-set-tab="ledger">Society Ledger</button>',
    '      <button class="pp-tab ' + (STATE.tab === 'templates' ? 'active' : '') + '" data-set-tab="templates">Templates</button>',
    '    </nav>',
    '    <div class="pp-header-right">' + renderHeaderControls() + '<div class="pp-bank-pill tnum">Bank ' + fmtMoney(STATE.player.bank) + '</div></div>',
    '  </header>',
    bodyHtml,
    '</div>',
  ].join('\n');
}

/* ============================================================================
   THEME 3: TACTICAL (MDT / JOB DISPATCH TERMINAL)
   ============================================================================ */
function renderTactical() {
  const unpaidCount = getUnpaidInvoices().length;
  const unpaidTotal = getUnpaidTotal();
  const rows = getFilteredInvoices();
  const sel = getSelectedInvoice();
  const draftAmt = Math.max(0, Math.floor(Number(STATE.issueDraft.amount) || 0));
  const draftTax = Math.round(draftAmt * (STATE.taxPercent / 100));
  const draftTotal = draftAmt + draftTax;
  const socPct = STATE.player.hasSociety ? (STATE.player.societyPct || 85) : 0;
  const staffPct = STATE.player.hasSociety ? (STATE.player.commissionPct || 15) : 100;
  const draftSoc = Math.round(draftAmt * (socPct / 100));
  const draftStaff = Math.round(draftAmt * (staffPct / 100));

  let bodyHtml = '';
  if (STATE.tab !== 'bills') {
    const inner = STATE.tab === 'send' ? renderSendInvoiceView() : STATE.tab === 'ledger' ? renderSocietyLedgerView() : renderTemplatesView();
    bodyHtml = '<div class="tc-subview-pad">' + inner + '</div>';
  } else {
    const filtersHtml = ['all', 'unpaid', 'overdue', 'paid'].map((f) =>
      '<button class="tc-fbtn ' + (STATE.filter === f ? 'active' : '') + '" data-set-filter="' + f + '">' + f.toUpperCase() + '</button>'
    ).join('');

    const rowsHtml = rows.length ? rows.map((inv) =>
      '<div class="tc-row ' + (sel && inv.id === sel.id ? 'selected' : '') + '" data-select-inv="' + escHtml(inv.id) + '">' +
        '<div><div class="tc-code mono">#' + escHtml(inv.id) + '</div><div style="margin-top:4px">' + statusPillHTML(inv.status) + '</div></div>' +
        '<div style="min-width:0"><div class="tc-row-org">' + escHtml(inv.issuer) + '</div><div class="tc-row-desc">' + escHtml(inv.reason) + ' · <span style="color:#64748b">' + escHtml(inv.due) + '</span></div></div>' +
        '<div class="tc-row-amt tnum mono">' + fmtMoney(inv.amount) + '</div>' +
        (inv.status === 'paid'
          ? '<button class="tc-row-pay done mono">PAID</button>'
          : '<button class="tc-row-pay mono" data-pay-one="' + escHtml(inv.id) + '">PAY</button>'
        ) +
      '</div>'
    ).join('') : '<div class="zb-empty">NO CITATIONS FOUND.</div>';

    const nearbyHtml = STATE.nearbyPlayers.length ? STATE.nearbyPlayers.map((p) =>
      '<button class="tc-nearby-pill mono ' + (STATE.issueDraft.targetId === p.id && !STATE.issueDraft.manualTargetId ? 'active' : '') + '" data-select-target="' + p.id + '">#' + p.id + ' ' + escHtml(p.name) + ' · ' + escHtml(p.dist) + '</button>'
    ).join('') : '<span class="mono" style="font-size:11px;color:#64748b">NO NEARBY CITIZENS</span>';

    const presetsHtml = STATE.presets.slice(0, 4).map((pr) =>
      '<button class="tc-preset ' + (STATE.issueDraft.reason === (pr.reason || pr.label) ? 'active' : '') + '" data-apply-preset="' + escHtml(pr.id) + '"><span>' + escHtml(pr.label) + '</span><strong class="mono tnum">' + fmtMoney(pr.amount) + '</strong></button>'
    ).join('');

    const termsHtml = (STATE.paymentTerms || []).map((term) =>
      '<button class="tc-due-pill ' + (STATE.issueDraft.dueTerm === term.id ? 'active' : '') + '" data-select-due="' + escHtml(term.id) + '">' + escHtml(term.label).toUpperCase() + '</button>'
    ).join('');

    const telemetryHtml = sel
      ? '<div class="tc-telemetry mono tnum"><span>SELECTED: <strong>#' + escHtml(sel.id) + '</strong> (' + escHtml(sel.officer) + ')</span><span>SPLIT: <strong>' + sel.societyPct + '% SOC</strong> / <strong>' + sel.staffPct + '% COMM</strong></span></div>'
      : '';

    bodyHtml = [
      '<div class="tc-split">',
      '  <section class="tc-pane-left">',
      '    <div class="tc-pane-head"><span class="tc-pane-title">Active Fines &amp; Invoices Queue</span><button class="tc-payall tnum" data-pay-all ' + (unpaidCount === 0 ? 'disabled' : '') + '>PAY ALL [' + fmtMoney(unpaidTotal) + ']</button></div>',
      '    <div class="tc-filter-bar"><input class="tc-search mono" type="text" placeholder="QUERY #INV / ISSUER..." value="' + escHtml(STATE.search) + '" data-search-input />' + filtersHtml + '</div>',
      '    <div class="tc-rows">' + rowsHtml + '</div>',
      telemetryHtml,
      '  </section>',
      '  <aside class="tc-pane-right">',
      '    <div class="tc-pane-head" style="margin-bottom:0"><span class="tc-pane-title" style="color:#fbbf24">Fast Issue Fine / Invoice</span><span class="mono" style="font-size:11px;color:#64748b">PROXIMITY RADAR</span></div>',
      '    <div><span class="tc-label">1. Select Nearby Citizen</span><div class="tc-nearby-list">' + nearbyHtml + '</div></div>',
      '    <div><span class="tc-label">2. Quick Preset Templates</span><div class="tc-presets">' + presetsHtml + '</div></div>',
      '    <div><span class="tc-label">3. Charge Reason &amp; Base Amount</span><div class="tc-form-row"><input class="tc-input" type="text" value="' + escHtml(STATE.issueDraft.reason) + '" data-draft-reason /><input class="tc-input mono tnum" type="number" value="' + draftAmt + '" data-draft-amount /></div></div>',
      '    <div><span class="tc-label">4. Payment Term</span><div class="tc-due-row mono">' + termsHtml + '</div></div>',
      '    <div class="tc-calc-box mono tnum"><div class="tc-calc-row"><span>Base Amount + ' + STATE.taxPercent + '% State Tax</span><strong>' + fmtMoney(draftAmt) + ' + ' + fmtMoney(draftTax) + '</strong></div><div class="tc-calc-row highlight"><span>Total Billed to Citizen</span><strong>' + fmtMoney(draftTotal) + '</strong></div><div class="tc-calc-row"><span>' + socPct + '% ' + escHtml(STATE.player.society) + ' Society / ' + staffPct + '% Staff</span><strong>' + fmtMoney(draftSoc) + ' / ' + fmtMoney(draftStaff) + '</strong></div></div>',
      '    <button class="tc-submit-btn" data-issue-invoice ' + (!STATE.player.canIssue ? 'disabled' : '') + '>Issue Invoice / Fine — ' + fmtMoney(draftTotal) + '</button>',
      '  </aside>',
      '</div>',
    ].join('\n');
  }

  return [
    '<div class="tc-shell">',
    '  <header class="tc-topbar">',
    '    <div class="tc-id-block"><span class="tc-badge-mdt">MDT // BILLING</span><div><div class="tc-sys-title">ZELUS DISPATCH TERMINAL</div><div class="tc-unit-meta">UNIT #' + STATE.player.id + ' · ' + escHtml(STATE.player.name).toUpperCase() + ' · ' + escHtml(STATE.player.job).toUpperCase() + '</div></div></div>',
    '    <div class="tc-metrics-inline tnum"><div class="tc-m-chip"><span>BANK</span><strong>' + fmtMoney(STATE.player.bank) + '</strong></div><div class="tc-m-chip"><span>' + escHtml(STATE.player.society) + ' VAULT</span><strong class="amber">' + fmtMoney(STATE.player.societyVault) + '</strong></div></div>',
    renderHeaderControls(),
    '  </header>',
    '  <div class="tc-subbar">',
    '    <nav class="tc-tabs">',
    '      <button class="tc-tab ' + (STATE.tab === 'bills' ? 'active' : '') + '" data-set-tab="bills">MY BILLS [' + unpaidCount + ']</button>',
    '      <button class="tc-tab ' + (STATE.tab === 'send' ? 'active' : '') + '" data-set-tab="send">SEND INVOICE</button>',
    '      <button class="tc-tab ' + (STATE.tab === 'ledger' ? 'active' : '') + '" data-set-tab="ledger">SOCIETY LEDGER</button>',
    '      <button class="tc-tab ' + (STATE.tab === 'templates' ? 'active' : '') + '" data-set-tab="templates">TEMPLATES</button>',
    '    </nav>',
    '    <div class="tc-status-live mono"><span class="tc-live-dot"></span><span>TAX ' + STATE.taxPercent + '% · SPLIT ' + socPct + '/' + staffPct + ' · SYNC OK</span></div>',
    '  </div>',
    bodyHtml,
    '</div>',
  ].join('\n');
}

/* ============================================================================
   THEME 4: BENTO
   ============================================================================ */
function renderBento() {
  const unpaidCount = getUnpaidInvoices().length;
  const unpaidTotal = getUnpaidTotal();
  const rows = getFilteredInvoices();
  const rev = STATE.revenue7d && STATE.revenue7d.length
    ? STATE.revenue7d
    : [{ day: 'M', total: 42 }, { day: 'T', total: 65 }, { day: 'W', total: 51 }, { day: 'T', total: 78 }, { day: 'F', total: 60 }, { day: 'S', total: 88 }, { day: 'S', total: 100 }];
  const maxRev = Math.max(1, ...rev.map((r) => Number(r.total) || 0));

  let bodyHtml = '';
  if (STATE.tab !== 'bills') {
    const inner = STATE.tab === 'send' ? renderSendInvoiceView() : STATE.tab === 'ledger' ? renderSocietyLedgerView() : renderTemplatesView();
    bodyHtml = '<div style="flex:1;min-height:0;display:flex;flex-direction:column">' + inner + '</div>';
  } else {
    const barsHtml = rev.map((r) => {
      const h = Math.max(14, Math.round(((Number(r.total) || 0) / maxRev) * 100));
      return '<div class="bn-bar" style="height:' + h + '%" title="' + escHtml(r.day) + ': ' + fmtMoney(r.total) + '"></div>';
    }).join('');
    const quickHtml = STATE.presets.slice(0, 3).map((pr) =>
      '<button class="bn-quick-btn" data-use-template="' + escHtml(pr.id) + '"><span>' + escHtml(pr.label) + '</span><strong class="tnum">' + fmtMoney(pr.amount) + '</strong></button>'
    ).join('');
    const filterHtml = ['all', 'unpaid', 'overdue', 'paid'].map((f) =>
      '<button class="bn-fpill ' + (STATE.filter === f ? 'active' : '') + '" data-set-filter="' + f + '">' + (f[0].toUpperCase() + f.slice(1)) + '</button>'
    ).join('');
    const cardsHtml = rows.length ? rows.map((inv) =>
      '<article class="bn-card">' +
        '<div class="bn-card-top"><div><div class="bn-card-org">' + escHtml(inv.issuer) + '</div><div class="bn-card-desc">' + escHtml(inv.reason) + '</div></div>' + statusPillHTML(inv.status) + '</div>' +
        '<div class="bn-card-foot"><div><div class="bn-card-amt tnum">' + fmtMoney(inv.amount) + '</div><div class="bn-card-meta mono">#' + escHtml(inv.id) + ' · ' + escHtml(inv.due) + '</div></div>' +
        (inv.status === 'paid' ? '<button class="bn-card-pay paid">Paid</button>' : '<button class="bn-card-pay" data-pay-one="' + escHtml(inv.id) + '">Pay Now</button>') +
        '</div>' +
      '</article>'
    ).join('') : '<div class="zb-empty" style="grid-column:span 2">No bills match your filter.</div>';

    bodyHtml = [
      '<section class="bn-top">',
      '  <div class="bn-tile hero"><div class="bn-tile-lbl"><span>Outstanding Bills</span><span class="bn-pill-due">' + unpaidCount + ' Due</span></div><div class="bn-hero-val tnum">' + fmtMoney(unpaidTotal) + '</div><div class="bn-hero-sub">Bank: <strong class="tnum">' + fmtMoney(STATE.player.bank) + '</strong> · Instant settlement</div><button class="bn-hero-btn tnum" data-pay-all ' + (unpaidCount === 0 ? 'disabled' : '') + '>Pay All Unpaid — ' + fmtMoney(unpaidTotal) + '</button></div>',
      '  <div class="bn-tile"><div class="bn-tile-lbl"><span>' + escHtml(STATE.player.society) + ' Revenue (7D)</span><span class="tnum" style="color:#a3e635">' + fmtMoney(STATE.player.societyVault) + '</span></div><div class="bn-bars">' + barsHtml + '</div><div class="bn-bar-foot mono"><span>' + escHtml(rev[0].day) + '</span><span>' + escHtml(rev[rev.length - 1].day) + '</span></div></div>',
      '  <div class="bn-tile"><div class="bn-tile-lbl"><span>Quick Issue Presets</span><span class="mono" style="font-size:10px;color:#94a3b8">' + escHtml(STATE.player.society) + '</span></div><div class="bn-quick-list">' + quickHtml + '</div></div>',
      '</section>',
      '<div class="bn-bills-bar"><div class="bn-bills-title">Recent Bills &amp; Fines</div><div class="bn-filter-pills">' + filterHtml + '</div></div>',
      '<section class="bn-cards">' + cardsHtml + '</section>',
    ].join('\n');
  }

  return [
    '<div class="bn-shell">',
    '  <header class="bn-header">',
    '    <div class="bn-brand"><div class="bn-logo">Z</div><div><div class="bn-brand-title">Zelus Billing</div><div class="bn-brand-sub">' + escHtml(STATE.player.name) + ' · ' + escHtml(STATE.player.job) + '</div></div></div>',
    '    <nav class="bn-tabs">',
    '      <button class="bn-tab-btn ' + (STATE.tab === 'bills' ? 'active' : '') + '" data-set-tab="bills">My Bills (' + unpaidCount + ')</button>',
    '      <button class="bn-tab-btn ' + (STATE.tab === 'send' ? 'active' : '') + '" data-set-tab="send">Send</button>',
    '      <button class="bn-tab-btn ' + (STATE.tab === 'ledger' ? 'active' : '') + '" data-set-tab="ledger">Ledger</button>',
    '      <button class="bn-tab-btn ' + (STATE.tab === 'templates' ? 'active' : '') + '" data-set-tab="templates">Templates</button>',
    '    </nav>',
    renderHeaderControls(),
    '  </header>',
    bodyHtml,
    '</div>',
  ].join('\n');
}

/* ============================================================================
   RENDER ENGINE (with input focus & caret preservation)
   ============================================================================ */
function render() {
  const app = document.getElementById('app');
  if (!app) return;

  if (!STATE.isOpen) {
    app.className = 'is-hidden';
    return;
  }

  const active = document.activeElement;
  let restoreAttr = null;
  let selStart = null;
  let selEnd = null;
  if (active && active.tagName === 'INPUT') {
    for (const attr of ['data-search-input', 'data-ledger-search', 'data-draft-reason', 'data-draft-amount', 'data-draft-manual-id']) {
      if (active.hasAttribute(attr)) {
        restoreAttr = attr;
        try { selStart = active.selectionStart; selEnd = active.selectionEnd; } catch (_) {}
        break;
      }
    }
  }

  app.className = 'open theme-' + STATE.theme;
  if (STATE.theme === 'obsidian') app.innerHTML = renderObsidian();
  else if (STATE.theme === 'paper') app.innerHTML = renderPaper();
  else if (STATE.theme === 'tactical') app.innerHTML = renderTactical();
  else app.innerHTML = renderBento();

  if (restoreAttr) {
    const nextInput = app.querySelector('[' + restoreAttr + ']');
    if (nextInput) {
      nextInput.focus();
      if (selStart !== null && nextInput.type !== 'number') {
        try { nextInput.setSelectionRange(selStart, selEnd); } catch (_) {}
      }
    }
  }
}

/* ============================================================================
   ACTIONS (Live FiveM Server Calls + ?dev Interactive Simulation)
   ============================================================================ */
function applyServerState(data) {
  if (!data || typeof data !== 'object') return;
  if (data.player) STATE.player = data.player;
  if (Array.isArray(data.invoices)) STATE.invoices = data.invoices;
  if (Array.isArray(data.societyInvoices)) STATE.societyInvoices = data.societyInvoices;
  if (Array.isArray(data.revenue7d)) STATE.revenue7d = data.revenue7d;
  if (Array.isArray(data.nearbyPlayers)) {
    STATE.nearbyPlayers = data.nearbyPlayers;
    if (data.nearbyPlayers.length && !data.nearbyPlayers.some((p) => p.id === STATE.issueDraft.targetId)) {
      STATE.issueDraft.targetId = data.nearbyPlayers[0].id;
    }
  }
  if (Array.isArray(data.presets)) STATE.presets = data.presets;
  if (Array.isArray(data.paymentTerms) && data.paymentTerms.length) STATE.paymentTerms = data.paymentTerms;
  if (typeof data.taxPercent === 'number') STATE.taxPercent = data.taxPercent;
  if (typeof data.currency === 'string') STATE.currency = data.currency;
  if (typeof data.allowManualTargetId === 'boolean') STATE.allowManualTargetId = data.allowManualTargetId;
  if (typeof data.minAmount === 'number') STATE.minAmount = data.minAmount;
  if (typeof data.maxAmount === 'number') STATE.maxAmount = data.maxAmount;

  if (STATE.invoices.length && !STATE.invoices.some((i) => i.id === STATE.selectedId)) {
    STATE.selectedId = STATE.invoices[0].id;
  }
  render();
}

function handlePayOne(invoiceCode) {
  const inv = STATE.invoices.find((i) => i.id === invoiceCode);
  if (!inv || inv.status === 'paid') return;

  if (IS_FIVEM) {
    nuiPost('payInvoice', { dbId: inv.dbId });
    return;
  }

  if (STATE.player.bank < inv.amount) {
    sfx('error');
    showToast('Insufficient bank balance (' + fmtMoney(inv.amount) + ' required).', 'error');
    return;
  }
  inv.status = 'paid';
  inv.due = 'Paid just now';
  STATE.player.bank -= inv.amount;
  STATE.player.paidThisWeek += inv.amount;
  sfx('paySuccess');
  showToast('Paid ' + inv.id + ' (' + fmtMoney(inv.amount) + ')', 'success');
  render();
}

function handlePayAll() {
  const unpaid = getUnpaidInvoices();
  if (!unpaid.length) {
    sfx('error');
    showToast('No unpaid invoices to settle.', 'error');
    return;
  }

  if (IS_FIVEM) {
    nuiPost('payAll', {});
    return;
  }

  const total = getUnpaidTotal();
  if (STATE.player.bank < total) {
    sfx('error');
    showToast('Insufficient bank balance (' + fmtMoney(total) + ' required).', 'error');
    return;
  }
  unpaid.forEach((i) => { i.status = 'paid'; i.due = 'Paid just now'; });
  STATE.player.bank -= total;
  STATE.player.paidThisWeek += total;
  sfx('paySuccess');
  showToast('Settled ' + unpaid.length + ' invoices (' + fmtMoney(total) + ')', 'success');
  render();
}

function handleIssueInvoice() {
  const manualId = Number(STATE.issueDraft.manualTargetId);
  const targetId = manualId > 0 ? manualId : Number(STATE.issueDraft.targetId);
  const amount = Math.floor(Number(STATE.issueDraft.amount) || 0);
  const reason = String(STATE.issueDraft.reason || '').trim();

  if (!targetId || targetId <= 0) {
    sfx('error');
    showToast('Please select a nearby citizen or enter a Server ID.', 'error');
    return;
  }
  if (amount < STATE.minAmount || amount > STATE.maxAmount) {
    sfx('error');
    showToast('Amount must be between ' + fmtMoney(STATE.minAmount) + ' and ' + fmtMoney(STATE.maxAmount) + '.', 'error');
    return;
  }
  if (reason.length < 3) {
    sfx('error');
    showToast('Please enter a charge reason (at least 3 characters).', 'error');
    return;
  }

  if (IS_FIVEM) {
    nuiPost('issueInvoice', { targetId, amount, reason, dueTerm: STATE.issueDraft.dueTerm });
    return;
  }

  const target = STATE.nearbyPlayers.find((p) => p.id === targetId) || { id: targetId, name: 'Citizen #' + targetId };
  const tax = Math.round(amount * (STATE.taxPercent / 100));
  const total = amount + tax;
  const code = 'INV-' + (4110 + STATE.societyInvoices.length);
  const socAmt = Math.round(amount * ((STATE.player.societyPct || 85) / 100));
  const commAmt = Math.round(amount * ((STATE.player.commissionPct || 15) / 100));

  STATE.societyInvoices.unshift({
    dbId: 300 + STATE.societyInvoices.length,
    id: code,
    issuer: STATE.player.societyLabel || STATE.player.society,
    jobName: STATE.player.jobName || 'police',
    officer: STATE.player.name,
    recipient: target.name,
    reason,
    subtotal: amount,
    tax,
    amount: total,
    societyAmount: socAmt,
    commissionAmount: commAmt,
    status: 'unpaid',
    due: 'Due in ' + STATE.issueDraft.dueTerm,
    date: 'Just now',
    societyPct: STATE.player.societyPct || 85,
    staffPct: STATE.player.commissionPct || 15,
  });

  sfx('issueInvoice');
  showToast('Issued ' + code + ' (' + fmtMoney(total) + ') to #' + target.id + ' ' + target.name, 'success');
  render();
}

function handleCancelInvoice(dbId) {
  const numId = Number(dbId);
  if (!numId) return;

  if (IS_FIVEM) {
    nuiPost('cancelInvoice', { dbId: numId });
    return;
  }

  const row = STATE.societyInvoices.find((i) => i.dbId === numId);
  if (row) {
    row.status = 'cancelled';
    row.due = 'Cancelled';
    sfx('click');
    showToast('Cancelled invoice ' + row.id, 'success');
    render();
  }
}

function closeUI() {
  if (!STATE.isOpen) return;
  sfx('click');
  if (IS_FIVEM) {
    STATE.isOpen = false;
    render();
    nuiPost('close', {});
  } else {
    showToast('ESC / Close triggered (stays open in ?dev preview)');
  }
}

/* ============================================================================
   EVENT DELEGATION & KEYBOARD HANDLING
   ============================================================================ */
document.addEventListener('click', (e) => {
  const themeBtn = e.target.closest('[data-set-theme]');
  if (themeBtn) {
    const next = themeBtn.dataset.setTheme;
    if (THEMES.some((t) => t.id === next)) {
      STATE.theme = next;
      try { window.localStorage.setItem('zelus_billing_theme', next); } catch (_) {}
      sfx('themeSwitch', next);
      nuiPost('savePrefs', { theme: next });
      render();
    }
    return;
  }

  if (e.target.closest('[data-toggle-sfx]')) {
    STATE.soundEnabled = !STATE.soundEnabled;
    if (window.ZelusSFX) window.ZelusSFX.setEnabled(STATE.soundEnabled);
    if (STATE.soundEnabled) sfx('click');
    nuiPost('savePrefs', { soundEnabled: STATE.soundEnabled });
    render();
    return;
  }

  if (e.target.closest('[data-close-ui]')) { closeUI(); return; }

  const tabBtn = e.target.closest('[data-set-tab]');
  if (tabBtn) {
    STATE.tab = tabBtn.dataset.setTab;
    sfx('click');
    if (STATE.tab === 'send' && IS_FIVEM) nuiPost('refreshNearby', {});
    render();
    return;
  }

  const filterBtn = e.target.closest('[data-set-filter]');
  if (filterBtn) {
    STATE.filter = filterBtn.dataset.setFilter;
    sfx('click');
    render();
    return;
  }

  const selRow = e.target.closest('[data-select-inv]');
  if (selRow) {
    STATE.selectedId = selRow.dataset.selectInv;
    sfx('click');
    render();
    return;
  }

  const payOneBtn = e.target.closest('[data-pay-one]');
  if (payOneBtn) { handlePayOne(payOneBtn.dataset.payOne); return; }

  if (e.target.closest('[data-pay-all]')) { handlePayAll(); return; }

  const targetBtn = e.target.closest('[data-select-target]');
  if (targetBtn) {
    STATE.issueDraft.targetId = Number(targetBtn.dataset.selectTarget);
    STATE.issueDraft.manualTargetId = '';
    sfx('click');
    render();
    return;
  }

  const dueBtn = e.target.closest('[data-select-due]');
  if (dueBtn) {
    STATE.issueDraft.dueTerm = dueBtn.dataset.selectDue;
    sfx('click');
    render();
    return;
  }

  const presetBtn = e.target.closest('[data-apply-preset]');
  if (presetBtn) {
    const pr = STATE.presets.find((p) => p.id === presetBtn.dataset.applyPreset);
    if (pr) {
      STATE.issueDraft.reason = pr.reason || pr.label;
      STATE.issueDraft.amount = pr.amount;
      sfx('click');
      render();
    }
    return;
  }

  const useTplBtn = e.target.closest('[data-use-template]');
  if (useTplBtn) {
    const pr = STATE.presets.find((p) => p.id === useTplBtn.dataset.useTemplate);
    if (pr) {
      STATE.issueDraft.reason = pr.reason || pr.label;
      STATE.issueDraft.amount = pr.amount;
      STATE.tab = 'send';
      sfx('click');
      showToast('Loaded template: ' + pr.label + ' (' + fmtMoney(pr.amount) + ')');
      render();
    }
    return;
  }

  if (e.target.closest('[data-refresh-nearby]')) {
    sfx('click');
    if (IS_FIVEM) nuiPost('refreshNearby', {});
    else showToast('Nearby citizens refreshed');
    return;
  }

  if (e.target.closest('[data-issue-invoice]')) { handleIssueInvoice(); return; }

  const cancelBtn = e.target.closest('[data-cancel-inv]');
  if (cancelBtn) { handleCancelInvoice(cancelBtn.dataset.cancelInv); return; }
});

document.addEventListener('input', (e) => {
  if (e.target.matches('[data-search-input]')) {
    STATE.search = e.target.value;
    render();
  } else if (e.target.matches('[data-ledger-search]')) {
    STATE.ledgerSearch = e.target.value;
    render();
  } else if (e.target.matches('[data-draft-reason]')) {
    STATE.issueDraft.reason = e.target.value;
  } else if (e.target.matches('[data-draft-amount]')) {
    STATE.issueDraft.amount = Number(e.target.value) || 0;
    render();
  } else if (e.target.matches('[data-draft-manual-id]')) {
    STATE.issueDraft.manualTargetId = e.target.value;
  }
});

document.addEventListener('keydown', (e) => {
  if (!STATE.isOpen) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeUI();
  }
});

/* ============================================================================
   FIVEM NUI MESSAGE LISTENER
   ============================================================================ */
window.addEventListener('message', (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.action === 'open') {
    const cfg = msg.config || {};
    if (cfg.defaultTheme && THEMES.some((t) => t.id === cfg.defaultTheme)) STATE.theme = cfg.defaultTheme;
    if (typeof cfg.allowThemeSwitch === 'boolean') STATE.allowThemeSwitch = cfg.allowThemeSwitch;
    if (typeof cfg.enableSounds === 'boolean') {
      STATE.soundEnabled = cfg.enableSounds;
      if (window.ZelusSFX) window.ZelusSFX.setEnabled(cfg.enableSounds);
    }
    if (typeof cfg.soundVolume === 'number' && window.ZelusSFX) window.ZelusSFX.setVolume(cfg.soundVolume);
    if (typeof cfg.currency === 'string') STATE.currency = cfg.currency;
    if (typeof cfg.taxPercent === 'number') STATE.taxPercent = cfg.taxPercent;
    STATE.isOpen = true;
    render();
  } else if (msg.action === 'close') {
    STATE.isOpen = false;
    render();
  } else if (msg.action === 'state') {
    applyServerState(msg.data);
  } else if (msg.action === 'actionResult') {
    const res = msg.result || {};
    if (res.state) applyServerState(res.state);
    if (res.ok) {
      if (res.kind === 'paid') sfx('paySuccess');
      else if (res.kind === 'issued') sfx('issueInvoice');
      else sfx('click');
      if (res.message) showToast(res.message, 'success');
    } else {
      sfx('error');
      if (res.message) showToast(res.message, 'error');
    }
  }
});

/* ============================================================================
   BOOT
   ============================================================================ */
(function boot() {
  if (IS_DEV) {
    document.body.classList.add('dev-preview');
    const urlTheme = URL_PARAMS.get('theme');
    if (urlTheme && THEMES.some((t) => t.id === urlTheme)) {
      STATE.theme = urlTheme;
    } else {
      try {
        const saved = window.localStorage.getItem('zelus_billing_theme');
        if (saved && THEMES.some((t) => t.id === saved)) STATE.theme = saved;
      } catch (_) {}
    }
    const urlTab = URL_PARAMS.get('tab');
    if (urlTab && ['bills', 'send', 'ledger', 'templates'].includes(urlTab)) {
      STATE.tab = urlTab;
    }
    STATE.isOpen = true;
    render();
  }
})();
