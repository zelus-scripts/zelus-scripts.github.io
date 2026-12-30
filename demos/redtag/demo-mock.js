/* ============================================================================
   ZELUS RED TAG — Interactive Web Demo Mock Backend
   Drives the real NUI (app.js) with realistic RP equipment, all 10 faults,
   Condition wear bar, Temporary Fix, Zelus Billing invoices, and lazy-loaded
   looping gameplay video clips behind the panel.
   ============================================================================ */
(function () {
  'use strict';
  window.__zelusDemoExternal = true;

  const $ = (s, r = document) => r.querySelector(s);
  const nowSec = () => Math.floor(Date.now() / 1000);

  const ASSETS = {
    workshop_lift_01: {
      assetId: 'workshop_lift_01',
      label: 'Hydraulic Lift #01',
      location: 'Workshop - Bay 1',
      operateLabel: 'Operate Lift',
      ownerName: 'Bay 1 Workshop',
      clipPrefix: 'lift',
      threshold: 65,
      faults: [
        {"id": "hydraulic_pressure", "label": "Hydraulic pressure failure", "difficulty": "medium", "cost": 400, "repairSeconds": 15, "symptom": "Hydraulic fluid is hissing out of the pressure line at the base of the lift."},
        {"id": "hydraulic_leak", "label": "Hydraulic fluid leak", "difficulty": "light", "cost": 250, "repairSeconds": 10, "symptom": "A dark puddle of hydraulic fluid is spreading on the floor under the lift."},
        {"id": "arm_lock", "label": "Lift arm will not lock", "difficulty": "medium", "cost": 400, "repairSeconds": 15, "symptom": "The lift jerks and stops: the arm lock knocks loose and the arm will not hold.", "onOperate": true},
        {"id": "control_panel", "label": "Control panel unresponsive", "difficulty": "medium", "cost": 450, "repairSeconds": 15, "symptom": "The control panel sparks when pressed and the lift does not respond.", "onOperate": true},
        {"id": "structural", "label": "Structural damage / cracked arm", "difficulty": "heavy", "cost": 750, "repairSeconds": 22, "symptom": "A fatigue crack has opened in the lift runway next to the post."},
      ],
    },
    building_elevator_01: {
      assetId: 'building_elevator_01',
      label: 'Building Elevator #01',
      location: 'Arcadius Business Center - Office Lobby',
      operateLabel: 'Call Elevator',
      ownerName: 'Arcadius Facilities',
      clipPrefix: 'elev',
      threshold: 65,
      faults: [
        {"id": "elevator_doors", "label": "Elevator doors will not close", "difficulty": "medium", "cost": 350, "repairSeconds": 14, "symptom": "Door fault: the floor indicator warns of a fault with a blinking red shield and the elevator does not respond.", "code": "ERR1", "operateMessage": "Elevator out of service — ERR1 (doors)"},
        {"id": "elevator_call_panel", "label": "Call panel unresponsive", "difficulty": "medium", "cost": 400, "repairSeconds": 15, "symptom": "The call panel is sparking and the floor buttons do nothing.", "onOperate": true, "code": "ERR3", "operateMessage": "Elevator out of service — ERR3 (call panel)"},
        {"id": "elevator_cabin_stuck", "label": "Cabin stuck between floors", "difficulty": "heavy", "cost": 800, "repairSeconds": 24, "symptom": "The cabin has stopped between floors: the floor indicator warns of a fault and the alarm keeps sounding.", "code": "ERR2", "operateMessage": "Elevator out of service — ERR2 (cabin stuck)"},
        {"id": "elevator_motor", "label": "Traction motor overheating", "difficulty": "heavy", "cost": 900, "repairSeconds": 26, "symptom": "Smoke is pouring from the motor housing above the elevator doors.", "code": "ERR4", "operateMessage": "Elevator out of service — ERR4 (motor)"},
        {"id": "elevator_leak", "label": "Elevator hydraulic leak", "difficulty": "light", "cost": 250, "repairSeconds": 10, "symptom": "Hydraulic oil is seeping out from under the elevator doors onto the landing.", "code": "ERR5", "operateMessage": "Elevator out of service — ERR5 (leak)"},
      ],
    },
  };

  const ROLES = {
    mechanic: { id: 'MV-1042', name: 'Marcus Vance', job: 'mechanic', grade: 2, canTag: true, canRepair: false },
    maintenance: { id: 'DK-2088', name: 'David Kowalski', job: 'maintenance', grade: 3, canTag: false, canRepair: true },
    staff: { id: 'EB-3011', name: 'Elena Brooks', job: 'realestate', grade: 1, canTag: false, canRepair: false },
  };

  const state = {
    assetId: 'workshop_lift_01',
    faultId: 'hydraulic_pressure',
    roleKey: 'mechanic',
    noTechOnline: false,
    sideView: true,
    nextCaseId: 42,
    working: false,
    panelOpen: false,
    assets: {},
  };

  function makeAssetState(assetId, faultId) {
    const def = ASSETS[assetId];
    const fault = def.faults.find((f) => f.id === faultId) || def.faults[0];
    return {
      faultId: fault.id,
      diagnosed: false,
      wear: 75, // 25% condition -> "Service recommended"
      lastServiced: nowSec() - 6 * 86400,
      kase: null,
      lastClosedHistory: [],
    };
  }

  Object.keys(ASSETS).forEach((id) => {
    state.assets[id] = makeAssetState(id, ASSETS[id].faults[0].id);
  });

  /* -------------------- Lazy Background Video Stage -------------------- */
  let clipManifest = {};
  let activeClipKey = '';

  fetch('clips/manifest.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (j && j.clips && typeof j.clips === 'object') {
        clipManifest = j.clips;
        syncStage();
      }
    })
    .catch(() => {});

  function currentStageInfo() {
    const def = ASSETS[state.assetId];
    const st = state.assets[state.assetId];
    const fault = def.faults.find((f) => f.id === st.faultId) || def.faults[0];
    const kase = st.kase;

    if (state.working === 'diagnose') {
      return { step: 'diagnose', clipKey: def.clipPrefix + '_diagnose', title: 'Diagnosing Fault', desc: 'Technician inspects the equipment on-site to pinpoint ' + fault.label + '.', meta: 'IN-GAME ACTION · DIAGNOSE' };
    }
    if (state.working === 'tag') {
      return { step: 'tagged', clipKey: def.clipPrefix + '_tagged', title: 'Applying Physical Red Tag', desc: 'Hanging the OUT OF SERVICE lockout placard directly on ' + def.label + '.', meta: 'IN-GAME ACTION · RED TAG LOCKOUT' };
    }
    if (state.working === 'repair') {
      return { step: 'repair', clipKey: def.clipPrefix + '_repair_' + fault.id, fallbackClipKey: def.clipPrefix + '_repair', title: 'Hands-On Maintenance Repair', desc: 'Certified technician working at the calibrated workspot to restore 100% condition.', meta: 'IN-GAME ACTION · REPAIR' };
    }
    if (state.working === 'tempfix') {
      return { step: 'tempfix', clipKey: def.clipPrefix + '_tempfix', title: 'Applying Temporary Fix', desc: 'Improvised field patch to get the equipment moving at 10% condition until maintenance arrives.', meta: 'IN-GAME ACTION · TEMPORARY FIX' };
    }
    if (kase) {
      if (kase.status === 'OUT_OF_SERVICE') {
        return { step: 'tagged', clipKey: def.clipPrefix + '_tagged', title: 'Locked Out — OUT OF SERVICE', desc: state.roleKey === 'maintenance' ? 'Click Accept Job to take this repair, then start repairing the equipment.' : 'The equipment is locked out. Switch to Maintenance to accept the job and repair it.', meta: 'STEP 3 · ACCEPT THE JOB' };
      }
      if (kase.status === 'REPAIR_IN_PROGRESS') {
        return { step: 'repair', clipKey: def.clipPrefix + '_repair_' + fault.id, fallbackClipKey: def.clipPrefix + '_repair', title: 'Repair Claimed by Technician', desc: 'Click Repair to run the hands-on maintenance animation, restore 100% condition, and issue the invoice.', meta: 'STEP 4 · COMPLETE REPAIR & INVOICE' };
      }
      if (kase.status === 'TEMPORARY_FIX') {
        return { step: 'tempfix', clipKey: def.clipPrefix + '_tempfix', title: 'Running on Temporary Fix (10%)', desc: state.roleKey === 'maintenance' ? 'Equipment is usable at low condition. Accept the job to perform a full service.' : 'Equipment is usable at low condition. Switch to Maintenance to perform a full service.', meta: 'TEMPORARY FIX · NEEDS PROPER SERVICE' };
      }
    }
    if (st.faultId) {
      return {
        step: 'symptom',
        clipKey: def.clipPrefix + '_' + fault.id,
        fallbackClipKey: def.clipPrefix + '_symptom',
        title: (fault.code ? fault.code + ' · ' : '') + fault.label,
        desc: fault.symptom,
        meta: st.diagnosed ? 'STEP 2 · APPLY RED TAG LOCKOUT' : 'STEP 1 · OPERATE OR DIAGNOSE FAULT',
      };
    }
    return { step: 'operational', clipKey: def.clipPrefix + '_idle', title: 'Operational — 100% Condition', desc: 'Equipment is back in service with a clean history and fresh service date. Pick another fault above to replay.', meta: 'BACK IN SERVICE · INVOICE ISSUED' };
  }

  function nextRole() {
    const st = state.assets[state.assetId];
    if (st.kase) return 'maintenance';
    if (st.faultId) return 'mechanic';
    return 'mechanic';
  }

  function syncRoleButton() {
    const b = $('#dmNextRole');
    if (!b) return;
    const want = nextRole();
    const st = state.assets[state.assetId];
    const open = $('#dmReopenPanel');
    if (state.working) {
      b.hidden = true;
    } else if (state.roleKey !== want) {
      b.hidden = false;
      b.textContent = want === 'maintenance' ? 'Switch to Maintenance →' : 'Switch to Mechanic →';
    } else {
      b.hidden = true;
    }
    if (open) open.hidden = state.panelOpen || !!state.working;
    const actions = $('#dmSceneActions');
    if (actions) actions.hidden = b.hidden && (!open || open.hidden);
  }

  function syncStage() {
    const info = currentStageInfo();
    const def = ASSETS[state.assetId];
    const stage = $('#demoStage');
    stage.dataset.step = info.step;
    document.body.classList.toggle('demo-working', !!state.working);
    $('#demoSceneAsset').textContent = def.label.toUpperCase();
    $('#demoSceneTitle').textContent = info.title;
    $('#demoSceneDesc').textContent = info.desc;
    $('#demoSceneMeta').textContent = info.meta;
    syncRoleButton();

    const vid = $('#demoBgVideo');
    const url = clipManifest[info.clipKey] || (info.fallbackClipKey && clipManifest[info.fallbackClipKey]) || '';
    if (url) {
      if (activeClipKey !== url) {
        activeClipKey = url;
        vid.src = url;
        vid.load();
      }
      vid.classList.remove('hidden');
      vid.play().catch(() => {});
    } else {
      activeClipKey = '';
      vid.pause();
      vid.classList.add('hidden');
    }
  }

  /* -------------------- NUI Snapshot Builder -------------------- */
  // Server wording from locales/en.lua.
  const SERVER_TEXT = {
    "diagnosed": "Diagnosis: %s. %s",
    "tag_applied": "Red tag %s applied: %s is OUT OF SERVICE.",
    "case_accepted": "You accepted case %s. Carry out the repair, then mark it repaired.",
    "reopened": "Case %s repaired. %s is back in service.",
    "billing_sent": "Maintenance invoice %s issued to %s, who applied the tag.",
    "temp_fix_done": "Temporary fix done on %s. It is back in service at low condition and still needs proper service.",
    "lift_locked": "LOCKED OUT - %s is out of service (%s).",
    "lift_ok": "%s operated.",
    "elevator_fault_label": "%s (%s)",
    "elevator_other_message": "%s (%s)"
};
  function L(key, ...args) {
    let i = 0;
    return SERVER_TEXT[key].replace(/%s/g, () => String(args[i++]));
  }

  function handleNui(msg) {
    if (typeof window.__zelusHandle === 'function') window.__zelusHandle(msg);
  }

  function buildSnapshot() {
    const def = ASSETS[state.assetId];
    const st = state.assets[state.assetId];
    const role = ROLES[state.roleKey];
    const kase = st.kase;
    const status = kase ? kase.status : 'OPERATIONAL';
    const fault = def.faults.find((f) => f.id === st.faultId) || null;
    const isTech = !!(kase && kase.techId === role.id);

    const faultDisplay = {};
    def.faults.forEach((f) => { if (f.code) faultDisplay[f.label] = L('elevator_fault_label', f.label, f.code); });

    const canTempFix = state.noTechOnline && (
      (status === 'OPERATIONAL' && !!fault) ||
      status === 'OUT_OF_SERVICE' ||
      status === 'NEEDS_SERVICE'
    );

    const actions = {
      diagnose: status === 'OPERATIONAL' && role.canTag && !!fault && !st.diagnosed,
      tag: status === 'OPERATIONAL' && role.canTag && (!fault || st.diagnosed),
      accept: (status === 'OUT_OF_SERVICE' || status === 'TEMPORARY_FIX' || status === 'NEEDS_SERVICE') && role.canRepair,
      repair: status === 'REPAIR_IN_PROGRESS' && isTech,
      tempFix: canTempFix,
      operate: true,
    };

    let hint = null;
    if (status === 'OUT_OF_SERVICE' && !role.canRepair) hint = 'wait_accept_note';
    else if (status === 'TEMPORARY_FIX' && !role.canRepair) hint = 'temp_fix_note';
    else if (status === 'REPAIR_IN_PROGRESS' && !isTech) hint = 'wait_tech_note';

    const activeFault = kase
      ? def.faults.find((f) => f.label === kase.issue) || fault
      : (st.diagnosed ? fault : null);

    const pct = Math.max(0, Math.min(100, Math.round(100 - st.wear)));
    const snap = {
      assetId: def.assetId,
      label: def.label,
      location: def.location,
      operateLabel: def.operateLabel,
      status,
      presets: def.faults.map((f) => f.label),
      faultDisplay: Object.keys(faultDisplay).length ? faultDisplay : null,
      diagnosis: status === 'OPERATIONAL' && fault
        ? {
            diagnosed: st.diagnosed,
            fault: st.diagnosed ? fault.id : null,
            label: st.diagnosed ? fault.label : null,
            symptom: st.diagnosed ? fault.symptom : null,
          }
        : null,
      repair: activeFault ? { cost: activeFault.cost, seconds: activeFault.repairSeconds, difficulty: activeFault.difficulty } : null,
      tempFixSeconds: activeFault ? Math.round(activeFault.repairSeconds * 1.5) : 18,
      now: nowSec(),
      me: { job: role.job, grade: role.grade, isTechnician: isTech },
      actions,
      hint,
      billing: {
        active: true,
        amount: activeFault ? activeFault.cost : 350,
        mode: 'player',
        invoiceTo: def.ownerName,
      },
      condition: {
        percent: pct,
        wear: st.wear,
        threshold: def.threshold,
        serviceRecommended: st.wear > def.threshold,
        lastServiced: st.lastServiced,
      },
      history: kase ? kase.history.slice().reverse() : st.lastClosedHistory.slice().reverse(),
    };

    if (kase) {
      snap.case = {
        id: kase.id,
        serial: 'RT-' + String(kase.id).padStart(4, '0'),
        issue: kase.issue,
        taggedBy: kase.taggedBy,
        technician: kase.tech,
        createdAt: kase.createdAt,
        acceptedAt: kase.acceptedAt || null,
      };
    }
    return snap;
  }

  function pushSnapshot() {
    if (state.panelOpen) handleNui({ action: 'snapshot', data: buildSnapshot() });
    syncStage();
    syncBarLabels();
  }

  function openPanel() {
    const def = ASSETS[state.assetId];
    state.panelOpen = true;
    handleNui({
      action: 'open',
      config: {
        theme: document.documentElement.dataset.theme || 'industrial',
        allowThemeSwitch: true,
        sound: true,
        volume: 0.35,
        currency: '$',
        repairSeconds: 15,
        presets: def.faults.map((f) => f.label),
        locales: window.PREVIEW_UI,
      },
    });
    handleNui({ action: 'snapshot', data: buildSnapshot() });
    syncStage();
    syncBarLabels();
  }

  function toast(ok, message, style) {
    handleNui({ action: 'result', ok, message, style });
  }

  function runWork(kind, label, ms, onDone) {
    const st = state.assets[state.assetId];
    state.working = kind;
    state.panelOpen = false;
    handleNui({ action: 'close' });
    syncStage();
    handleNui({
      action: 'progress',
      kind: kind === 'tempfix' ? 'repair' : kind,
      duration: ms,
      label,
      hint: 'Live preview action',
      serial: st.kase ? 'RT-' + String(st.kase.id).padStart(4, '0') : 'RT-' + String(state.nextCaseId).padStart(4, '0'),
    });
    setTimeout(() => {
      handleNui({ action: 'progressEnd', ok: true });
      state.working = false;
      onDone();
      setTimeout(openPanel, 280);
    }, ms);
  }

  /* -------------------- NUI Callback Handler -------------------- */
  function handleCallback(name, d) {
    const def = ASSETS[state.assetId];
    const st = state.assets[state.assetId];
    const role = ROLES[state.roleKey];
    const fault = def.faults.find((f) => f.id === st.faultId) || null;
    const ui = window.PREVIEW_UI || {};

    switch (name) {
      case 'close':
        state.panelOpen = false;
        syncStage();
        break;
      case 'savePrefs':
        if (d.theme) document.documentElement.dataset.theme = d.theme;
        break;
      case 'operate': {
        const active = st.kase ? def.faults.find((f) => f.label === st.kase.issue) || fault : fault;
        const locked = !!(st.kase && st.kase.status !== 'TEMPORARY_FIX' && st.kase.status !== 'NEEDS_SERVICE');
        let msg;
        if (locked) {
          const serial = 'RT-' + String(st.kase.id).padStart(4, '0');
          msg = L('lift_locked', def.label, serial);
        } else {
          msg = L('lift_ok', def.label);
          if (active) {
            msg += ' ' + active.symptom;
            if (active.onOperate) msg = def.label + ': ' + active.symptom;
          }
        }
        if (active && active.operateMessage) {
          msg = st.kase && st.kase.status === 'TEMPORARY_FIX'
            ? L('elevator_other_message', msg, active.code)
            : active.operateMessage;
        }
        handleNui({ action: 'lift', ok: !locked, locked, message: msg, fault: !locked && !!active });
        // The real NUI renders operating results inside an open panel and as a toast when closed.
        // Mirror that message as a toast here as well so the demo shows both.
        if (state.panelOpen) toast(!locked, msg, locked || active ? 'fault' : undefined);
        break;
      }
      case 'diagnose': {
        if (st.kase || !role.canTag || !fault) return Promise.resolve({ ok: false });
        runWork('diagnose', ui.progress_diagnose || 'Diagnosing', 1600, () => {
          st.diagnosed = true;
          const display = fault.code ? L('elevator_fault_label', fault.label, fault.code) : fault.label;
          toast(true, L('diagnosed', display, fault.symptom), 'fault');
        });
        break;
      }
      case 'tag': {
        if (st.kase || !role.canTag) return Promise.resolve({ ok: false });
        const issue = (d && d.issue) || (fault && fault.label) || def.faults[0].label;
        runWork('tag', ui.progress_tag || 'Applying red tag', 1400, () => {
          const id = state.nextCaseId++;
          st.kase = {
            id,
            status: 'OUT_OF_SERVICE',
            issue,
            taggedBy: role.name,
            taggedById: role.id,
            tech: null,
            techId: null,
            createdAt: nowSec(),
            history: [{ action: 'TAG', actor: role.name, note: issue, at: nowSec() }],
          };
          const serial = 'RT-' + String(id).padStart(4, '0');
          toast(true, L('tag_applied', serial, def.label), 'fault');
        });
        break;
      }
      case 'accept': {
        if (!st.kase || !role.canRepair) return Promise.resolve({ ok: false });
        st.kase.status = 'REPAIR_IN_PROGRESS';
        st.kase.tech = role.name;
        st.kase.techId = role.id;
        st.kase.acceptedAt = nowSec();
        st.kase.history.push({ action: 'ACCEPT', actor: role.name, note: null, at: nowSec() });
        const serial = 'RT-' + String(st.kase.id).padStart(4, '0');
        toast(true, L('case_accepted', serial));
        pushSnapshot();
        break;
      }
      case 'repair': {
        if (!st.kase || st.kase.techId !== role.id) return Promise.resolve({ ok: false });
        runWork('repair', ui.progress_repair || 'Repairing', 2400, () => {
          const serial = 'RT-' + String(st.kase.id).padStart(4, '0');
          const invCode = 'INV-' + (48200 + st.kase.id);
          st.kase.history.push({ action: 'REPAIRED', actor: role.name, note: null, at: nowSec() });
          st.kase.history.push({ action: 'INVOICE', actor: role.name, note: invCode + ' -> ' + def.ownerName, at: nowSec() });
          st.lastClosedHistory = st.kase.history.slice();
          st.kase = null;
          st.faultId = null;
          st.diagnosed = false;
          st.wear = 0;
          st.lastServiced = nowSec();
          toast(true, L('reopened', serial, def.label));
          setTimeout(() => {
            toast(true, L('billing_sent', invCode, def.ownerName));
          }, 550);
        });
        break;
      }
      case 'tempfix': {
        if (!state.noTechOnline) return Promise.resolve({ ok: false });
        runWork('tempfix', ui.progress_temp_fix || 'Applying a temporary fix', 1800, () => {
          if (!st.kase) {
            const id = state.nextCaseId++;
            st.kase = {
              id,
              status: 'TEMPORARY_FIX',
              issue: (fault && fault.label) || def.faults[0].label,
              taggedBy: role.name,
              taggedById: role.id,
              tech: null,
              techId: null,
              createdAt: nowSec(),
              history: [],
            };
          } else {
            st.kase.status = 'TEMPORARY_FIX';
          }
          st.wear = 90; // 10% condition
          st.diagnosed = false;
          const invCode = 'INV-' + (48300 + st.kase.id);
          st.kase.history.push({ action: 'TEMP_FIX', actor: role.name, note: 'Temporary fix - needs proper service', at: nowSec() });
          st.kase.history.push({ action: 'INVOICE', actor: role.name, note: invCode + ' -> ' + def.ownerName + ' (temporary fix)', at: nowSec() });
          toast(true, L('temp_fix_done', def.label));
          setTimeout(() => {
            toast(true, L('billing_sent', invCode, def.ownerName));
          }, 500);
        });
        break;
      }
      default:
        break;
    }
    return Promise.resolve({ ok: true });
  }

  /* -------------------- Demo Bar Wiring -------------------- */
  function populateFaultSelect() {
    const def = ASSETS[state.assetId];
    const st = state.assets[state.assetId];
    const sel = $('#dmFault');
    sel.innerHTML = def.faults.map((f) => {
      const label = (f.code ? f.code + ' · ' : '') + f.label;
      return '<option value="' + f.id + '"' + (f.id === st.faultId ? ' selected' : '') + '>' + label + '</option>';
    }).join('');
  }

  function syncBarLabels() {
    const st = state.assets[state.assetId];
    const pct = Math.max(0, Math.min(100, Math.round(100 - st.wear)));
    const condBtn = $('#dmCondBtn');
    condBtn.textContent = 'Condition: ' + pct + '%';
    condBtn.classList.toggle('is-on', pct <= 25);

    const tempBtn = $('#dmTempBtn');
    tempBtn.textContent = 'Temp Fix: ' + (state.noTechOnline ? 'On' : 'Off');
    tempBtn.classList.toggle('is-on', state.noTechOnline);

    const layBtn = $('#dmLayoutBtn');
    layBtn.textContent = state.sideView ? 'Side View' : 'Centered';
    document.body.classList.toggle('demo-side', state.sideView);
  }

  function resetCurrentAsset(faultId) {
    const def = ASSETS[state.assetId];
    state.assets[state.assetId] = makeAssetState(state.assetId, faultId || def.faults[0].id);
    populateFaultSelect();
    if (!state.panelOpen) openPanel();
    else pushSnapshot();
  }

  function boot() {
    document.body.classList.add('web-demo', 'demo-side');
    const params = new URLSearchParams(location.search);
    if (params.get('asset') && ASSETS[params.get('asset')]) state.assetId = params.get('asset');
    if (params.get('role') && ROLES[params.get('role')]) state.roleKey = params.get('role');
    if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');

    $('#dmAsset').value = state.assetId;
    $('#dmRole').value = state.roleKey;
    populateFaultSelect();

    $('#dmAsset').addEventListener('change', (e) => {
      state.assetId = e.target.value;
      populateFaultSelect();
      if (!state.panelOpen) openPanel();
      else pushSnapshot();
    });

    $('#dmFault').addEventListener('change', (e) => {
      resetCurrentAsset(e.target.value);
    });

    $('#dmRole').addEventListener('change', (e) => {
      state.roleKey = e.target.value;
      if (!state.panelOpen) openPanel();
      else pushSnapshot();
    });

    $('#dmCondBtn').addEventListener('click', () => {
      const st = state.assets[state.assetId];
      st.wear = st.wear > 50 ? 0 : 75;
      pushSnapshot();
    });

    $('#dmTempBtn').addEventListener('click', () => {
      state.noTechOnline = !state.noTechOnline;
      pushSnapshot();
    });

    $('#dmLayoutBtn').addEventListener('click', () => {
      state.sideView = !state.sideView;
      syncBarLabels();
    });

    $('#dmResetBtn').addEventListener('click', () => {
      const selFault = $('#dmFault').value;
      resetCurrentAsset(selFault);
    });

    $('#dmNextRole').addEventListener('click', () => {
      if (state.working) return;
      const sel = $('#dmRole');
      sel.value = nextRole();
      sel.dispatchEvent(new Event('change'));
    });
    $('#dmReopenPanel').addEventListener('click', () => { if (!state.working) openPanel(); });

    // Keep layout aligned with the responsive control bar and place centered-view toasts in reserved space.
    const syncLayout = () => {
      const barH = document.querySelector('#demoBar').getBoundingClientRect().height;
      document.documentElement.style.setProperty('--demo-bar-h', Math.ceil(barH) + 'px');
      const box = $('#toasts');
      document.body.classList.toggle('demo-has-toasts', box.children.length > 0);
      document.documentElement.style.setProperty('--demo-toast-h', Math.ceil(box.getBoundingClientRect().height) + 'px');
      document.documentElement.style.setProperty('--demo-card-h', Math.ceil($('#demoSceneCard').getBoundingClientRect().height) + 'px');
    };
    new ResizeObserver(syncLayout).observe($('#demoBar'));
    new ResizeObserver(syncLayout).observe($('#demoSceneCard'));
    new ResizeObserver(syncLayout).observe($('#toasts'));
    new MutationObserver(syncLayout).observe($('#toasts'), { childList: true });
    window.addEventListener('resize', syncLayout);
    syncLayout();

    openPanel();
  }

  window.__zelusDemoBackend = { handle: handleCallback, state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
