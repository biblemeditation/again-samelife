// Short synthesized sound cues. No audio files; never required to understand the game.

const CUES = {
  tap: [{ f: 660, d: 0.05, type: 'triangle', g: 0.08 }],
  step: [{ f: 220, d: 0.06, type: 'square', g: 0.04 }],
  success: [{ f: 523, d: 0.09, type: 'sine', g: 0.12 }, { f: 784, d: 0.16, type: 'sine', g: 0.12, at: 0.09 }],
  fail: [{ f: 330, d: 0.12, type: 'sawtooth', g: 0.06 }, { f: 247, d: 0.2, type: 'sawtooth', g: 0.06, at: 0.12 }],
  chime: [{ f: 880, d: 0.25, type: 'sine', g: 0.1 }, { f: 1175, d: 0.35, type: 'sine', g: 0.08, at: 0.05 }],
  buzz: [{ f: 110, d: 0.35, type: 'square', g: 0.05 }],
};

export function createSfx({ getSettings, AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext } = {}) {
  let ctx = null;
  return {
    play(name) {
      const cue = CUES[name];
      if (!cue || !AudioCtx || !getSettings().sound) return;
      try {
        ctx ??= new AudioCtx();
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        for (const tone of cue) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + (tone.at ?? 0);
          osc.type = tone.type;
          osc.frequency.value = tone.f;
          gain.gain.setValueAtTime(tone.g, start);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.d);
          osc.connect(gain).connect(ctx.destination);
          osc.start(start);
          osc.stop(start + tone.d + 0.02);
        }
      } catch { /* audio is optional */ }
    },
  };
}
