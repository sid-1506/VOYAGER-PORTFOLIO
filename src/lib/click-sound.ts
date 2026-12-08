import { introPhase } from "@/lib/intro";

/**
 * A short, soft UI tick, generated with the Web Audio API (no file, no
 * dependency). Any element with a `data-click-sound` attribute plays it when
 * clicked; installClickSound() (run once, from components/layout/ClickSound.tsx)
 * listens for that on the document.
 *
 *  - Mouse and pen: on pointerdown, so it is instant and never waits on navigation.
 *  - Touch: on click, so starting a scroll on a link stays silent.
 *  - Keyboard (Enter/Space): on the click it fires.
 *  A click that follows a pointerdown that already played is ignored: one sound
 *  per click. Silent during the intro screen, and silent if audio fails.
 */

/** Turn the sound off everywhere. */
export const CLICK_SOUND_ENABLED = true;

/** Tone. Tune here. */
const SOUND = {
  /** Peak level, 0–1. */
  volume: 0.12,
  /** The body: a sine that drops in pitch as it fades. */
  pitchFrom: 2100, // Hz
  pitchTo: 1300, // Hz
  /** Fade to silence (exponential). */
  decay: 0.05, // s
  /** The transient: a 6ms burst of band-passed noise, under the sine. */
  noiseLevel: 0.6, // relative to volume
  noiseFreq: 3200, // Hz, band-pass centre
} as const;

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

/** Created on the first user interaction (browsers block audio before one), then reused. */
function audio(): AudioContext | null {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.01), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

export function playClick() {
  if (!CLICK_SOUND_ENABLED) return;
  const phase = introPhase();
  if (phase === "play" || phase === "reveal") return;
  try {
    const ac = audio();
    if (!ac || !noise) return;
    const t = ac.currentTime + 0.005;
    const end = t + SOUND.decay;

    const out = ac.createGain();
    out.connect(ac.destination);

    // Body: short sine, quick pitch drop, 2ms attack then exponential decay.
    const osc = ac.createOscillator();
    const body = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(SOUND.pitchFrom, t);
    osc.frequency.exponentialRampToValueAtTime(SOUND.pitchTo, end);
    body.gain.setValueAtTime(0.0001, t);
    body.gain.exponentialRampToValueAtTime(SOUND.volume, t + 0.002);
    body.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(body).connect(out);
    osc.start(t);
    osc.stop(end + 0.01);

    // Transient: a few ms of band-passed noise gives it the "tick".
    const src = ac.createBufferSource();
    const band = ac.createBiquadFilter();
    const hit = ac.createGain();
    src.buffer = noise;
    band.type = "bandpass";
    band.frequency.value = SOUND.noiseFreq;
    band.Q.value = 0.9;
    hit.gain.setValueAtTime(SOUND.volume * SOUND.noiseLevel, t);
    hit.gain.exponentialRampToValueAtTime(0.0001, t + 0.006);
    src.connect(band).connect(hit).connect(out);
    src.start(t);
    src.stop(t + 0.01);

    osc.onended = () => out.disconnect();
  } catch {
    // No sound is fine.
  }
}

/** Listens on the document for clicks on [data-click-sound]. Returns the cleanup. */
export function installClickSound(): () => void {
  if (!CLICK_SOUND_ENABLED) return () => {};
  let played: { el: Element; at: number } | null = null;
  const target = (e: Event) => (e.target instanceof Element ? e.target.closest("[data-click-sound]") : null);

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const el = target(e);
    if (!el) return;
    playClick();
    played = { el, at: e.timeStamp };
  };
  const onClick = (e: MouseEvent) => {
    const el = target(e);
    if (!el) return;
    if (played && played.el === el && e.timeStamp - played.at < 1500) {
      played = null;
      return;
    }
    playClick();
  };

  // Start (or resume) the audio context on the first click or key press anywhere,
  // even the one that skips the intro, so the first real click already has it
  // running. Never on pointerdown/touchend: those also start and end scrolls, and
  // creating the context is slow enough on a phone to stall the first scroll frame.
  const unlockOn = ["click", "keydown"] as const;
  const unlock = () => {
    try {
      if (audio()?.state === "running") unlockOn.forEach((t) => document.removeEventListener(t, unlock, true));
    } catch {
      // ignore
    }
  };
  unlockOn.forEach((t) => document.addEventListener(t, unlock, { capture: true, passive: true }));
  document.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
  document.addEventListener("click", onClick, { capture: true });
  return () => {
    unlockOn.forEach((t) => document.removeEventListener(t, unlock, true));
    document.removeEventListener("pointerdown", onPointerDown, { capture: true });
    document.removeEventListener("click", onClick, { capture: true });
  };
}
