// Suara Kebun Nusantara: semuanya disintesis WebAudio, tanpa file.
// Plant: blip lembut; siram: desis air; panen: arpeggio ceria; hari baru:
// lonceng; musim berganti: fanfare pendek; menang/kalah: jingle.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext ?? window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, gain, filterFreq) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const g = ac.createGain();
    g.gain.value = gain;
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    plant() {
      tone(520, 0.12, 'sine', 0.12);
      tone(780, 0.14, 'sine', 0.08, 0.05);
    },
    water() {
      noise(0.35, 0.16, 1400);
    },
    harvest() {
      tone(660, 0.12, 'triangle', 0.14);
      tone(880, 0.12, 'triangle', 0.14, 0.07);
      tone(1320, 0.2, 'triangle', 0.12, 0.14);
    },
    buy() {
      tone(980, 0.08, 'square', 0.05);
    },
    refill() {
      noise(0.25, 0.1, 900);
      tone(440, 0.15, 'sine', 0.08, 0.1);
    },
    day() {
      tone(523, 0.18, 'sine', 0.1);
      tone(784, 0.22, 'sine', 0.09, 0.1);
    },
    rain() {
      noise(0.6, 0.08, 2200);
    },
    season() {
      tone(392, 0.15, 'triangle', 0.12);
      tone(523, 0.15, 'triangle', 0.12, 0.1);
      tone(659, 0.25, 'triangle', 0.12, 0.2);
    },
    error() {
      tone(180, 0.15, 'sawtooth', 0.06);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.14, i * 0.12));
    },
    lose() {
      [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, i * 0.15));
    },
  };
}
