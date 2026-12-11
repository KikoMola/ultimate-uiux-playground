/* ───────────── Redlines: live dimension marks ─────────────
   Any element with data-rl gets measured and annotated on an SVG overlay inside its host
   (closest [data-rl-host] or .demo). Values come from the real geometry / computed style,
   so the marks follow sliders, palettes and states.

   data-rl tokens (space separated, optional :modifier)
     w | w:below      width, dimension line above (or below); w:out clears the parent's top edge
     h | h:left       height, dimension line on the right (or left)
     pl               left padding, chained below the element
     gap              gap between the first two children (elements or text), auto axis
     r | r:tr         corner radius callout, top-left (or top-right); r:tl2 / r:tr2 use a longer
                      leader, so a nested element's callout clears its parent's
     type | type:below  font size / weight callout, to the right (or below; also when it won't fit)
   --rl-scale on the host (CSS, so it can change per breakpoint) divides measured lengths, for
   specimens drawn enlarged with zoom: var(--rl-scale). */

const OFF = 14; // edge → dimension line
const TICK = 3; // half-length of the oblique tick
const KINDS = ['input', 'change', 'click', 'pointerup', 'transitionend', 'animationend'];

const hosts = new Set<HTMLElement>();
let raf = 0;

const hostOf = (el: Element) => el.closest<HTMLElement>('[data-rl-host], .demo');
const measuring = () => document.documentElement.dataset.measure !== 'off';

interface Box { l: number; t: number; r: number; b: number; w: number; h: number }

function boxOf(rect: DOMRect, ox: number, oy: number): Box {
  return { l: rect.left - ox, t: rect.top - oy, r: rect.right - ox, b: rect.bottom - oy, w: rect.width, h: rect.height };
}

