// Sound, synthesised live with WebAudio — no audio files. Every effect is a
// short envelope over one or two oscillators, so the game stays silent until
// the player has interacted (browsers block audio before a gesture).

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slideTo = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    /** Call from the first pointer/key gesture so later sounds are allowed. */
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    click() {
      tone(660, 0.06, 'triangle', 0.05);
    },
    step() {
      tone(190, 0.05, 'sine', 0.03);
    },
    pickup() {
      tone(520, 0.09, 'triangle', 0.07);
      tone(780, 0.12, 'triangle', 0.06, 0.07);
    },
    success() {
      tone(523.25, 0.14, 'triangle', 0.08);
      tone(659.25, 0.14, 'triangle', 0.08, 0.1);
      tone(783.99, 0.22, 'triangle', 0.08, 0.2);
    },
    fail() {
      tone(160, 0.18, 'sawtooth', 0.05, 0, 110);
    },
    talk() {
      tone(440, 0.07, 'square', 0.025);
      tone(392, 0.07, 'square', 0.025, 0.08);
    },
    caw() {
      tone(320, 0.1, 'sawtooth', 0.06, 0, 180);
      tone(300, 0.09, 'sawtooth', 0.05, 0.12, 170);
    },
    flame() {
      tone(90, 0.4, 'sawtooth', 0.04, 0, 240);
      tone(1200, 0.25, 'sine', 0.03, 0.05, 300);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.35, 'triangle', 0.08, i * 0.13));
      tone(1318.5, 0.6, 'sine', 0.05, 0.55);
    },
  };
}
