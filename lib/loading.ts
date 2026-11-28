"use client";

/**
 * Tiny loading registry that drives the preloader counter with real progress.
 *
 * Any component can register work it needs before the site is revealed:
 *   const done = loading.add("hero-scene");
 *   ...later... done();
 *
 * Tasks added while the preloader is running are counted. The preloader
 * registers fonts and window load itself.
 */
type Listener = () => void;

const tasks = new Map<string, boolean>();
const listeners = new Set<Listener>();

const emit = () => listeners.forEach((fn) => fn());

export const loading = {
  add(key: string): () => void {
    if (!tasks.has(key)) {
      tasks.set(key, false);
      emit();
    }
    return () => loading.done(key);
  },

  done(key: string) {
    if (tasks.get(key) === true) return;
    tasks.set(key, true);
    performance.mark(`voyager:loaded:${key}`); // visible in DevTools > Performance
    emit();
  },

  /** 0..1 */
  progress(): number {
    if (tasks.size === 0) return 0;
    let done = 0;
    tasks.forEach((v) => {
      if (v) done++;
    });
    return done / tasks.size;
  },

  subscribe(fn: Listener) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};
