// Browser text-to-speech, Korean voices only. Silent when unavailable, switched off,
// or when the player uses their own screen reader (to avoid double speech).

export function createSpeech({
  getSettings,
  synth = globalThis.speechSynthesis,
  Utterance = globalThis.SpeechSynthesisUtterance,
} = {}) {
  let voice = null;

  function pickVoice() {
    if (!synth || typeof synth.getVoices !== 'function') return null;
    const voices = synth.getVoices() ?? [];
    return voices.find((v) => /^ko/i.test(v.lang ?? '')) ?? null;
  }

  voice = pickVoice();
  synth?.addEventListener?.('voiceschanged', () => { voice = pickVoice(); });

  return {
    get available() { return Boolean(synth && Utterance && voice); },
    speak(text, { rate = 1 } = {}) {
      const settings = getSettings();
      if (!synth || !Utterance || !voice || !settings.speech || settings.screenReaderMode) return Promise.resolve();
      return new Promise((resolve) => {
        const u = new Utterance(text);
        u.lang = 'ko-KR';
        u.voice = voice;
        u.rate = rate;
        u.onend = () => resolve();
        u.onerror = () => resolve();
        try {
          synth.cancel();
          synth.speak(u);
        } catch {
          resolve();
        }
      });
    },
    cancel() {
      try { synth?.cancel?.(); } catch { /* ignore */ }
    },
  };
}
