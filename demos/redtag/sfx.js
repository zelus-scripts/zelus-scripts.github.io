/* ============================================================================
   ZELUS RED TAG - procedural Web Audio SFX (no audio files, nothing to download)
   Every theme has its own sound character, same events everywhere:
     industrial : heavy steel - clanks, relay clunks, hydraulic hiss, ratchets
     tactical   : radio / dispatch - squelch, key-chirps, data beeps
     minimal    : soft - rounded sine pops and gentle bell chimes
     blueprint  : drafting desk - pencil scratch, wood taps, glassy compass dings
   Events: open close click theme stamp accept tick repaired verify reject denied lift
   ============================================================================ */
(function () {
  let ctx = null;
  let master = null;
  let enabled = true;
  let volume = 0.4;
  let theme = 'industrial';
  let noiseBuf = null;

  function ac() {
    if (!enabled) return null;
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      if (!ctx) {
        ctx = new A();
        master = ctx.createGain();
        const comp = ctx.createDynamicsCompressor();
        master.connect(comp);
        comp.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      master.gain.value = volume;
      return ctx;
    } catch (_) { return null; }
  }

  function noise(a) {
    if (noiseBuf && noiseBuf.sampleRate === a.sampleRate) return noiseBuf;
    const len = Math.floor(a.sampleRate * 1.2);
    const b = a.createBuffer(1, len, a.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noiseBuf = b;
    return b;
  }

  // tone({f, f2, d, type, v, at, a(attack), lp})
  function tone(a, o) {
    const t0 = a.currentTime + (o.at || 0);
    const d = o.d || 0.12;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f || 440, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f2), t0 + d);
    if (o.vib) {
      const lfo = a.createOscillator(); const lg = a.createGain();
      lfo.frequency.value = o.vib; lg.gain.value = (o.f || 440) * 0.012;
      lfo.connect(lg); lg.connect(osc.frequency); lfo.start(t0); lfo.stop(t0 + d + 0.05);
    }
    let node = osc;
    if (o.lp) {
      const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp;
      node.connect(f); node = f;
    }
    const atk = o.a || 0.004;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.v || 0.2), t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    node.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + d + 0.05);
  }

  // hit({kind:'bandpass'|'highpass'|'lowpass', f, f2, q, d, v, at})
  function hit(a, o) {
    const t0 = a.currentTime + (o.at || 0);
    const d = o.d || 0.08;
    const src = a.createBufferSource();
    src.buffer = noise(a);
    src.loopStart = 0;
    const flt = a.createBiquadFilter();
    flt.type = o.kind || 'bandpass';
    flt.frequency.setValueAtTime(o.f || 1800, t0);
    if (o.f2) flt.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + d);
    flt.Q.value = o.q || 1;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.v || 0.25), t0 + (o.a || 0.003));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(t0, Math.random() * 0.5, d + 0.05);
  }

  const P = {};

  /* ------------------------------ INDUSTRIAL ------------------------------ */
  P.industrial = {
    click(a) { hit(a, { kind: 'highpass', f: 3200, d: 0.025, v: 0.16 }); tone(a, { f: 820, f2: 520, d: 0.04, type: 'square', v: 0.05, lp: 2200 }); },
    open(a) { hit(a, { kind: 'lowpass', f: 900, f2: 250, d: 0.28, v: 0.18 }); tone(a, { f: 150, f2: 90, d: 0.22, type: 'sine', v: 0.2 }); hit(a, { f: 2400, q: 6, d: 0.05, v: 0.1, at: 0.04 }); },
    close(a) { tone(a, { f: 120, f2: 70, d: 0.16, type: 'sine', v: 0.18 }); hit(a, { f: 1500, q: 5, d: 0.05, v: 0.12 }); },
    theme(a) { hit(a, { f: 2800, q: 8, d: 0.04, v: 0.14 }); hit(a, { f: 1900, q: 8, d: 0.05, v: 0.12, at: 0.07 }); },
    stamp(a) {
      tone(a, { f: 96, f2: 38, d: 0.34, type: 'sine', v: 0.55 });
      hit(a, { kind: 'lowpass', f: 700, f2: 180, d: 0.18, v: 0.45 });
      hit(a, { f: 1750, q: 9, d: 0.22, v: 0.28, at: 0.012 });
      tone(a, { f: 430, f2: 395, d: 0.5, type: 'triangle', v: 0.11, at: 0.012 });
      tone(a, { f: 1210, d: 0.35, type: 'sine', v: 0.05, at: 0.012 });
      hit(a, { kind: 'highpass', f: 4200, d: 0.05, v: 0.12, at: 0.2 }); // clasp
    },
    accept(a) {
      hit(a, { f: 2200, q: 7, d: 0.035, v: 0.2 }); hit(a, { f: 1500, q: 7, d: 0.04, v: 0.2, at: 0.09 });
      tone(a, { f: 196, f2: 330, d: 0.3, type: 'sawtooth', v: 0.1, lp: 900, at: 0.1 });
    },
    tick(a) { hit(a, { kind: 'highpass', f: 3600, d: 0.018, v: 0.1 }); tone(a, { f: 700, d: 0.025, type: 'square', v: 0.03, lp: 1800 }); },
    repaired(a) {
      for (let i = 0; i < 4; i++) hit(a, { f: 2600 - i * 150, q: 8, d: 0.03, v: 0.16, at: i * 0.055 });
      tone(a, { f: 392, d: 0.25, type: 'triangle', v: 0.14, at: 0.26 });
      tone(a, { f: 587, d: 0.4, type: 'triangle', v: 0.14, at: 0.34 });
    },
    verify(a) {
      tone(a, { f: 80, f2: 50, d: 0.2, type: 'sine', v: 0.4 });
      hit(a, { f: 1800, q: 6, d: 0.06, v: 0.25 });
      hit(a, { kind: 'highpass', f: 5200, f2: 1800, d: 0.42, v: 0.12, at: 0.1 });        // hydraulic hiss
      tone(a, { f: 523.25, d: 0.5, type: 'triangle', v: 0.16, at: 0.16 });
      tone(a, { f: 783.99, d: 0.65, type: 'triangle', v: 0.16, at: 0.28 });
      tone(a, { f: 1046.5, d: 0.8, type: 'sine', v: 0.08, at: 0.28 });
    },
    reject(a) {
      tone(a, { f: 110, f2: 82, d: 0.42, type: 'sawtooth', v: 0.16, lp: 500 });
      tone(a, { f: 70, f2: 40, d: 0.3, type: 'sine', v: 0.4 });
      hit(a, { f: 900, q: 4, d: 0.12, v: 0.22 });
    },
    denied(a) {
      tone(a, { f: 150, d: 0.16, type: 'square', v: 0.12, lp: 700 });
      tone(a, { f: 140, d: 0.2, type: 'square', v: 0.12, lp: 700, at: 0.2 });
      hit(a, { kind: 'lowpass', f: 400, d: 0.1, v: 0.3 });
    },
    lift(a) {
      hit(a, { kind: 'highpass', f: 4800, f2: 2600, d: 0.5, v: 0.1 });
      tone(a, { f: 150, f2: 340, d: 1.3, type: 'sawtooth', v: 0.05, lp: 700, a: 0.15 });
      hit(a, { f: 1300, q: 5, d: 0.05, v: 0.18, at: 1.3 });
    },
  };

  /* ------------------------------- TACTICAL ------------------------------- */
  P.tactical = {
    click(a) { tone(a, { f: 1900, d: 0.03, type: 'square', v: 0.045, lp: 3500 }); },
    open(a) { hit(a, { f: 2600, q: 1.2, d: 0.11, v: 0.09 }); tone(a, { f: 880, d: 0.06, type: 'square', v: 0.05, lp: 3000, at: 0.1 }); tone(a, { f: 1320, d: 0.07, type: 'square', v: 0.05, lp: 3000, at: 0.17 }); },
    close(a) { tone(a, { f: 1320, d: 0.05, type: 'square', v: 0.05, lp: 3000 }); tone(a, { f: 880, d: 0.07, type: 'square', v: 0.05, lp: 3000, at: 0.07 }); hit(a, { f: 2200, q: 1.2, d: 0.07, v: 0.06, at: 0.14 }); },
    theme(a) { tone(a, { f: 1500, d: 0.035, type: 'square', v: 0.045, lp: 3000 }); tone(a, { f: 2000, d: 0.035, type: 'square', v: 0.045, lp: 3500, at: 0.05 }); },
    stamp(a) {
      hit(a, { f: 2800, q: 0.9, d: 0.16, v: 0.16 });                                   // squelch
      tone(a, { f: 1200, d: 0.1, type: 'square', v: 0.09, lp: 3200, at: 0.12 });
      tone(a, { f: 900, d: 0.16, type: 'square', v: 0.09, lp: 3200, at: 0.23 });
      tone(a, { f: 70, f2: 45, d: 0.22, type: 'sine', v: 0.3 });
    },
    accept(a) { tone(a, { f: 900, f2: 1500, d: 0.11, type: 'square', v: 0.07, lp: 3200 }); hit(a, { f: 3000, q: 1, d: 0.06, v: 0.06, at: 0.12 }); },
    tick(a) { tone(a, { f: 2300, d: 0.015, type: 'square', v: 0.035, lp: 3500 }); },
    repaired(a) { [0, 0.11, 0.22].forEach((t) => tone(a, { f: 1400, d: 0.07, type: 'square', v: 0.07, lp: 3200, at: t })); tone(a, { f: 1900, d: 0.16, type: 'square', v: 0.06, lp: 3500, at: 0.36 }); },
    verify(a) {
      hit(a, { f: 2600, q: 1, d: 0.08, v: 0.08 });
      [880, 1175, 1568, 2093].forEach((f, i) => tone(a, { f, d: 0.12, type: 'square', v: 0.065, lp: 3600, at: 0.08 + i * 0.075 }));
      tone(a, { f: 2093, d: 0.45, type: 'sine', v: 0.08, at: 0.4 });
    },
    reject(a) { tone(a, { f: 640, d: 0.14, type: 'square', v: 0.08, lp: 2500 }); tone(a, { f: 420, d: 0.22, type: 'square', v: 0.08, lp: 2500, at: 0.17 }); tone(a, { f: 60, f2: 40, d: 0.25, type: 'sine', v: 0.25, at: 0.17 }); },
    denied(a) { [0, 0.13, 0.26].forEach((t) => tone(a, { f: 300, d: 0.09, type: 'square', v: 0.09, lp: 1500, at: t })); },
    lift(a) { tone(a, { f: 200, f2: 520, d: 1.1, type: 'sawtooth', v: 0.035, lp: 1400, a: 0.2 }); tone(a, { f: 1800, d: 0.07, type: 'square', v: 0.06, lp: 3200, at: 1.15 }); },
  };

  /* -------------------------------- MINIMAL ------------------------------- */
  P.minimal = {
    click(a) { tone(a, { f: 1250, f2: 1000, d: 0.04, type: 'sine', v: 0.06 }); },
    open(a) { tone(a, { f: 523.25, d: 0.22, type: 'sine', v: 0.09 }); tone(a, { f: 784, d: 0.3, type: 'sine', v: 0.07, at: 0.06 }); },
    close(a) { tone(a, { f: 659, d: 0.15, type: 'sine', v: 0.07 }); tone(a, { f: 440, d: 0.25, type: 'sine', v: 0.06, at: 0.06 }); },
    theme(a) { tone(a, { f: 880, d: 0.09, type: 'sine', v: 0.07 }); },
    stamp(a) { tone(a, { f: 180, f2: 70, d: 0.26, type: 'sine', v: 0.36 }); hit(a, { kind: 'lowpass', f: 1200, f2: 300, d: 0.14, v: 0.12 }); tone(a, { f: 880, d: 0.4, type: 'sine', v: 0.05, at: 0.03 }); },
    accept(a) { tone(a, { f: 660, d: 0.16, type: 'sine', v: 0.1 }); tone(a, { f: 880, d: 0.3, type: 'sine', v: 0.1, at: 0.1 }); },
    tick(a) { tone(a, { f: 1400, d: 0.02, type: 'sine', v: 0.035 }); },
    repaired(a) { tone(a, { f: 587.33, d: 0.25, type: 'sine', v: 0.1 }); tone(a, { f: 739.99, d: 0.45, type: 'sine', v: 0.1, at: 0.12 }); },
    verify(a) { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { tone(a, { f, d: 0.7, type: 'sine', v: 0.095, at: i * 0.1 }); tone(a, { f: f * 2, d: 0.4, type: 'sine', v: 0.025, at: i * 0.1 }); }); },
    reject(a) { tone(a, { f: 330, f2: 247, d: 0.4, type: 'sine', v: 0.11 }); tone(a, { f: 165, d: 0.4, type: 'sine', v: 0.08 }); },
    denied(a) { tone(a, { f: 233, d: 0.14, type: 'triangle', v: 0.09, lp: 900 }); tone(a, { f: 233, d: 0.18, type: 'triangle', v: 0.09, lp: 900, at: 0.18 }); },
    lift(a) { hit(a, { kind: 'bandpass', f: 400, f2: 1300, q: 0.8, d: 1.2, v: 0.07, a: 0.3 }); tone(a, { f: 880, d: 0.3, type: 'sine', v: 0.05, at: 1.15 }); },
  };

  /* ------------------------------- BLUEPRINT ------------------------------ */
  P.blueprint = {
    click(a) { tone(a, { f: 520, f2: 380, d: 0.045, type: 'triangle', v: 0.14 }); hit(a, { kind: 'highpass', f: 5000, d: 0.02, v: 0.05 }); },
    open(a) { hit(a, { kind: 'bandpass', f: 3000, f2: 6000, q: 0.8, d: 0.22, v: 0.09 }); tone(a, { f: 1318, d: 0.5, type: 'triangle', v: 0.06, at: 0.16, vib: 6 }); },
    close(a) { hit(a, { kind: 'bandpass', f: 5200, f2: 2400, q: 0.8, d: 0.18, v: 0.08 }); },
    theme(a) { tone(a, { f: 480, f2: 360, d: 0.05, type: 'triangle', v: 0.12 }); tone(a, { f: 640, f2: 480, d: 0.05, type: 'triangle', v: 0.1, at: 0.06 }); },
    stamp(a) {
      hit(a, { kind: 'lowpass', f: 600, f2: 200, d: 0.16, v: 0.36 });                  // paper slap
      tone(a, { f: 210, f2: 110, d: 0.14, type: 'triangle', v: 0.3 });                  // wooden desk
      for (let i = 0; i < 5; i++) hit(a, { kind: 'bandpass', f: 4200 + i * 300, q: 2, d: 0.05, v: 0.07, at: 0.12 + i * 0.045 }); // pencil scratches
      tone(a, { f: 1760, d: 0.5, type: 'sine', v: 0.04, at: 0.3, vib: 5 });
    },
    accept(a) { tone(a, { f: 440, f2: 330, d: 0.05, type: 'triangle', v: 0.14 }); tone(a, { f: 440, f2: 330, d: 0.05, type: 'triangle', v: 0.14, at: 0.08 }); hit(a, { kind: 'bandpass', f: 4000, q: 2, d: 0.12, v: 0.06, at: 0.16 }); },
    tick(a) { hit(a, { kind: 'bandpass', f: 4800, q: 3, d: 0.02, v: 0.06 }); },
    repaired(a) { for (let i = 0; i < 4; i++) hit(a, { kind: 'bandpass', f: 4200 + i * 400, q: 2, d: 0.06, v: 0.08, at: i * 0.06 }); tone(a, { f: 1046.5, d: 0.5, type: 'triangle', v: 0.09, at: 0.28, vib: 5 }); },
    verify(a) {
      tone(a, { f: 210, f2: 120, d: 0.12, type: 'triangle', v: 0.25 });
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) => { tone(a, { f, d: 0.9, type: 'triangle', v: 0.07, at: 0.1 + i * 0.09, vib: 5.5 }); tone(a, { f: f * 1.5, d: 0.5, type: 'sine', v: 0.02, at: 0.1 + i * 0.09 }); });
    },
    reject(a) { hit(a, { kind: 'bandpass', f: 3200, f2: 900, q: 1.5, d: 0.3, v: 0.12 }); tone(a, { f: 150, f2: 90, d: 0.25, type: 'triangle', v: 0.28 }); tone(a, { f: 247, f2: 185, d: 0.35, type: 'triangle', v: 0.08, at: 0.1 }); },
    denied(a) { tone(a, { f: 190, f2: 150, d: 0.1, type: 'triangle', v: 0.2 }); tone(a, { f: 190, f2: 150, d: 0.1, type: 'triangle', v: 0.2, at: 0.14 }); tone(a, { f: 190, f2: 150, d: 0.14, type: 'triangle', v: 0.2, at: 0.28 }); },
    lift(a) { hit(a, { kind: 'bandpass', f: 1200, f2: 3800, q: 1.2, d: 1.2, v: 0.06, a: 0.2 }); tone(a, { f: 1318, d: 0.5, type: 'triangle', v: 0.06, at: 1.15, vib: 5 }); },
  };

  window.ZelusSfx = {
    setTheme(t) { if (P[t]) theme = t; },
    setEnabled(v) { enabled = !!v; },
    isEnabled() { return enabled; },
    setVolume(v) { volume = Math.min(1, Math.max(0, Number(v) || 0)); if (master) master.gain.value = volume; },
    play(name) {
      const a = ac();
      if (!a) return;
      const fn = (P[theme] || P.industrial)[name];
      if (fn) { try { fn(a); } catch (_) {} }
    },
    themes: Object.keys(P),
  };
})();
