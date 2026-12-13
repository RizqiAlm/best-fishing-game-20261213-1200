// audio-synth.js — pure WebAudio synth; safe before user gesture.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let ambientStarted = false;
  let lastClick = 0;

  function ensure() {
    if (ctx) return true;
    const AC = typeof window !== 'undefined'
      ? window.AudioContext || window.webkitAudioContext
      : undefined;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.35;
    master.connect(ctx.destination);
    return true;
  }

  const ready = () => ctx && ctx.state === 'running' && !muted;

  function tone(freqA, freqB, dur, type, vol, delay = 0) {
    if (!ready()) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqB), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, freqA, freqB, vol, delay = 0, type = 'lowpass') {
    if (!ready()) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freqA, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqB), t0 + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(master);
    src.start(t0);
  }

  function startAmbient() {
    if (ambientStarted || !ctx) return;
    ambientStarted = true;
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = last * 0.96 + (Math.random() * 2 - 1) * 0.04;
      data[i] = last * 3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filter).connect(gain).connect(master);
    src.start();
    lfo.start();
  }

  return {
    resume() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
      startAmbient();
    },
    splashCast() {
      noise(0.35, 1100, 280, 0.22);
      tone(520, 180, 0.18, 'sine', 0.1);
    },
    bitePlip(big) {
      tone(big ? 640 : 920, big ? 300 : 560, big ? 0.22 : 0.12, 'sine', 0.16);
      if (big) tone(480, 220, 0.26, 'sine', 0.14, 0.09);
    },
    reelClick() {
      if (!ready()) return;
      const now = ctx.currentTime;
      if (now - lastClick < 0.045) return;
      lastClick = now;
      noise(0.03, 3200, 2400, 0.07, 0, 'bandpass');
    },
    catchChime(big) {
      const notes = big ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
      notes.forEach((f, i) => tone(f, f, 0.34, 'triangle', 0.14, i * 0.09));
    },
    snapTwang() {
      tone(340, 55, 0.4, 'sawtooth', 0.12);
      noise(0.18, 2600, 500, 0.12, 0, 'highpass');
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.35;
      return muted;
    },
    get muted() { return muted; },
  };
}
