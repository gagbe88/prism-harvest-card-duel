// Sound and sparks: a tiny WebAudio band and a DOM particle layer.
//
// Every sound is synthesised on the spot, so nothing is fetched: a deal is a paper flick, a
// play is a soft thud, a hit is a short noise burst, a combo is a rising arpeggio and a win is
// a five note fanfare. Particles are small coloured petals and sparks thrown from a point.

const NOTE = { c4: 261.63, d4: 293.66, e4: 329.63, g4: 392.0, a4: 440.0, c5: 523.25, d5: 587.33, e5: 659.25, g5: 783.99, c6: 1046.5 };

export function createSoundBoard() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (context === null) {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (Ctor === undefined) return null;
      context = new Ctor();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, startAt, duration, type = 'sine', volume = 0.16) {
    const ctx = ensureContext();
    if (ctx === null || muted) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + startAt);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(ctx.currentTime + startAt);
    oscillator.stop(ctx.currentTime + startAt + duration + 0.02);
  }

  function noise(startAt, duration, volume = 0.2) {
    const ctx = ensureContext();
    if (ctx === null || muted) return;
    const frames = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames) ** 2;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    gain.gain.value = volume;
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(ctx.currentTime + startAt);
  }

  const sounds = {
    deal() {
      for (let i = 0; i < 5; i += 1) tone(NOTE.a4 + i * 18, i * 0.045, 0.07, 'triangle', 0.05);
    },
    play() {
      tone(196, 0, 0.12, 'sine', 0.18);
      noise(0, 0.05, 0.1);
    },
    hit() {
      noise(0, 0.12, 0.22);
      tone(110, 0, 0.16, 'square', 0.1);
    },
    combo() {
      [NOTE.c5, NOTE.e5, NOTE.g5, NOTE.c6].forEach((note, index) => tone(note, index * 0.075, 0.18, 'triangle', 0.13));
    },
    win() {
      [NOTE.c5, NOTE.e5, NOTE.g5, NOTE.c6, NOTE.g5, NOTE.c6].forEach((note, index) => tone(note, index * 0.12, 0.3, 'triangle', 0.16));
    },
    lose() {
      [NOTE.a4, NOTE.g4, NOTE.e4, NOTE.c4].forEach((note, index) => tone(note, index * 0.16, 0.34, 'sine', 0.15));
    },
    ui() {
      tone(NOTE.d5, 0, 0.06, 'triangle', 0.08);
    },
  };

  return {
    play(name) {
      const sound = sounds[name];
      if (sound !== undefined) sound();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    /** Browsers only allow audio after a gesture, so the first click wakes the band. */
    wake() {
      ensureContext();
    },
  };
}

/** Petals and sparks thrown from a point, then removed when their animation ends. */
export function burstParticles(layer, x, y, colour, count = 12, spread = 90) {
  if (layer === null) return;
  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement('i');
    particle.className = 'particle';
    const angle = Math.random() * Math.PI * 2;
    const distance = 24 + Math.random() * spread;
    particle.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    particle.style.setProperty('--dy', `${Math.sin(angle) * distance - 18}px`);
    particle.style.setProperty('--spin', `${Math.random() * 540 - 270}deg`);
    particle.style.setProperty('--size', `${5 + Math.random() * 7}px`);
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.background = colour;
    particle.style.animationDelay = `${Math.random() * 60}ms`;
    layer.appendChild(particle);
    window.setTimeout(() => particle.remove(), 900);
  }
}

/** A floating label such as "-7" or "shield +3" that rises and fades over its target. */
export function floatLabel(layer, x, y, text, colour = '#8A3B12', kind = '') {
  if (layer === null) return;
  const label = document.createElement('span');
  label.className = `float-label ${kind}`;
  label.textContent = text;
  label.style.left = `${x}px`;
  label.style.top = `${y}px`;
  label.style.color = colour;
  layer.appendChild(label);
  window.setTimeout(() => label.remove(), 1000);
}
