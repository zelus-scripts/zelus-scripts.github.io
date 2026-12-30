/* ============================================================================
   ZELUS RED TAG - NUI controller
   The UI never decides anything: every button posts to the client, which asks the server.
   Open in a browser with ?preview=1 to click through the whole circuit against a local mock server.
   ============================================================================ */
(function () {
  'use strict';

  const IN_GAME = typeof window.GetParentResourceName === 'function';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const THEMES = ['industrial', 'tactical', 'minimal', 'blueprint'];
  const STEP_OF = { TEMPORARY_FIX: 1, NEEDS_SERVICE: 1, OUT_OF_SERVICE: 1, REPAIR_IN_PROGRESS: 2, OPERATIONAL: -1 };
  const HIST_COLOR = { TAG: 'var(--red)', ACCEPT: 'var(--orange)', REPAIRED: 'var(--yellow)', TEMP_FIX: '#f5c542', RELAPSE: 'var(--red)', VERIFY: 'var(--green)', REJECT: 'var(--red)', INVOICE: 'var(--green)', INVOICE_PENDING: 'var(--yellow)', RELEASE: 'var(--orange)', ADMIN: 'var(--muted)' };

  let ui = {};
  let cfg = { theme: 'industrial', allowThemeSwitch: true, sound: true, volume: 0.4, currency: '$', presets: [], repairSeconds: 15 };
  let snap = null;
  let rootStatus = 'OPERATIONAL';
  const lastSeen = {};       // assetId -> last status this page has rendered (survives close/reopen so stamps play)
  let timeSkew = 0;          // server 'now' - local now, so relative times are right
  let progressRaf = 0, progressTick = 0, liftTimer = 0;

  const t = (k, ...a) => {
    let s = ui[k] != null ? String(ui[k]) : k;
    a.forEach((v) => { s = s.replace(/%[sd]/, v); });
    return s;
  };

  function post(name, data) {
    if (!IN_GAME) return (window.__zelusDemoBackend ? window.__zelusDemoBackend.handle(name, data || {}) : Preview.handle(name, data || {}));
    return fetch('https://' + GetParentResourceName() + '/' + name, {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(data || {}),
    }).catch(() => {});
  }

  /* ------------------------------ helpers ------------------------------ */
  function ago(at) {
    const s = Math.max(0, Math.floor(Date.now() / 1000 + timeSkew - at));
    if (s < 45) return t('ago_now');
    if (s < 3600) return t('ago_min', Math.max(1, Math.round(s / 60)));
    if (s < 86400) return t('ago_hour', Math.round(s / 3600));
    return t('ago_day', Math.round(s / 86400));
  }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => (cfg.currency || '$') + Number(n || 0).toLocaleString('en-US');
  const statusLabel = (s) => t('stamp_' + s);

  function setRootStatus(status) {
    rootStatus = status;
    $('#app').dataset.status = status;
  }

  function applyLocale() {
    $$('[data-t]').forEach((el) => { if (ui[el.dataset.t] != null) el.textContent = ui[el.dataset.t]; });
    $('#closeBtn').title = t('close');
    $('#soundBtn').title = t('sound');
  }

  function setTheme(theme, persist) {
    if (!THEMES.includes(theme)) theme = 'industrial';
    cfg.theme = theme;
    document.documentElement.dataset.theme = theme;
    ZelusSfx.setTheme(theme);
    $$('.theme-dot').forEach((d) => d.classList.toggle('active', d.dataset.t === theme));
    if (persist) post('savePrefs', { theme });
  }

  function buildThemeSwitch() {
    const box = $('#themeSwitch');
    box.innerHTML = '';
    THEMES.forEach((th) => {
      const b = document.createElement('button');
      b.className = 'theme-dot'; b.dataset.t = th; b.title = t('theme_' + th); b.innerHTML = '<i></i>';
      b.addEventListener('click', () => { setTheme(th, true); ZelusSfx.play('theme'); });
      box.appendChild(b);
    });
    box.classList.toggle('hidden', cfg.allowThemeSwitch === false);
    setTheme(cfg.theme, false);
  }

  function setSound(on, persist) {
    cfg.sound = on;
    ZelusSfx.setEnabled(on);
    $('#soundBtn use').setAttribute('href', on ? '#i-sound' : '#i-mute');
    $('#soundBtn').style.opacity = on ? 1 : .55;
    if (persist) post('savePrefs', { sound: on });
  }

  function toast(message, ok, warn, fault) {
    if (!message) return;
    const el = document.createElement('div');
    // fault: a fault was found or tagged. Red style only; ok is unchanged for logic.
    el.className = 'toast ' + (fault ? 'err' : (warn ? 'warn' : (ok ? 'ok' : 'err')));
    el.innerHTML = '<svg viewBox="0 0 24 24"><use href="' + (ok && !fault ? '#i-check' : '#i-alert') + '"/></svg><span>' + esc(message) + '</span>';
    const box = $('#toasts');
    while (box.children.length >= 2) box.firstElementChild.remove();
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3600);
  }

  /* ------------------------------ rendering ------------------------------ */
  function showForm(which) {
    $('#tagForm').classList.toggle('hidden', which !== 'tag');
    $('#actions').classList.toggle('hidden', !!which);
  }

  function animateTransition(prev, next) {
    const tag = $('#tag');
    tag.classList.remove('flip', 'flash'); void tag.offsetWidth;
    tag.classList.add('flip', 'flash');
    const stamp = $('#stamp');
    $('#stampText').textContent = statusLabel(next);
    stamp.classList.remove('slam'); void stamp.offsetWidth;
    stamp.classList.add('slam');
    const sfx = (prev === 'OPERATIONAL' && next === 'OUT_OF_SERVICE') ? 'stamp'
      : (next === 'REPAIR_IN_PROGRESS' && prev === 'OUT_OF_SERVICE') ? 'accept'
      : (next === 'OPERATIONAL') ? 'verify' : null;
    if (sfx) ZelusSfx.play(sfx);
    if (sfx === 'stamp') {
      const sh = $('#sheet'); sh.classList.remove('shake'); void sh.offsetWidth; sh.classList.add('shake');
    }
  }

  function renderCondition(cond) {
    const box = $('#conditionBox');
    if (!box) return;
    if (!cond || cond.enabled === false) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    const pct = Math.max(0, Math.min(100, Math.round(Number(cond.percent) || 0)));
    const wear = Number(cond.wear);
    const threshold = Number(cond.threshold);
    const worn = cond.serviceRecommended === true || (Number.isFinite(wear) && Number.isFinite(threshold) && wear > threshold);
    const level = pct <= 25 ? 'low' : (worn || pct < 60 ? 'warn' : 'ok');
    box.dataset.level = level;
    $('#conditionPct').textContent = pct + '%';
    $('#conditionFill').style.width = pct + '%';
    const warn = $('#conditionWarn');
    warn.classList.toggle('hidden', !worn);
    warn.textContent = t('service_recommended');
    const svc = $('#conditionSvc');
    const ts = Number(cond.lastServiced);
    if (ts > 0) {
      const d = new Date(ts * 1000);
      const label = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      svc.textContent = t('last_serviced') + ' ' + label;
    } else {
      svc.textContent = t('no_service');
    }
  }

  function render(s) {
    const prevStatus = lastSeen[s.assetId];
    snap = s;
    timeSkew = (s.now || 0) - Date.now() / 1000;
    const status = s.status;
    const c = s.case;
    // Visual only: a diagnosed fault that is not tagged yet is shown red (FAULT FOUND). Server state stays OPERATIONAL.
    const faultFound = status === 'OPERATIONAL' && !!(s.diagnosis && s.diagnosis.diagnosed);
    const vStatus = faultFound ? 'FAULT_FOUND' : status;
    setRootStatus(vStatus);

    // tag card
    const tag = $('#tag');
    tag.dataset.status = vStatus;
    $('#tagBandText').textContent = status === 'OPERATIONAL' && !faultFound ? 'ZELUS \u00b7 OK' : 'ZELUS \u00b7 RED TAG';
    $('#tagStatus').textContent = faultFound ? t('status_FAULT_FOUND') : (status === 'OPERATIONAL' ? t('in_service') : t('status_' + status));
    $('#tagSerial').textContent = c ? c.serial : 'RT-----';
    $('#tagAsset').textContent = s.label;
    $('#tagLoc').textContent = s.location || '';
    $('#tagWarn').textContent = faultFound ? t('status_FAULT_FOUND') : (status === 'OPERATIONAL' ? t('status_OPERATIONAL') : t('do_not_operate'));

    // head
    $('#assetName').textContent = s.label;
    $('#assetLoc').textContent = s.location || '';
    renderCondition(s.condition);
    const pill = $('#statusPill');
    pill.dataset.status = vStatus;
    $('span', pill).textContent = faultFound ? t('status_FAULT_FOUND') : t('status_' + status);
    pill.title = status === 'TEMPORARY_FIX' ? t('status_TEMPORARY_FIX') : '';

    // stepper
    let idx = STEP_OF[status];
    if (status === 'OPERATIONAL' && s.diagnosis) idx = s.diagnosis.diagnosed ? 1 : 0;
    $$('#stepper li').forEach((li) => {
      const i = Number(li.dataset.step);
      const done = idx >= 0 && i < idx;
      li.classList.toggle('done', done);
      li.classList.toggle('current', i === idx);
    });

    // info grid
    const cell = (label, value, dim) => '<div class="info"><div class="label">' + esc(label) + '</div><div class="v' + (dim ? ' dim' : '') + '">' + esc(value) + '</div></div>';
    $('#infoGrid').innerHTML = [
      cell(t('case'), c ? c.serial : t('no_open_case'), !c),
      cell(t('reported_by'), c ? c.taggedBy : '\u2014', !c),
      cell(t('technician'), !c ? '\u2014' : (c.technician || t('none')), !(c && c.technician)),
      cell(t('repair_cost'), s.repair ? money(s.repair.cost) : '\u2014', !s.repair),
    ].join('');

    const dg = s.diagnosis;
    $('#faultBox .label').textContent = c ? t('issue') + ' \u00b7 ' + ago(c.createdAt) : (dg && dg.diagnosed ? t('diagnosed_fault') : t('issue'));
    const faultDisplay = (label) => (s.faultDisplay && Object.prototype.hasOwnProperty.call(s.faultDisplay, label)) ? s.faultDisplay[label] : label;
    $('#faultText').textContent = c ? faultDisplay(c.issue) : (dg && dg.diagnosed ? (faultDisplay(dg.label) + ' \u2014 ' + (dg.symptom || '')) : (dg ? t('undiagnosed_hint') : t('operational_hint')));
    $('#faultBox').style.opacity = c ? 1 : .75;
    if (s.repair && s.repair.cost) {
      const diff = s.repair.difficulty ? t('difficulty_' + s.repair.difficulty) + ' \u00b7 ' : '';
      $('#faultText').textContent += ' \u00b7 ' + diff + t('repair_cost') + ' ' + money(s.repair.cost) + ' \u00b7 ' + s.repair.seconds + ' s';
    }

    // note
    const note = $('#noteBox');
    let noteText = '';
    if ((s.actions.repair || s.actions.accept) && s.billing && s.billing.active) {
      if (s.billing.mode === 'tagger' && s.billing.invoiceTo) noteText = t('billing_note', money(s.billing.amount), s.billing.invoiceTo);
      else if (s.billing.mode === 'player' && s.billing.invoiceTo) noteText = t('billing_note_owner', money(s.billing.amount), s.billing.invoiceTo);
      else if (s.billing.mode === 'invalid_payer') noteText = t('billing_note_invalid');
      else if (s.billing.mode === 'society_unsupported') noteText = t('billing_note_society');
    }
    if (!noteText && s.hint) noteText = t(s.hint);
    else if (!noteText && status !== 'OPERATIONAL' && !(s.actions.accept || s.actions.repair)) noteText = t('locked_note');
    note.classList.toggle('hidden', !noteText);
    $('span', note).textContent = noteText;

    // actions
    const A = s.actions || {};
    const vis = (id, on) => $(id).classList.toggle('hidden', !on);
    vis('#btnDiagnose', A.diagnose); vis('#btnTagOpen', A.tag); vis('#btnAccept', A.accept); vis('#btnRepair', A.repair);
    vis('#btnOperate', A.operate); vis('#btnTempFix', A.tempFix);
    if ($('#tempFixSecs')) $('#tempFixSecs').textContent = s.tempFixSeconds ? s.tempFixSeconds + ' s' : '';
    const secs = (s.repair && s.repair.seconds) || cfg.repairSeconds;
    $('#repairSecs').textContent = secs ? secs + ' s' : '';
    $('#btnOperate').classList.toggle('locked', status !== 'OPERATIONAL' && status !== 'TEMPORARY_FIX' && status !== 'NEEDS_SERVICE');
    const opLabel = $('#btnOperate span');
    if (opLabel) opLabel.textContent = s.operateLabel || t('operate');
    if (!A.tag) $('#tagForm').classList.add('hidden');
    if ($('#tagForm').classList.contains('hidden')) $('#actions').classList.remove('hidden');

    // history
    const hl = $('#historyList');
    if (!s.history || !s.history.length) {
      hl.innerHTML = '<li class="empty" style="grid-template-columns:1fr">' + esc(t('no_history')) + '</li>';
    } else {
      hl.innerHTML = s.history.map((h, i) => '<li data-action="' + esc(h.action) + '" style="animation-delay:' + i * 40 + 'ms"><span class="hd" style="--c:' + (HIST_COLOR[h.action] || 'var(--muted)') + '"></span><div><b>' + esc(t('act_' + h.action)) + '</b> <span class="who">' + esc(t('by')) + ' ' + esc(h.actor) + '</span>' + (h.note ? '<span class="note-t">' + esc(faultDisplay(h.note)) + '</span>' : '') + '</div><span class="when">' + esc(ago(h.at)) + '</span></li>').join('');
    }

    if (prevStatus && prevStatus !== status) animateTransition(prevStatus, status);
    lastSeen[s.assetId] = status;
  }

  /* ------------------------------ open / close ------------------------------ */
  function openUi(config) {
    cfg = Object.assign(cfg, config || {});
    ui = Object.assign({}, window.PREVIEW_UI || {}, cfg.locales || {});
    applyLocale();
    buildThemeSwitch();
    ZelusSfx.setVolume(cfg.volume);
    setSound(cfg.sound !== false, false);
    buildPresets();
    showForm(null);
    $('#liftDemo').classList.add('hidden');
    const app = $('#app');
    app.classList.remove('hidden');
    requestAnimationFrame(() => app.classList.add('show'));
    ZelusSfx.play('open');
  }

  function closeUi(silent) {
    const app = $('#app');
    app.classList.remove('show');
    setTimeout(() => { if (!app.classList.contains('show')) app.classList.add('hidden'); }, 240);
    if (!silent) ZelusSfx.play('close');
  }

  function requestClose() { post('close'); if (!IN_GAME) closeUi(); }

  let chosenFault = '';
  function buildPresets() {
    const box = $('#presetChips');
    box.innerHTML = '';
    chosenFault = '';
    const d = snap && snap.diagnosis;
    const presets = (snap && Array.isArray(snap.presets) && snap.presets.length) ? snap.presets : (cfg.presets || []);
    presets.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip';
      b.textContent = (snap && snap.faultDisplay && Object.prototype.hasOwnProperty.call(snap.faultDisplay, p)) ? snap.faultDisplay[p] : p;
      const locked = !!(d && d.diagnosed && d.label && p !== d.label);
      b.disabled = locked;
      if (d && d.diagnosed && p === d.label) { b.classList.add('on'); chosenFault = p; }
      b.addEventListener('click', () => {
        if (b.disabled) return;
        $$('.chip', box).forEach((c) => c.classList.remove('on'));
        b.classList.add('on');
        chosenFault = p;
        ZelusSfx.play('click');
      });
      box.appendChild(b);
    });
    const sym = $('#tagSymptom');
    if (sym) sym.textContent = (d && d.diagnosed && d.symptom) ? d.symptom : '';
  }

  function updateCount(inp, out) { $(out).textContent = $(inp).value.length + '/' + ($(inp).maxLength || 120); }

  /* ------------------------------ plate / progress ------------------------------ */
  function plate(m) {
    const el = $('#plate');
    if (!m.visible) { el.classList.remove('show', 'hint'); return; }
    ui = Object.assign({}, window.PREVIEW_UI || {}, ui);
    el.dataset.status = m.status;
    el.style.left = (m.x * window.innerWidth) + 'px';
    el.style.top = (m.y * window.innerHeight) + 'px';
    $('.plate-serial', el).textContent = m.serial || '';
    $('.plate-status', el).textContent = m.statusLabel || t('status_' + m.status);
    $('.plate-label', el).textContent = m.near ? m.label : '';
    $('.plate-hint-text', el).textContent = m.hint || '';
    el.classList.toggle('hint', !!m.hint);
    el.classList.add('show');
    if (lastSeen.__plate !== m.status) { lastSeen.__plate = m.status; }
  }

  function startProgress(m) {
    const el = $('#progress');
    el.dataset.kind = m.kind;
    $('#progressIcon').setAttribute('href', m.kind === 'tag' ? '#i-tag' : '#i-wrench');
    $('#progressLabel').textContent = m.label || '';
    $('#progressHint').textContent = m.hint || '';
    $('#progressSerial').textContent = m.serial || '';
    el.classList.remove('hidden'); void el.offsetWidth; el.classList.add('show');
    const ring = $('#ringFg'), bar = $('#progressBar'), pct = $('#progressPct');
    const C = 169.65, t0 = performance.now(), dur = Math.max(300, m.duration || 1000);
    cancelAnimationFrame(progressRaf); clearInterval(progressTick);
    const frame = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      ring.style.strokeDashoffset = String(C * (1 - p));
      bar.style.width = (p * 100) + '%';
      pct.textContent = Math.round(p * 100) + '%';
      if (p < 1) progressRaf = requestAnimationFrame(frame);
    };
    progressRaf = requestAnimationFrame(frame);
    ZelusSfx.play(m.kind === 'tag' ? 'accept' : 'tick');
    if (m.kind === 'repair') progressTick = setInterval(() => ZelusSfx.play('tick'), 420);
  }

  function endProgress(ok) {
    cancelAnimationFrame(progressRaf); clearInterval(progressTick);
    const el = $('#progress');
    el.classList.remove('show');
    setTimeout(() => { if (!el.classList.contains('show')) el.classList.add('hidden'); }, 260);
    if (!ok) ZelusSfx.play('denied');
  }

  function liftResult(m) {
    const box = $('#liftDemo');
    clearTimeout(liftTimer);
    box.classList.remove('hidden', 'run', 'locked'); void box.offsetWidth;
    $('#liftMsg').textContent = m.message || '';
    const good = m.ok && !m.fault && !m.emergency; // a fault showed up when the equipment was run: warn, never a green tick
    if (good) { box.classList.add('run'); ZelusSfx.play('lift'); }
    else { box.classList.add('locked'); ZelusSfx.play('denied'); const sh = $('#sheet'); sh.classList.remove('shake'); void sh.offsetWidth; sh.classList.add('shake'); }
    if (!$('#app').classList.contains('show')) toast(m.message, good, m.emergency);
    liftTimer = setTimeout(() => box.classList.add('hidden'), 5200);
  }

  /* ------------------------------ events ------------------------------ */
  function handle(m) {
    switch (m.action) {
      case 'open': openUi(m.config); break;
      case 'snapshot': render(m.data); break;
      case 'close': closeUi(); break;
      case 'plate': plate(m); break;
      case 'progress': startProgress(m); break;
      case 'progressEnd': endProgress(m.ok); break;
      case 'result': {
        const hasUi = Object.keys(ui).length > 0;
        if (!hasUi) ui = Object.assign({}, window.PREVIEW_UI || {});
        toast(m.message, m.ok, false, m.style === 'fault');
        if (!m.ok) ZelusSfx.play('denied');
        break;
      }
      case 'lift': liftResult(m); break;
      case 'copy': {
        if (m.text) {
          const ta = document.createElement('textarea');
          ta.value = m.text;
          ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (_) {}
          ta.remove();
        }
        break;
      }
      default: break;
    }
  }
  window.addEventListener('message', (e) => { if (e.data && e.data.action) handle(e.data); });
  window.__zelusHandle = handle;

  $('#closeBtn').addEventListener('click', requestClose);
  $('#soundBtn').addEventListener('click', () => { setSound(!cfg.sound, true); ZelusSfx.play('click'); });
  document.addEventListener('keydown', (e) => {
    if (!$('#app').classList.contains('show')) return;
    if (e.key === 'Escape') {
      if (!$('#tagForm').classList.contains('hidden')) { showForm(null); ZelusSfx.play('click'); }
      else requestClose();
    }
  });

  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--rx', ((e.clientX - r.left) / r.width * 100) + '%');
    b.style.setProperty('--ry', ((e.clientY - r.top) / r.height * 100) + '%');
    b.classList.add('ripple'); setTimeout(() => b.classList.remove('ripple'), 120);
  });

  $('#actions').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    ZelusSfx.play('click');
    if (act === 'diagnose') post('diagnose');
    else if (act === 'tag-open') { buildPresets(); showForm('tag'); }
    else if (act === 'accept') post('accept');
    else if (act === 'repair') post('repair');
    else if (act === 'operate') post('operate');
    else if (act === 'tempfix') post('tempfix');
  });
  $$('[data-act="form-cancel"]').forEach((b) => b.addEventListener('click', () => { ZelusSfx.play('click'); showForm(null); }));
  $('#tagForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const issue = chosenFault;
    if (!issue) { ZelusSfx.play('denied'); return; }
    showForm(null);
    post('tag', { issue });
  });
  /* ============================================================================
     PREVIEW MODE - a tiny in-browser stand-in for the FiveM server (same rules as server/main.lua)
     ============================================================================ */
  const Preview = (function () {
    const ROLES = {
      mechanic:    { id: 'M1', name: 'Marcus Hale',  job: 'Mechanic',    grade: 'Foreman',  tag: true,  repair: false, verify: true },
      mechanic2:   { id: 'M2', name: 'Nora Quinn',   job: 'Mechanic',    grade: 'Foreman',  tag: true,  repair: false, verify: true },
      maintenance: { id: 'T1', name: 'Eli Rourke',   job: 'Maintenance', grade: 'Technician', tag: false, repair: true,  verify: false },
      civilian:    { id: 'C1', name: 'Sam Doe',      job: 'Civilian',    grade: 'Citizen',  tag: false, repair: false, verify: false },
    };
    const ASSET = { assetId: 'workshop_lift_01', label: 'Hydraulic Lift #01', location: 'Workshop - Bay 1' };
    const params = new URLSearchParams(location.search);
    let role = params.get('role') && ROLES[params.get('role')] ? params.get('role') : 'mechanic';
    let kase = null;
    let panelOpen = false;
    let billing = params.get('billing') !== '0';
    let recipient = ['tagger', 'inspector', 'society', 'owner'].includes(params.get('recipient')) ? params.get('recipient') : 'tagger';
    const OWNER = 'Workshop Owner';                                   // preview owner named in Config.Assets[].billing.payer
    const modeOf = () => !billing ? null : (recipient === 'society' ? 'society_unsupported' : (recipient === 'owner' ? 'player' : recipient));
    const now = () => Math.floor(Date.now() / 1000);
    const me = () => ROLES[role];
    let nextId = 42;
    let previewDiagnosed = false;

    function hist(action, who, note, ago) { kase.history.push({ action, actor: who, note: note || null, at: now() - (ago || 0) }); }

    function snapshot() {
      const r = me();
      const status = kase ? kase.status : 'OPERATIONAL';
      const isTech = !!kase && kase.techId === r.id;
      const A = {
        diagnose: status === 'OPERATIONAL' && r.tag && !previewDiagnosed,
        tag: status === 'OPERATIONAL' && r.tag && previewDiagnosed,
        accept: status === 'OUT_OF_SERVICE' && r.repair,
        repair: status === 'REPAIR_IN_PROGRESS' && isTech,
        operate: true,
      };
      let hint = null;
      if (status === 'OPERATIONAL' && !r.tag) hint = 'no_access_note';
      else if (status === 'OUT_OF_SERVICE' && !r.repair) hint = 'wait_accept_note';
      else if (status === 'REPAIR_IN_PROGRESS' && !isTech) hint = 'wait_tech_note';
      const mode = (kase && kase.techId) ? modeOf() : null;
      const invoiceTo = (mode === 'tagger' && kase.taggedById !== kase.techId) ? kase.taggedBy : (mode === 'player' ? OWNER : null);
      const out = { ...ASSET, status, diagnosis: status === 'OPERATIONAL' ? { diagnosed: previewDiagnosed, fault: previewDiagnosed ? 'hydraulic_pressure' : null, label: previewDiagnosed ? 'Hydraulic pressure failure' : null, symptom: previewDiagnosed ? 'Hydraulic fluid is hissing out of the pressure line at the base of the lift.' : null } : null, now: now(), me: { job: r.job, grade: r.grade, isTechnician: isTech }, actions: A, hint, billing: { active: billing, amount: 350, mode, invoiceTo }, history: [] };
      if (kase) {
        out.case = { id: kase.id, serial: 'RT-' + String(kase.id).padStart(4, '0'), issue: kase.issue, taggedBy: kase.taggedBy, technician: kase.tech, verifier: kase.verifier, rejectReason: kase.rejectReason, rejectCount: kase.rejectCount, createdAt: kase.createdAt };
        out.history = kase.history.slice().reverse();
      }
      return out;
    }

    function push() { if (panelOpen) handle({ action: 'snapshot', data: snapshot() }); syncPlate(); }

    function syncPlate() {
      if (!params.get('plate') && !params.get('plateAlways')) return;
      if (kase && !panelOpen) handle({ action: 'plate', visible: true, x: 0.31, y: 0.40, status: kase.status, serial: 'RT-' + String(kase.id).padStart(4, '0'), label: ASSET.label, hint: '[E] Inspect', near: true });
      else handle({ action: 'plate', visible: false });
    }

    function result(ok, message) { handle({ action: 'result', ok, message }); }

    function setup(state) {
      if (!state || state === 'OPERATIONAL') { kase = null; return; }
      kase = { id: nextId, status: 'OUT_OF_SERVICE', issue: 'Hydraulic pressure failure', taggedBy: ROLES.mechanic.name, taggedById: 'M1', tech: null, techId: null, verifier: null, rejectReason: null, rejectCount: 0, createdAt: now() - 12 * 60, history: [] };
      hist('TAG', ROLES.mechanic.name, kase.issue, 12 * 60);
      if (state !== 'OUT_OF_SERVICE') { kase.status = 'REPAIR_IN_PROGRESS'; kase.tech = ROLES.maintenance.name; kase.techId = 'T1'; hist('ACCEPT', kase.tech, null, 9 * 60); }
    }

    function workThen(kind, label, ms, fn) {
      panelOpen = false; handle({ action: 'close' });
      handle({ action: 'progress', kind, duration: ms, label, hint: ui.cancel_hint, serial: kase ? 'RT-' + String(kase.id).padStart(4, '0') : 'RT-' + String(nextId).padStart(4, '0') });
      setTimeout(() => { handle({ action: 'progressEnd', ok: true }); fn(); setTimeout(openPanel, 350); }, ms);
    }

    function openPanel() { panelOpen = true; handle({ action: 'open', config: cfgPayload() }); handle({ action: 'snapshot', data: snapshot() }); syncPlate(); }

    function cfgPayload() {
      return { theme: params.get('theme') || document.documentElement.dataset.theme || 'industrial', allowThemeSwitch: true, sound: params.get('sound') !== '0', volume: 0.4, currency: '$', repairSeconds: 15, presets: ['Hydraulic pressure failure', 'Hydraulic fluid leak', 'Lift arm will not lock', 'Control panel unresponsive', 'Structural damage / cracked arm'], locales: window.PREVIEW_UI };
    }

    function handleCb(name, d) {
      const r = me();
      switch (name) {
        case 'close': panelOpen = false; syncPlate(); break;
        case 'savePrefs': if (d.theme) document.documentElement.dataset.theme = d.theme; break;
        case 'diagnose':
          if (kase || !r.tag) return result(false, ui.no_permission_tag);
          workThen('diagnose', ui.progress_diagnose, 2000, () => { previewDiagnosed = true; result(true, ui.diagnosed.replace('%s', 'Hydraulic pressure failure').replace('%s', 'Hydraulic fluid is hissing out of the pressure line at the base of the lift.')); });
          break;
        case 'tag':
          if (kase || !r.tag) return result(false, ui.no_permission_tag);
          workThen('tag', ui.progress_tag, 1600, () => {
            kase = { id: nextId++, status: 'OUT_OF_SERVICE', issue: d.issue, taggedBy: r.name, taggedById: r.id, tech: null, techId: null, verifier: null, rejectReason: null, rejectCount: 0, createdAt: now(), history: [] };
            hist('TAG', r.name, d.issue);
            result(true, ui.tag_applied.replace('%s', 'RT-' + String(kase.id).padStart(4, '0')).replace('%s', ASSET.label));
          });
          break;
        case 'accept':
          if (!kase || kase.status !== 'OUT_OF_SERVICE') return result(false, ui.case_taken);
          if (!r.repair) return result(false, ui.no_permission_repair);
          kase.status = 'REPAIR_IN_PROGRESS'; kase.tech = r.name; kase.techId = r.id; hist('ACCEPT', r.name);
          result(true, ui.case_accepted.replace('%s', 'RT-' + String(kase.id).padStart(4, '0'))); push(); break;
        case 'repair':
          if (!kase || kase.techId !== r.id) return result(false, ui.not_your_case);
          workThen('repair', ui.progress_repair, 3200, () => {
            const serial = 'RT-' + String(kase.id).padStart(4, '0');
            const tagger = kase.taggedBy, taggerId = kase.taggedById, techId = kase.techId;
            kase = null;
            previewDiagnosed = false;
            result(true, ui.reopened.replace('%s', serial).replace('%s', ASSET.label));
            const mode = modeOf();
            if ((mode === 'tagger' || mode === 'inspector') && taggerId !== techId) setTimeout(() => result(true, ui.billing_sent.replace('%s', 'INV-48213').replace('%s', tagger)), 500);
            else if (mode === 'player') setTimeout(() => result(true, ui.billing_sent.replace('%s', 'INV-48213').replace('%s', OWNER)), 500);
            else if (mode === 'society_unsupported') setTimeout(() => result(false, ui.billing_skipped_society), 500);
            push();
          });
          break;
        case 'operate':
          if (kase) handle({ action: 'lift', ok: false, locked: true, message: ui.lift_locked.replace('%s', ASSET.label).replace('%s', 'RT-' + String(kase.id).padStart(4, '0')) });
          else handle({ action: 'lift', ok: true, message: ui.lift_ok.replace('%s', ASSET.label) });
          break;
        default: break;
      }
      return Promise.resolve({ ok: true });
    }

    function buildDevBar() {
      const bar = $('#devbar');
      bar.classList.remove('hidden');
      bar.innerHTML = '<b>PREVIEW</b> role <select id="dvRole">' + Object.keys(ROLES).map((k) => '<option ' + (k === role ? 'selected' : '') + ' value="' + k + '">' + ROLES[k].name + ' (' + ROLES[k].job + ')</option>').join('') + '</select>'
        + ' <button id="dvOpen">open panel</button> <button id="dvReset">reset to OPERATIONAL</button> <button id="dvBilling">billing: ' + (billing ? 'on' : 'off') + '</button> payer <select id="dvRcp">' + ['tagger', 'inspector', 'owner', 'society'].map((k) => '<option ' + (k === recipient ? 'selected' : '') + ' value="' + k + '">' + k + '</option>').join('') + '</select>';
      
      $('#dvRole').addEventListener('change', (e) => { role = e.target.value; if (panelOpen) push(); });
      $('#dvOpen').addEventListener('click', openPanel);
      $('#dvReset').addEventListener('click', () => { kase = null; push(); });
      $('#dvRcp').addEventListener('change', (e) => { recipient = e.target.value; push(); });
      $('#dvBilling').addEventListener('click', (e) => { billing = !billing; e.target.textContent = 'billing: ' + (billing ? 'on' : 'off'); push(); });
    }

    function boot() {
      document.body.classList.add('dev-preview');
      if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');
      ui = Object.assign({}, window.PREVIEW_UI);
      applyLocale();
      if (params.get('devbar') !== '0') buildDevBar();
      setup(params.get('state'));
      if (params.get('open') !== '0') {
        if (params.get('prevstate')) lastSeen[ASSET.assetId] = params.get('prevstate');
        setTimeout(openPanel, 60);
      } else syncPlate();
      if (params.get('progress')) {
        handle({ action: 'progress', kind: params.get('progress'), duration: 60000, label: ui['progress_' + params.get('progress')], hint: ui.cancel_hint, serial: 'RT-0042' });
        setTimeout(() => { const el = $('#progress'); }, 0);
      }
      if (params.get('toast')) handle({ action: 'result', ok: params.get('toast') === 'ok', message: params.get('toast') === 'ok' ? ui.reopened.replace('%s', 'RT-0042').replace('%s', ASSET.label) : ui.self_verify });
    }
    return { handle: handleCb, boot, ROLES };
  })();

  window.__zelusPreview = Preview;

  if (!IN_GAME && !window.__zelusDemoExternal) {
    const s = document.createElement('script');
    s.src = 'preview-locale.js';
    s.onload = () => { if (!window.__zelusDemoBackend) Preview.boot(); };
    s.onerror = () => { if (!window.__zelusDemoBackend) Preview.boot(); };
    document.head.appendChild(s);
  }
})();
