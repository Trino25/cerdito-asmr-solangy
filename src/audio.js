// ============================================================================
// MOTOR ASMR MULTI-MATERIAL EN WEB AUDIO API + VIBRACIÓN HÁPTICA SUTIL
// ============================================================================
export class ASMRAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.reverbSend = null;
    this.ambientGain = null;
    this.muted = false;
    this.unlocked = false;

    // Buffers precalculados de ruido blanco y ruido rosa (eficiente a 60 FPS en móvil)
    this.whiteBuffer = null;
    this.pinkBuffer = null;

    // Escala pentatónica cálida en Do/Fa mayor para combos ascendentes
    this.pentatonic = [
      523.25, // C5
      587.33, // D5
      659.25, // E5
      783.99, // G5
      880.00, // A5
      1046.50, // C6
      1174.66, // D6
      1318.51, // E6
      1567.98, // G6
      1760.00  // A6
    ];
  }

  /**
   * Desbloquea el AudioContext en cualquier móvil (iOS Safari, Android, WebView de WhatsApp).
   */
  unlock() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      // Compresor suave para sonido pulido y agradable con audífonos
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 20;
      comp.ratio.value = 3;
      comp.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.92;
      this.masterGain.connect(comp);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.95;
      this.sfxGain.connect(this.masterGain);

      // Reverb estéreo ligera procedural (ConvolverNode)
      const convolver = this.ctx.createConvolver();
      convolver.buffer = this._buildSoftReverbIR(1.6, 3.0);

      const revLp = this.ctx.createBiquadFilter();
      revLp.type = 'lowpass';
      revLp.frequency.value = 3100;

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.28;
      this.reverbSend.connect(convolver);
      convolver.connect(revLp);
      revLp.connect(this.masterGain);

      // Buffers reutilizables de ruido blanco y ruido rosa
      this.whiteBuffer = this._createWhiteNoiseBuffer(0.6);
      this.pinkBuffer = this._createPinkNoiseBuffer(3.0);

      this._startAmbientBreeze();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Truco estándar iOS/WhatsApp WebView: disparar un buffer silencioso de 1 muestra
    if (!this.unlocked) {
      try {
        const silent = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silent;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch (_) {}
      this.unlocked = true;
    }
  }

  _buildSoftReverbIR(duration, decay) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        lp = lp * 0.72 + (Math.random() * 2 - 1) * 0.28;
        data[i] = lp * env;
      }
    }
    return buf;
  }

  _createWhiteNoiseBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  _createPinkNoiseBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const out = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.055;
        b6 = w * 0.115926;
      }
    }
    return buf;
  }

  _startAmbientBreeze() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    src.loop = true;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;

    const lfo = this.ctx.createOscillator();
    const lfoG = this.ctx.createGain();
    lfo.frequency.value = 0.12;
    lfoG.gain.value = 120;
    lfo.connect(lfoG);
    lfoG.connect(lp.frequency);

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.16;

    src.connect(lp);
    lp.connect(this.ambientGain);
    this.ambientGain.connect(this.masterGain);

    src.start();
    lfo.start();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0.0001 : 0.92, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  /**
   * Vibración háptica segura para Android/celulares compatibles.
   */
  vibrate(pattern) {
    if (this.muted) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 1. CRUJIDO DE GALLETA (Cookie Crunch)
  // Ráfagas escalonadas de ruido blanco filtrado + micro-clics crujientes
  // --------------------------------------------------------------------------
  playCookieCrunch(combo = 1) {
    this.vibrate([25, 30, 45]);
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // 4 micro-fracturas escalonadas imitando una galleta crocante rompiéndose
    const crackOffsets = [0, 0.018, 0.044, 0.082];
    crackOffsets.forEach((off, idx) => {
      const t = now + off;
      const dur = 0.032 + (idx === 0 ? 0.025 : Math.random() * 0.02);

      const src = this.ctx.createBufferSource();
      src.buffer = this.whiteBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800 + idx * 750 + Math.random() * 600;
      bp.Q.value = 1.8 + Math.random() * 1.4;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 900;

      const g = this.ctx.createGain();
      const peak = idx === 0 ? 0.48 : (0.34 - idx * 0.05);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(bp);
      bp.connect(hp);
      hp.connect(g);
      g.connect(this.sfxGain);
      src.start(t, Math.random() * 0.25, dur + 0.01);

      // Micro-clic agudo de fractura seca
      const click = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      click.type = 'triangle';
      click.frequency.setValueAtTime(1100 + Math.random() * 1200, t);
      click.frequency.exponentialRampToValueAtTime(320, t + 0.014);
      cg.gain.setValueAtTime(0.18, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
      click.connect(cg);
      cg.connect(this.sfxGain);
      click.start(t);
      click.stop(t + 0.018);
    });

    // Pequeña nota cálida de acompañamiento según combo
    this._playKalimbaTone(combo, now + 0.02, 0.14, 0.55);
  }

  // --------------------------------------------------------------------------
  // 2. ALMOHADA ESPONJOSA (Soft Pillow Poof)
  // Ruido rosa en paso bajo suave + caída grave acolchada tipo tela/algodón
  // --------------------------------------------------------------------------
  playPillowPoof(combo = 1) {
    this.vibrate(15);
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    // Soplo suave de algodón/tela (ruido rosa filtrado)
    const puff = this.ctx.createBufferSource();
    puff.buffer = this.pinkBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(720 * jitter, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.17);

    const pg = this.ctx.createGain();
    pg.gain.setValueAtTime(0.001, now);
    pg.gain.linearRampToValueAtTime(0.75, now + 0.022);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    puff.connect(lp);
    lp.connect(pg);
    pg.connect(this.sfxGain);
    pg.connect(this.reverbSend);
    puff.start(now, Math.random() * 1.2, 0.24);

    // Caída de tono grave acolchado
    const thump = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(148 * jitter, now);
    thump.frequency.exponentialRampToValueAtTime(58 * jitter, now + 0.13);

    tg.gain.setValueAtTime(0.001, now);
    tg.gain.linearRampToValueAtTime(0.36, now + 0.012);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    thump.connect(tg);
    tg.connect(this.sfxGain);
    thump.start(now);
    thump.stop(now + 0.16);

    // Nota suave de kalimba
    this._playKalimbaTone(combo, now + 0.015, 0.16, 0.7);
  }

  // --------------------------------------------------------------------------
  // 3. GELATINA ELÁSTICA (Jelly Boing)
  // Oscilador con modulación rápida de frecuencia (vibrato de goma) + kalimba
  // --------------------------------------------------------------------------
  playJellyBoing(combo = 1) {
    this.vibrate(15);
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const jitter = 0.95 + Math.random() * 0.1;

    // Portadora elástica
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1200;

    osc.frequency.setValueAtTime(185 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(420 * jitter, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(270 * jitter, now + 0.28);

    // Vibrato rápido tipo goma/gelatina (FM)
    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    vib.type = 'sine';
    vib.frequency.value = 24;
    vibGain.gain.setValueAtTime(46, now);
    vibGain.gain.exponentialRampToValueAtTime(4, now + 0.28);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.31);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.sfxGain);
    gain.connect(this.reverbSend);

    osc.start(now);
    vib.start(now);
    osc.stop(now + 0.32);
    vib.stop(now + 0.32);

    // Nota cálida de kalimba
    this._playKalimbaTone(combo, now + 0.01, 0.23, 0.95);
  }

  // --------------------------------------------------------------------------
  // 4. TECLA MECÁNICA / CRISTAL / NUBE (Creamy Thock & Chime)
  // Golpe cremoso + arpegio cristalino ascendente con el combo
  // --------------------------------------------------------------------------
  playCreamyThockChime(combo = 1) {
    this.vibrate(15);
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    // Golpe grave cremoso (Thock)
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(74 * jitter, now + 0.06);

    filter.type = 'lowpass';
    filter.Q.value = 4.5;
    filter.frequency.setValueAtTime(1350 * jitter, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.065);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);

    // Mini arpegio cristalino de 2 notas en escala pentatónica que sube con el combo
    this._playKalimbaTone(combo, now + 0.01, 0.21, 0.85);
    this._playKalimbaTone(combo + 2, now + 0.075, 0.14, 0.78);
  }

  // --------------------------------------------------------------------------
  // 5. IMPULSO / TRAMPOLÍN DE CRISTAL NEÓN (Checkpoint Romántico & Cima)
  // Barrido ascendente brillante + acorde mágico celestial
  // --------------------------------------------------------------------------
  playTrampolineBoost(isSummit = false) {
    this.vibrate([25, 30, 45]);
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Barrido ascendente mágico luminoso
    const sweep = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sweep.type = 'sine';
    sweep.frequency.setValueAtTime(300, now);
    sweep.frequency.exponentialRampToValueAtTime(isSummit ? 1480 : 1120, now + 0.42);

    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.18, now + 0.04);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    sweep.connect(sg);
    sg.connect(this.sfxGain);
    sg.connect(this.reverbSend);
    sweep.start(now);
    sweep.stop(now + 0.5);

    // Arpegio mágico cristalino
    const notes = isSummit
      ? [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98, 2093.0]
      : [523.25, 659.25, 783.99, 1046.5, 1318.51];

    notes.forEach((freq, idx) => {
      const t = now + idx * (isSummit ? 0.095 : 0.07);
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, t);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + (isSummit ? 1.6 : 1.15));

      o.connect(g);
      g.connect(this.sfxGain);
      g.connect(this.reverbSend);
      o.start(t);
      o.stop(t + (isSummit ? 1.65 : 1.2));
    });
  }

  playSoftRespawn() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(420, now);
    o.frequency.exponentialRampToValueAtTime(280, now + 0.22);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    o.connect(g);
    g.connect(this.reverbSend);
    o.start(now);
    o.stop(now + 0.27);
  }

  _playKalimbaTone(comboIdx, startTime, volume = 0.2, duration = 0.85) {
    const idx = Math.max(0, comboIdx) % this.pentatonic.length;
    const freq = this.pentatonic[idx];

    const fund = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    const hGain = this.ctx.createGain();
    const env = this.ctx.createGain();

    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, startTime);

    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, startTime);

    hGain.gain.setValueAtTime(0.001, startTime);
    hGain.gain.linearRampToValueAtTime(0.09, startTime + 0.004);
    hGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.14);

    env.gain.setValueAtTime(0.001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    env.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    fund.connect(env);
    harm.connect(hGain);
    hGain.connect(env);
    env.connect(this.sfxGain);
    env.connect(this.reverbSend);

    fund.start(startTime);
    harm.start(startTime);
    fund.stop(startTime + duration + 0.05);
    harm.stop(startTime + 0.18);
  }
}