/* ── SVG primitives (strings: one innerHTML write per host per frame) ── */
const line = (x1: number, y1: number, x2: number, y2: number, cls = 'rl-line') =>
  `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const tick = (x: number, y: number) => line(x - TICK, y + TICK, x + TICK, y - TICK, 'rl-tick');
const label = (x: number, y: number, text: string, anchor = 'middle') =>
  `<text class="rl-label" x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="central">${text}</text>`;

// Too short to hold its label between the ticks: as on paper, the line runs past both ticks
// and the label sits outside, after the far one.
const SHORT = 24;

function hDim(x1: number, x2: number, y: number, edgeY: number, text: string) {
  const dir = Math.sign(y - edgeY) || 1;
  const short = x2 - x1 < SHORT;
  return line(x1, edgeY + dir * 2, x1, y + dir * 3, 'rl-ext') + line(x2, edgeY + dir * 2, x2, y + dir * 3, 'rl-ext')
    + (short ? line(x1 - 6, y, x2 + 6, y) + label(x2 + 10, y, text, 'start') : line(x1, y, x2, y) + label((x1 + x2) / 2, y, text))
    + tick(x1, y) + tick(x2, y);
}

function vDim(y1: number, y2: number, x: number, edgeX: number, text: string) {
  const dir = Math.sign(x - edgeX) || 1;
  const short = y2 - y1 < SHORT;
  return line(edgeX + dir * 2, y1, x + dir * 3, y1, 'rl-ext') + line(edgeX + dir * 2, y2, x + dir * 3, y2, 'rl-ext')
    + (short ? line(x, y1 - 6, x, y2 + 6) + label(x + dir * 6, (y1 + y2) / 2, text, dir > 0 ? 'start' : 'end')
             : line(x, y1, x, y2) + label(x, (y1 + y2) / 2, text))
    + tick(x, y1) + tick(x, y2);
}

function callout(px: number, py: number, dx: number, dy: number, text: string) {
  const ex = px + dx, ey = py + dy, end = ex + Math.sign(dx) * 10;
  return `<circle class="rl-dot" cx="${px}" cy="${py}" r="1.75"/>` + line(px, py, ex, ey) + line(ex, ey, end, ey)
    + label(end + Math.sign(dx) * 4, ey, text, dx < 0 ? 'end' : 'start');
}

/** Visual boxes of an element's first two non-empty children, text nodes included. */
function firstTwo(el: HTMLElement): DOMRect[] {
  const out: DOMRect[] = [];
  for (const n of el.childNodes) {
    if (out.length === 2) break;
    if (n.nodeType === Node.TEXT_NODE && n.textContent!.trim()) {
      const range = document.createRange();
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (r.width) out.push(r);
    } else if (n instanceof Element) {
      const r = n.getBoundingClientRect();
      if (r.width || r.height) out.push(r);
    }
  }
  return out;
}

function draw(host: HTMLElement) {
  let svg = host.querySelector<SVGSVGElement>(':scope > svg.rl-overlay');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('rl-overlay');
    svg.setAttribute('aria-hidden', 'true');
    host.append(svg);
    if ('rlIntro' in host.dataset && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      svg.dataset.intro = '';
      setTimeout(() => delete svg!.dataset.intro, 1200);
    }
  }
  if (!measuring()) { svg.innerHTML = ''; return; }

  const k = parseFloat(getComputedStyle(host).getPropertyValue('--rl-scale')) || 1;
  const n = (px: number) => String(Math.round(px / k));
  const off = k > 1 ? OFF * 1.5 : OFF; // enlarged drawings get roomier marks; labels stay legible size
  const hr = host.getBoundingClientRect();
  const ox = hr.left + host.clientLeft, oy = hr.top + host.clientTop;
  const out: string[] = [];

  host.querySelectorAll<HTMLElement>('[data-rl]').forEach((el) => {
    if (hostOf(el) !== host) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width && !rect.height) return;
    const b = boxOf(rect, ox, oy);
    const cs = getComputedStyle(el);

    for (const token of el.dataset.rl!.split(/\s+/)) {
      const [kind, mod] = token.split(':');
      switch (kind) {
        case 'w': {
          const top = mod === 'out' && el.parentElement ? el.parentElement.getBoundingClientRect().top - oy : b.t;
          const y = mod === 'below' ? b.b + off : top - off;
          out.push(hDim(b.l, b.r, y, mod === 'below' ? b.b : b.t, n(b.w)));
          break;
        }
        case 'h': {
          const x = mod === 'left' ? b.l - off : b.r + off;
          out.push(vDim(b.t, b.b, x, mod === 'left' ? b.l : b.r, n(b.h)));
          break;
        }
        case 'pl': {
          const x1 = b.l + parseFloat(cs.borderLeftWidth) * k;
          const x2 = x1 + parseFloat(cs.paddingLeft) * k;
          out.push(hDim(x1, x2, b.b + off, b.b, n(x2 - x1)));
          break;
        }
        case 'gap': {
          const [c1, c2] = firstTwo(el);
          if (!c2) break;
          const a = boxOf(c1, ox, oy), z = boxOf(c2, ox, oy);
          if (z.l >= a.r - 0.5) out.push(hDim(a.r, z.l, b.b + off, Math.max(a.b, z.b), n(z.l - a.r)));
          else out.push(vDim(a.b, z.t, b.r + off, Math.max(a.r, z.r), n(z.t - a.b)));
          break;
        }
        case 'r': {
          const right = mod?.startsWith('tr');
          const reach = mod?.endsWith('2') ? 40 : 16;
          const r = parseFloat(right ? cs.borderTopRightRadius : cs.borderTopLeftRadius) || 0;
          const inset = r * k * (1 - Math.SQRT1_2); // the point on the arc at 45°
          out.push(right
            ? callout(b.r - inset, b.t + inset, reach, -reach, `r ${Math.round(r)}`)
            : callout(b.l + inset, b.t + inset, -reach, -reach, `r ${Math.round(r)}`));
          break;
        }
        case 'type': {
          const size = Math.round(parseFloat(cs.fontSize) * 10) / 10;
          const text = `${size} px, ${cs.fontWeight}`;
          const fitsRight = b.r + 32 + text.length * 7 <= host.clientWidth; // ~7px per mono glyph at 11px
          out.push(mod === 'below' || !fitsRight
            ? callout(b.l + b.w / 2, b.b, 12, off + 22, text) // below the padding/gap chain
            : callout(b.r, b.t + b.h / 2, 18, 0, text));
          break;
        }
      }
    }
  });
  svg.innerHTML = out.join('');
}

const schedule = () => {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; hosts.forEach(draw); });
};

export function initRedlines() {
  const ro = new ResizeObserver(schedule);
  document.querySelectorAll<HTMLElement>('[data-rl]').forEach((el) => {
    const host = hostOf(el);
    if (!host) return;
    ro.observe(el);
    if (hosts.has(host)) return;
    hosts.add(host);
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    ro.observe(host);
    KINDS.forEach((t) => host.addEventListener(t, schedule));
  });
  addEventListener('resize', schedule);
  document.addEventListener('palettechange', schedule);
  document.fonts?.ready.then(schedule);

  // The measurements switch lives in the sidebar; the choice persists (read early in <head>).
  const sync = () => document.querySelectorAll('[data-measure-toggle]')
    .forEach((s) => s.setAttribute('aria-checked', String(measuring())));
  document.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('[data-measure-toggle]')) return;
    const on = !measuring();
    document.documentElement.dataset.measure = on ? 'on' : 'off';
    localStorage.setItem('measure', on ? 'on' : 'off');
    sync();
    schedule();
  });
  sync();
  schedule();
}
