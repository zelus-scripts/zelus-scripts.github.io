/* ============================================================================
   ZELUS BILLING — 4-PROFILE PROCEDURAL WEB AUDIO SFX ENGINE
   100% original Web Audio API synthesis (zero external audio files).
   Distinct sonic identity per theme:
     - obsidian : Crisp high-Q dark fintech glass ticks & harmonic chimes
     - paper    : Filtered noise paper tap, mechanical rubber-stamp thud & cash register ding
     - tactical : Bandpass MDT radio key-chirp, dispatch 2-beep & triple tactical data-ack
     - bento    : Warm marimba/pop sine drops & airy major-9th floating glass arpeggio
   ============================================================================ */

(function () {
  const STORAGE_KEY = 'zelus_billing_sfx_enabled';

  let ctx = null;
  let enabled = true;
  let masterVolume = 0.35;
  let noiseBuffer = null;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === '0') enabled = false;
    else if (saved === '1') enabled = true;
  } catch (_) {}

  function ensureContext() {
    if (!enabled) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function getNoiseBuffer(ac) {
    if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) return noiseBuffer;
    const length = Math.floor(ac.sampleRate * 0.25);
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  function playTone(ac, opts) {
    const now = ac.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.08;
    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq || 440, now);
    if (opts.freqEnd && opts.freqEnd !== opts.freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now + dur);
    }

    const peak = Math.max(0.0001, (opts.gain || 0.3) * masterVolume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + Math.min(0.012, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    if (opts.filterFreq) {
      const filter = ac.createBiquadFilter();
      filter.type = opts.filterType || 'bandpass';
      filter.frequency.setValueAtTime(opts.filterFreq, now);
      filter.Q.setValueAtTime(opts.filterQ || 4, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playNoise(ac, opts) {
    const now = ac.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.05;
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);

    const filter = ac.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.frequency.setValueAtTime(opts.filterFreq || 1800, now);
    filter.Q.setValueAtTime(opts.filterQ || 1.8, now);

    const gain = ac.createGain();
    const peak = Math.max(0.0001, (opts.gain || 0.22) * masterVolume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  // =========================================================================
  // 4 DISTINCT PER-THEME PROFILES
  // =========================================================================
  const PROFILES = {
    // 1. OBSIDIAN — Dark Fintech Glass (high-Q crystalline ticks + smooth sub/harmonic)
    obsidian: {
      click(ac) {
        playTone(ac, { type: 'triangle', freq: 1480, freqEnd: 920, duration: 0.038, gain: 0.22, filterType: 'highpass', filterFreq: 800, filterQ: 2 });
      },
      themeSwitch(ac) {
        playTone(ac, { type: 'sine', freq: 520, freqEnd: 780, duration: 0.09, gain: 0.24 });
        playTone(ac, { type: 'triangle', freq: 1040, freqEnd: 1320, duration: 0.11, delay: 0.04, gain: 0.18 });
      },
      paySuccess(ac) {
        playTone(ac, { type: 'sine', freq: 165, freqEnd: 110, duration: 0.22, gain: 0.30 });
        playTone(ac, { type: 'sine', freq: 587.33, duration: 0.18, delay: 0.02, gain: 0.24 });
        playTone(ac, { type: 'triangle', freq: 880, duration: 0.26, delay: 0.09, gain: 0.22 });
        playTone(ac, { type: 'sine', freq: 1174.66, duration: 0.34, delay: 0.16, gain: 0.18 });
      },
      issueInvoice(ac) {
        playTone(ac, { type: 'sine', freq: 420, freqEnd: 660, duration: 0.12, gain: 0.25 });
        playTone(ac, { type: 'triangle', freq: 840, freqEnd: 1120, duration: 0.16, delay: 0.07, gain: 0.20 });
      },
      error(ac) {
        playTone(ac, { type: 'sine', freq: 190, freqEnd: 135, duration: 0.10, gain: 0.30 });
        playTone(ac, { type: 'sine', freq: 155, freqEnd: 105, duration: 0.14, delay: 0.11, gain: 0.28 });
      },
    },

    // 2. PAPER — Editorial Receipt / Office (paper tap, rubber stamp thud, metallic register ding)
    paper: {
      click(ac) {
        playNoise(ac, { filterType: 'bandpass', filterFreq: 2600, filterQ: 2.2, duration: 0.032, gain: 0.26 });
        playTone(ac, { type: 'sine', freq: 320, freqEnd: 180, duration: 0.024, gain: 0.12 });
      },
      themeSwitch(ac) {
        playNoise(ac, { filterType: 'highpass', filterFreq: 1600, filterQ: 1.0, duration: 0.085, gain: 0.22 });
        playTone(ac, { type: 'triangle', freq: 720, duration: 0.07, delay: 0.04, gain: 0.16 });
      },
      paySuccess(ac) {
        // Classic bright cash-register metallic ding
        playTone(ac, { type: 'sine', freq: 2093, duration: 0.38, gain: 0.24 });
        playTone(ac, { type: 'sine', freq: 3136, duration: 0.28, delay: 0.015, gain: 0.14 });
        playNoise(ac, { filterType: 'bandpass', filterFreq: 4200, filterQ: 3.0, duration: 0.03, gain: 0.16 });
      },
      issueInvoice(ac) {
        // Mechanical rubber-stamp thud + subtle paper swoosh
        playTone(ac, { type: 'sine', freq: 145, freqEnd: 58, duration: 0.095, gain: 0.42 });
        playNoise(ac, { filterType: 'lowpass', filterFreq: 1200, filterQ: 1.0, duration: 0.06, gain: 0.28 });
        playNoise(ac, { filterType: 'bandpass', filterFreq: 2900, filterQ: 1.5, duration: 0.075, delay: 0.07, gain: 0.18 });
      },
      error(ac) {
        playTone(ac, { type: 'triangle', freq: 210, freqEnd: 120, duration: 0.075, gain: 0.28 });
        playNoise(ac, { filterType: 'lowpass', filterFreq: 900, duration: 0.05, delay: 0.02, gain: 0.20 });
      },
    },

    // 3. TACTICAL — MDT Dispatch Terminal (bandpass square radio key-chirp, 2-beep, triple data-ack)
    tactical: {
      click(ac) {
        playTone(ac, { type: 'square', freq: 1320, duration: 0.026, gain: 0.16, filterType: 'bandpass', filterFreq: 1450, filterQ: 5.0 });
      },
      themeSwitch(ac) {
        playTone(ac, { type: 'square', freq: 980, duration: 0.035, gain: 0.15, filterType: 'bandpass', filterFreq: 1200, filterQ: 4.0 });
        playTone(ac, { type: 'square', freq: 1480, duration: 0.045, delay: 0.045, gain: 0.15, filterType: 'bandpass', filterFreq: 1600, filterQ: 4.0 });
      },
      paySuccess(ac) {
        // Triple-step tactical data-ack
        playTone(ac, { type: 'square', freq: 880, duration: 0.045, gain: 0.16, filterType: 'bandpass', filterFreq: 1000, filterQ: 4.0 });
        playTone(ac, { type: 'square', freq: 1174, duration: 0.045, delay: 0.06, gain: 0.17, filterType: 'bandpass', filterFreq: 1300, filterQ: 4.0 });
        playTone(ac, { type: 'square', freq: 1568, duration: 0.095, delay: 0.12, gain: 0.19, filterType: 'bandpass', filterFreq: 1700, filterQ: 3.5 });
      },
      issueInvoice(ac) {
        // Crisp MDT 2-beep dispatch confirmation
        playTone(ac, { type: 'square', freq: 1240, duration: 0.05, gain: 0.18, filterType: 'bandpass', filterFreq: 1350, filterQ: 4.5 });
        playTone(ac, { type: 'square', freq: 1660, duration: 0.085, delay: 0.075, gain: 0.18, filterType: 'bandpass', filterFreq: 1750, filterQ: 4.5 });
      },
      error(ac) {
        // Low digital console buzz
        playTone(ac, { type: 'sawtooth', freq: 165, duration: 0.11, gain: 0.22, filterType: 'lowpass', filterFreq: 520, filterQ: 2.0 });
        playTone(ac, { type: 'sawtooth', freq: 130, duration: 0.14, delay: 0.12, gain: 0.22, filterType: 'lowpass', filterFreq: 480, filterQ: 2.0 });
      },
    },

    // 4. BENTO — Compact Floating Glass HUD (warm marimba pop taps & airy major-9th arpeggio)
    bento: {
      click(ac) {
        playTone(ac, { type: 'sine', freq: 620, freqEnd: 460, duration: 0.045, gain: 0.24 });
      },
      themeSwitch(ac) {
        playTone(ac, { type: 'sine', freq: 440, freqEnd: 587, duration: 0.08, gain: 0.22 });
        playTone(ac, { type: 'sine', freq: 659, duration: 0.11, delay: 0.045, gain: 0.18 });
      },
      paySuccess(ac) {
        // Airy Cmaj9 glass chord arpeggio (C5 - E5 - G5 - B5 - D6)
        const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
        notes.forEach((n, idx) => {
          playTone(ac, { type: 'sine', freq: n, duration: 0.24, delay: idx * 0.045, gain: 0.19 - idx * 0.015 });
        });
      },
      issueInvoice(ac) {
        // Light bubble-pop confirmation
        playTone(ac, { type: 'sine', freq: 380, freqEnd: 740, duration: 0.09, gain: 0.26 });
        playTone(ac, { type: 'sine', freq: 784, duration: 0.13, delay: 0.065, gain: 0.20 });
      },
      error(ac) {
        // Gentle descending two-note boop
        playTone(ac, { type: 'sine', freq: 330, freqEnd: 270, duration: 0.09, gain: 0.24 });
        playTone(ac, { type: 'sine', freq: 245, freqEnd: 195, duration: 0.13, delay: 0.095, gain: 0.22 });
      },
    },
  };

  window.ZelusSFX = {
    setEnabled(val) {
      enabled = Boolean(val);
      try {
        window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
      } catch (_) {}
    },
    isEnabled() {
      return enabled;
    },
    setVolume(vol) {
      const v = Number(vol);
      if (!Number.isNaN(v)) {
        masterVolume = Math.max(0, Math.min(1, v));
      }
    },
    play(theme, action) {
      if (!enabled) return;
      const ac = ensureContext();
      if (!ac) return;
      const profile = PROFILES[theme] || PROFILES.obsidian;
      const fn = profile[action] || profile.click;
      if (typeof fn === 'function') {
        try {
          fn(ac);
        } catch (_) {}
      }
    },
  };
})();
