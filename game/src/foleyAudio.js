// User-gesture-safe procedural WebAudio foley synthesizer (zero external audio files).

export function createFoleyAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) {
        try {
          ctx = new AudioCtor();
        } catch {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, endFreq, duration, type = 'triangle', gainPeak = 0.08, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function play(kind) {
    if (muted) return;
    switch (kind) {
      case 'step':
        tone(175, 95, 0.055, 'triangle', 0.045);
        break;
      case 'clink':
        tone(980, 740, 0.14, 'sine', 0.065);
        tone(1460, 1220, 0.11, 'triangle', 0.04, 0.03);
        break;
      case 'water':
        tone(540, 820, 0.13, 'sine', 0.05);
        tone(760, 1080, 0.14, 'sine', 0.04, 0.06);
        break;
      case 'paper':
        tone(340, 520, 0.08, 'sawtooth', 0.025);
        tone(480, 310, 0.09, 'triangle', 0.025, 0.05);
        break;
      case 'dial':
        tone(420, 260, 0.08, 'square', 0.04);
        tone(620, 520, 0.09, 'triangle', 0.045, 0.05);
        break;
      case 'chime':
        tone(523.25, 523.25, 0.22, 'triangle', 0.065, 0);
        tone(659.25, 659.25, 0.24, 'triangle', 0.06, 0.08);
        tone(783.99, 783.99, 0.34, 'sine', 0.07, 0.16);
        break;
      case 'voiceMateo':
        tone(185, 162, 0.11, 'triangle', 0.055, 0);
        tone(210, 195, 0.1, 'triangle', 0.045, 0.09);
        break;
      case 'voicePilar':
        tone(392, 440, 0.11, 'sine', 0.05, 0);
        tone(494, 466, 0.12, 'sine', 0.045, 0.09);
        break;
      default:
        tone(440, 440, 0.07, 'sine', 0.035);
    }
  }

  return {
    unlock: ensureContext,
    play,
    isMuted: () => muted,
    setMuted(next) {
      muted = Boolean(next);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
  };
}
