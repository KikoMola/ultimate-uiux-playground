// Shared client helpers for the playground demos.

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const EASE_IN = 'cubic-bezier(0.7, 0, 0.84, 0)';
export const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';

/** Close an element with its exit animation (data-state="closing"), then run `done`. */
export function animateOut(el: HTMLElement, done: () => void) {
  if (reducedMotion()) return done();
  el.dataset.state = 'closing';
  let finished = false;
  const finish = (e?: AnimationEvent) => {
    if (finished || (e && e.target !== el)) return; // ignore animations bubbling up from children
    finished = true;
    el.removeEventListener('animationend', finish);
    done();
  };
  el.addEventListener('animationend', finish);
  // safety net in case animationend never fires: the element's own exit duration + margin
  const { animationDuration, animationDelay } = getComputedStyle(el);
  const ms = (v: string) => Math.max(...v.split(',').map((s) => parseFloat(s) * (s.trim().endsWith('ms') ? 1 : 1000) || 0));
  setTimeout(() => finish(), ms(animationDuration) + ms(animationDelay) + 100);
}

/* ───────────── Toasts ───────────── */
interface ToastOptions {
  action?: { label: string; onClick: () => void };
  duration?: number;
  onExpire?: () => void;
}

export function toast(message: string, opts: ToastOptions = {}) {
  const region = document.getElementById('toasts');
  if (!region) return { close() {} };
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  const text = document.createElement('span');
  text.textContent = message;
  el.append(text);

  const duration = opts.duration ?? 5000;
  let expired = true;
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    life.cancel();
    animateOut(el, () => el.remove());
  };

  // The toast's lifetime is an Animation, so pausing it pauses the countdown too.
  // Toasts with an action show it as a draining bar: the time left to change your mind.
  let life: Animation;
  if (opts.action) {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = opts.action.label;
    btn.addEventListener('click', () => { expired = false; opts.action!.onClick(); close(); });
    const bar = document.createElement('span');
    bar.className = 'toast-timer';
    bar.setAttribute('aria-hidden', 'true');
    el.append(btn, bar);
    life = bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration, easing: 'linear', fill: 'forwards' });
  } else {
    life = new Animation(new KeyframeEffect(null, null, duration), document.timeline);
    life.play();
  }
  life.finished.then(() => { if (expired) opts.onExpire?.(); close(); }, () => {});

  // Hold the countdown while the user is pointing at it, focused on it, or away from the tab.
  let hovered = false;
  let focused = false;
  const sync = () => {
    if (closed) return;
    hovered || focused || document.hidden ? life.pause() : life.play();
  };
  el.addEventListener('pointerenter', () => { hovered = true; sync(); });
  el.addEventListener('pointerleave', () => { hovered = false; sync(); });
  el.addEventListener('focusin', () => { focused = true; sync(); });
  el.addEventListener('focusout', (e) => { focused = el.contains(e.relatedTarget as Node); sync(); });
  document.addEventListener('visibilitychange', sync);
  life.finished.finally(() => document.removeEventListener('visibilitychange', sync)).catch(() => {});

  // Only one toast at a time keeps it calm.
  region.querySelectorAll('.toast').forEach((t) => (t as HTMLElement).remove());
  region.append(el);
  return { close };
}

/* ───────────── FLIP: animate layout changes ─────────────
   Records the position of every [data-flip] child, runs `mutate`, then animates each one from
   its old position to the new one. Used for sorting, reordering, undo. */
export function flip(container: HTMLElement, mutate: () => void, duration = 260) {
  const items = () => [...container.querySelectorAll<HTMLElement>('[data-flip]')];
  const before = new Map(items().map((el) => [el.dataset.flip, el.getBoundingClientRect()]));
  mutate();
  if (reducedMotion()) return;
  for (const el of items()) {
    const prev = before.get(el.dataset.flip);
    const next = el.getBoundingClientRect();
    if (!prev) {
      el.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }],
        { duration, easing: EASE_OUT });
      continue;
    }
    const dx = prev.left - next.left;
    const dy = prev.top - next.top;
    if (!dx && !dy) continue;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
      { duration, easing: EASE_IN_OUT });
  }
}

/** Collapse an element's height + fade it out (grid 1fr → 0fr is the CSS way; WAAPI here). */
export function collapse(el: HTMLElement, duration = 220) {
  if (reducedMotion()) return Promise.resolve();
  const h = el.getBoundingClientRect().height;
  el.style.overflow = 'hidden';
  return el.animate(
    [{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0 }],
    { duration, easing: EASE_IN, fill: 'forwards' },
  ).finished.then(() => undefined);
}

export function expand(el: HTMLElement, duration = 260) {
  if (reducedMotion()) return;
  const h = el.getBoundingClientRect().height;
  el.style.overflow = 'hidden';
  el.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration, easing: EASE_OUT })
    .finished.then(() => { el.style.overflow = ''; });
}

/** Restart a CSS animation class on an element (for one-shot pulses). */
export function replay(el: HTMLElement, className: string) {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  el.addEventListener('animationend', () => el.classList.remove(className), { once: true });
}

export const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
