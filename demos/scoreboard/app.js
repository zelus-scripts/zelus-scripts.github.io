(() => {
  'use strict';

  const app = document.getElementById('app');
  const snowEl = document.getElementById('snow');
  const toastEl = document.getElementById('toast');

  const ALL_THEMES = [
    { id: 'sidebar', label: 'Sidebar' },
    { id: 'bento', label: 'Bento' },
    { id: 'compact', label: 'Compact' },
    { id: 'christmas', label: 'Festive' },
  ];

  const ACCENTS = ['#10b981', '#06b6d4', '#f59e0b', '#6366f1', '#e11d48'];

  let state = {
    open: false,
    theme: 'christmas',
    accent: '#10b981',
    compactTab: 'overview',
    search: '',
    config: {
      serverName: 'ZELUS RP',
      serverSubtitle: 'LOS SANTOS ROLEPLAY',
      discordInvite: 'discord.gg/t4nxtuydHY',
      discordCta: 'Events, gifts & support on',
      defaultTheme: 'christmas',
      defaultAccent: '#10b981',
      enableHolidayTheme: true,
      allowThemeSwitch: true,
      showPlayerJobs: true,
      showPlayerIds: true,
      showPlayerPing: true,
      locales: {},
    },
    data: {
      online: 0,
      maxSlots: 48,
      uptime: '00h 00m',
      selfId: 0,
      selfPing: 0,
      services: [],
      heists: [],
      players: [],
    },
  };

  let toastTimer = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loc(key, fallback) {
    return (state.config.locales && state.config.locales[key]) || fallback;
  }

  function safeStorageGet(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }

  function safeStorageSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (_) {}
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function buildSnow() {
    if (snowEl.childElementCount > 0) return;
    let html = '';
    for (let i = 0; i < 120; i++) {
      const l = ((i * 97.3) % 100).toFixed(2);
      const t = ((i * 211) % 100).toFixed(2);
      const k = i % 10;
      const dur = 7 + (i % 6);
      const del = -(i % 8);
      if (k === 0) {
        const s = 12 + (i % 3) * 5;
        html += '<i style="left:' + l + '%;top:' + t + '%;width:' + s + 'px;height:' + s + 'px;filter:blur(3px);opacity:.65;animation-duration:' + dur + 's;animation-delay:' + del + 's"></i>';
      } else if (k < 3) {
        const fs = 11 + (i % 4) * 4;
        html += '<i class="c" style="left:' + l + '%;top:' + t + '%;font-size:' + fs + 'px;opacity:.85;animation-duration:' + dur + 's;animation-delay:' + del + 's">&#10052;</i>';
      } else {
        const s = 3 + (i % 4) * 1.4;
        const op = (0.55 + (i % 4) / 10).toFixed(2);
        html += '<i style="left:' + l + '%;top:' + t + '%;width:' + s + 'px;height:' + s + 'px;opacity:' + op + ';animation-duration:' + dur + 's;animation-delay:' + del + 's"></i>';
      }
    }
    snowEl.innerHTML = html;
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return 'rgba(16,185,129,' + alpha + ')';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function applyAccent(hex) {
    state.accent = hex;
    document.documentElement.style.setProperty('--accent', hex);
    document.documentElement.style.setProperty('--accent-soft', hexToRgba(hex, 0.16));
    document.documentElement.style.setProperty('--accent-border', hexToRgba(hex, 0.38));
    safeStorageSet('zelus_scoreboard_accent', hex);
    renderDots();
  }

  function availableThemes() {
    return ALL_THEMES.filter((t) => state.config.enableHolidayTheme || t.id !== 'christmas');
  }

  function applyTheme(themeId) {
    const list = availableThemes();
    const valid = list.some((t) => t.id === themeId) ? themeId : (list[0] ? list[0].id : 'sidebar');
    state.theme = valid;
    app.classList.remove('t-sidebar', 't-bento', 't-compact', 't-christmas');
    app.classList.add('t-' + valid);
    if (valid === 'christmas') buildSnow();
    safeStorageSet('zelus_scoreboard_theme', valid);
    renderSwitchers();
  }

  function renderSwitchers() {
    const list = availableThemes();
    const show = state.config.allowThemeSwitch !== false;
    document.querySelectorAll('[data-switch-wrap]').forEach((el) => {
      el.classList.toggle('hidden', !show);
    });
    if (!show) return;

    const html = list
      .map((t) => '<button type="button" class="' + (t.id === state.theme ? 'on' : '') + '" data-set-theme="' + t.id + '">' + esc(t.label) + '</button>')
      .join('');
    document.querySelectorAll('[data-sw]').forEach((el) => { el.innerHTML = html; });
  }

  function renderDots() {
    const html = ACCENTS
      .map((c) => '<button type="button" class="' + (c === state.accent ? 'on' : '') + '" style="background:' + c + '" data-set-accent="' + c + '" aria-label="Accent ' + c + '"></button>')
      .join('');
    document.querySelectorAll('[data-dots]').forEach((el) => { el.innerHTML = html; });
  }

  function formatBrand(name) {
    const parts = String(name || 'ZELUS RP').trim().split(/\s+/);
    if (parts.length === 1) return esc(parts[0]);
    const last = parts.pop();
    return esc(parts.join(' ')) + ' <em>' + esc(last) + '</em>';
  }

  function pingBars(ms) {
    const cls = ms < 50 ? 'g' : (ms < 110 ? 'y' : 'r');
    return '<span class="ping ' + cls + '"><s></s><s></s><s></s><s></s></span>';
  }

  function initials(name) {
    const parts = String(name || '?').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return String(name || '?').slice(0, 2).toUpperCase();
  }

  function applyLocalesAndConfig() {
    document.querySelectorAll('[data-loc]').forEach((el) => {
      const k = el.getAttribute('data-loc');
      if (state.config.locales && state.config.locales[k]) {
        el.textContent = state.config.locales[k];
      }
    });
    const ph = loc('search_placeholder', 'Search by name, ID or job...');
    document.querySelectorAll('[data-search]').forEach((el) => { el.placeholder = ph; });

    document.querySelectorAll('[data-bind="brand"]').forEach((el) => { el.innerHTML = formatBrand(state.config.serverName); });
    document.querySelectorAll('[data-bind="subtitle"]').forEach((el) => { el.textContent = state.config.serverSubtitle || ''; });
    document.querySelectorAll('[data-bind="discordInvite"]').forEach((el) => { el.textContent = state.config.discordInvite || ''; });
    document.querySelectorAll('[data-bind="discordCta"]').forEach((el) => { el.textContent = state.config.discordCta || ''; });
  }

  function renderPlayers() {
    const q = state.search.trim().toLowerCase();
    const filtered = (state.data.players || []).filter((p) => {
      if (!q) return true;
      const idStr = '#' + String(p.id).padStart(2, '0');
      return String(p.name || '').toLowerCase().includes(q)
        || idStr.includes(q)
        || String(p.id).includes(q)
        || String(p.job || '').toLowerCase().includes(q);
    });

    const youLabel = esc(loc('you', 'YOU'));
    const emptyMsg = '<div class="empty-msg">' + esc(loc('no_players', 'No matching players found.')) + '</div>';

    document.querySelectorAll('[data-pl]').forEach((el) => {
      const limitAttr = el.getAttribute('data-pl');
      const list = limitAttr === 'all' ? filtered : filtered.slice(0, Number(limitAttr) || 4);
      if (list.length === 0) {
        el.innerHTML = emptyMsg;
        return;
      }
      el.innerHTML = list.map((p) => {
        const isYou = p.id === state.data.selfId;
        const idHtml = state.config.showPlayerIds !== false
          ? '<span class="id">#' + String(p.id).padStart(2, '0') + '</span>'
          : '<span class="id">--</span>';
        const jobHtml = state.config.showPlayerJobs !== false
          ? '<span class="job ' + esc(p.badge || 'CIVILIAN') + '">' + esc(p.job || 'CIVILIAN') + '</span>'
          : '<span></span>';
        const pingHtml = state.config.showPlayerPing !== false
          ? '<span class="ms">' + pingBars(p.ping || 0) + esc(p.ping || 0) + 'ms</span>'
          : '<span class="ms"></span>';
        return '<div class="p' + (isYou ? ' is-you' : '') + '">'
          + idHtml
          + '<span class="nm"><span class="av">' + esc(initials(p.name)) + '</span><span class="nt">' + esc(p.name) + '</span>'
          + (isYou ? '<span class="you">' + youLabel + '</span>' : '')
          + '</span>'
          + jobHtml
          + pingHtml
          + '</div>';
      }).join('');
    });
  }

  function renderData() {
    const d = state.data;
    document.querySelectorAll('[data-bind="onlineStrip"]').forEach((el) => {
      el.innerHTML = esc(d.online) + '<small>/' + esc(d.maxSlots) + '</small>';
    });
    document.querySelectorAll('[data-bind="onlineFull"]').forEach((el) => {
      el.textContent = d.online + ' / ' + d.maxSlots;
    });
    document.querySelectorAll('[data-bind="uptime"]').forEach((el) => { el.textContent = d.uptime || '00h 00m'; });
    document.querySelectorAll('[data-bind="selfId"]').forEach((el) => { el.textContent = '#' + d.selfId; });
    document.querySelectorAll('[data-bind="selfPing"]').forEach((el) => { el.textContent = (d.selfPing || 0) + ' ms'; });

    const services = d.services || [];
    const totalLabel = esc(loc('total', 'Total'));
    document.querySelectorAll('[data-duty="pills"]').forEach((el) => {
      el.innerHTML = services.map((s) => '<span>' + esc(s.label) + '<b>' + esc(s.count) + '</b></span>').join('');
    });
    document.querySelectorAll('[data-duty="grid"]').forEach((el) => {
      el.innerHTML = services.map((s) => '<div><b>' + esc(s.count) + '</b><span>' + esc(s.label) + '</span></div>').join('')
        + '<div><b>' + esc(d.online) + '</b><span>' + totalLabel + '</span></div>';
    });
    document.querySelectorAll('[data-duty="leds"]').forEach((el) => {
      el.innerHTML = services.slice(0, 4).map((s) => '<div><span><i></i>' + esc(s.label) + '</span><b>' + esc(s.count) + '</b></div>').join('');
    });
    document.querySelectorAll('[data-duty="ledsAll"]').forEach((el) => {
      el.innerHTML = services.map((s) => '<div><span><i></i>' + esc(s.label) + '</span><b>' + esc(s.count) + '</b></div>').join('');
    });

    const heists = d.heists || [];
    document.querySelectorAll('[data-heist="list"]').forEach((el) => {
      el.innerHTML = heists.map((h) => '<div><span>' + esc(h.label) + '</span><span class="st ' + esc(h.state || 'ok') + '">' + esc(h.status) + '</span></div>').join('');
    });
    document.querySelectorAll('[data-heist="leds"]').forEach((el) => {
      el.innerHTML = heists.map((h) => '<div><span>' + esc(String(h.label || '').split(' ')[0]) + '</span><span class="st ' + esc(h.state || 'ok') + '">' + esc(h.status) + '</span></div>').join('');
    });

    renderPlayers();
  }

  function setCompactTab(tabId) {
    state.compactTab = tabId;
    document.querySelectorAll('#compact .tab').forEach((btn) => {
      btn.classList.toggle('on', btn.getAttribute('data-tab') === tabId);
    });
    document.querySelectorAll('#compact .tab-pane').forEach((pane) => {
      pane.classList.toggle('on', pane.getAttribute('data-pane') === tabId);
    });
  }

  function copyDiscord() {
    const invite = state.config.discordInvite || 'discord.gg/t4nxtuydHY';
    const text = invite.startsWith('http') ? invite : 'https://' + invite;
    const done = () => showToast(loc('copied', 'Discord invite copied!'));

    const inFiveM = typeof GetParentResourceName === 'function';
    if (!inFiveM && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    if (cb) cb();
  }

  function closeNui() {
    state.open = false;
    app.classList.remove('open');
    app.setAttribute('aria-hidden', 'true');
    if (typeof GetParentResourceName === 'function') {
      fetch('https://' + GetParentResourceName() + '/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      }).catch(() => {});
    }
  }

  // Delegated click handlers
  document.addEventListener('click', (e) => {
    const themeBtn = e.target.closest('[data-set-theme]');
    if (themeBtn) {
      applyTheme(themeBtn.getAttribute('data-set-theme'));
      return;
    }
    const accentBtn = e.target.closest('[data-set-accent]');
    if (accentBtn) {
      applyAccent(accentBtn.getAttribute('data-set-accent'));
      return;
    }
    const tabBtn = e.target.closest('#compact .tab');
    if (tabBtn) {
      setCompactTab(tabBtn.getAttribute('data-tab'));
      return;
    }
    if (e.target.closest('[data-copy-discord]')) {
      copyDiscord();
    }
  });

  // Synced live search across all search boxes
  document.querySelectorAll('[data-search]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      state.search = e.target.value;
      document.querySelectorAll('[data-search]').forEach((other) => {
        if (other !== e.target) other.value = state.search;
      });
      renderPlayers();
    });
  });

  // ESC (or HOME outside search input) closes scoreboard
  document.addEventListener('keydown', (e) => {
    if (!state.open) return;
    if (e.key === 'Escape') {
      closeNui();
    } else if (e.key === 'Home' && (!document.activeElement || document.activeElement.tagName !== 'INPUT')) {
      e.preventDefault();
      closeNui();
    }
  });

  // FiveM NUI message listener
  window.addEventListener('message', (event) => {
    const msg = event.data;
    if (!msg || !msg.action) return;

    if (msg.action === 'open') {
      if (msg.config) {
        state.config = Object.assign({}, state.config, msg.config);
      }
      applyLocalesAndConfig();
      const savedTheme = state.config.allowThemeSwitch ? safeStorageGet('zelus_scoreboard_theme') : null;
      const savedAccent = state.config.allowThemeSwitch ? safeStorageGet('zelus_scoreboard_accent') : null;
      applyAccent(savedAccent || state.config.defaultAccent || '#10b981');
      applyTheme(savedTheme || state.config.defaultTheme || 'christmas');
      state.open = true;
      app.classList.add('open');
      app.setAttribute('aria-hidden', 'false');
    } else if (msg.action === 'update' && msg.data) {
      state.data = Object.assign({}, state.data, msg.data);
      renderData();
    } else if (msg.action === 'close') {
      state.open = false;
      app.classList.remove('open');
      app.setAttribute('aria-hidden', 'true');
    }
  });

  // Safe browser dev-preview mode (ONLY outside FiveM CEF)
  if (typeof GetParentResourceName === 'undefined') {
    document.body.classList.add('dev-preview');
    const params = new URLSearchParams(window.location.search);
    const demoTheme = params.get('theme') || 'christmas';
    const demoTab = params.get('tab');

    state.data = {
      online: 128,
      maxSlots: 200,
      uptime: '04h 22m',
      selfId: 42,
      selfPing: 24,
      services: [
        { id: 'police', label: 'Police', count: 9 },
        { id: 'ems', label: 'EMS', count: 4 },
        { id: 'mechanic', label: 'Mechanic', count: 5 },
        { id: 'taxi', label: 'Taxi', count: 2 },
        { id: 'realestate', label: 'Real Estate', count: 1 },
      ],
      heists: [
        { id: 'store', label: 'Convenience Store', status: 'Available', state: 'ok' },
        { id: 'fleeca', label: 'Fleeca Bank', status: 'Available', state: 'ok' },
        { id: 'jewelry', label: 'Vangelico Jewelry', status: 'Need 10 PD', state: 'need' },
        { id: 'pacific', label: 'Pacific Standard', status: 'Cooldown', state: 'cd' },
      ],
      players: [
        { id: 1, name: 'Marcus Vance', job: 'LSPD', badge: 'LSPD', ping: 18 },
        { id: 7, name: 'Sofia Reyes', job: 'EMS', badge: 'EMS', ping: 22 },
        { id: 12, name: 'Tyrone Banks', job: 'MECHANIC', badge: 'MECHANIC', ping: 31 },
        { id: 23, name: 'Lena Kowalski', job: 'LSPD', badge: 'LSPD', ping: 27 },
        { id: 31, name: 'Dmitri Volkov', job: 'CIVILIAN', badge: 'CIVILIAN', ping: 64 },
        { id: 42, name: 'Jake Carter', job: 'CIVILIAN', badge: 'CIVILIAN', ping: 24 },
        { id: 56, name: 'Aaliyah Brooks', job: 'TAXI', badge: 'TAXI', ping: 41 },
        { id: 67, name: 'Victor Romano', job: 'REALTOR', badge: 'REALTOR', ping: 19 },
        { id: 78, name: 'Nina Petrova', job: 'EMS', badge: 'EMS', ping: 88 },
        { id: 91, name: 'Carlos Mendez', job: 'LSPD', badge: 'LSPD', ping: 33 },
      ],
    };

    applyLocalesAndConfig();
    applyAccent(state.config.defaultAccent);
    applyTheme(demoTheme);
    if (demoTab) setCompactTab(demoTab);
    renderData();
    state.open = true;
    app.classList.add('open');
    app.setAttribute('aria-hidden', 'false');
  }
})();
