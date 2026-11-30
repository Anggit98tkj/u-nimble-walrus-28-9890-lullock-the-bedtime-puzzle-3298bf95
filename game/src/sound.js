// Sound, made from nothing but the browser: a low two-note hum and a soft bell
// for each star that rests. No files, no network, nothing to load. The hum is
// built the first time the player touches the game (browsers ask for a gesture
// first), and its volume follows the dusk: as the room darkens, the hum softens
// with it, a little at a time, never a sudden drop. M quiets it altogether.
export function createSound() {
  let context = null;
  let master = null;
  let muted = false;
  let level = 1;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return;
    }
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      const lowpass = context.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 420;
      lowpass.connect(master);
      // Two low notes a fifth apart, barely there, with a slow swell and fall.
      for (const [frequency, gain] of [[110, 0.05], [164.81, 0.035]]) {
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        const voice = context.createGain();
        voice.gain.value = gain;
        const swell = context.createOscillator();
        swell.type = 'sine';
        swell.frequency.value = 0.05;
        const swellGain = context.createGain();
        swellGain.gain.value = gain * 0.4;
        swell.connect(swellGain);
        swellGain.connect(voice.gain);
        oscillator.connect(voice);
        voice.connect(lowpass);
        oscillator.start();
        swell.start();
      }
      master.gain.linearRampToValueAtTime(0.5, context.currentTime + 4);
    } catch {
      context = null;
    }
  }

  /** Follow the dusk: `level` 1 is evening, near 0 is night. Eased, never jumped. */
  function setLevel(next) {
    level = next;
    if (!context || !master) return;
    const target = muted ? 0 : 0.5 * next;
    master.gain.setTargetAtTime(target, context.currentTime, 1.5);
  }

  /** One soft bell when a star rests: a low note, then its fifth, fading slowly. */
  function chime(index) {
    if (!context || muted) return;
    const base = [523.25, 587.33, 659.25, 698.46, 783.99, 880][index % 6];
    const now = context.currentTime;
    for (const [frequency, when, volume] of [[base, 0, 0.12], [base * 1.5, 0.35, 0.07]]) {
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const voice = context.createGain();
      voice.gain.setValueAtTime(0, now + when);
      voice.gain.linearRampToValueAtTime(volume * level, now + when + 0.05);
      voice.gain.exponentialRampToValueAtTime(0.0001, now + when + 3.2);
      oscillator.connect(voice);
      voice.connect(master);
      oscillator.start(now + when);
      oscillator.stop(now + when + 3.4);
    }
  }

  function toggleMute() {
    muted = !muted;
    setLevel(level);
    return muted;
  }

  return { ensure, setLevel, chime, toggleMute, isMuted: () => muted };
}
