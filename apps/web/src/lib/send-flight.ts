/**
 * "Send flight": when a prompt is sent, its text lifts out of the composer as the
 * user bubble, joined to the composer by a liquid neck that stretches and snaps,
 * then settles where the message sits in the list.
 *
 * The composer records where its text was (`prepareSendFlight`) just before it
 * clears. The user bubble calls `attachSendFlight` on mount; when the text matches
 * a fresh launch, the real bubble is hidden and a copy flies from the composer to
 * the bubble's live position. A goo filter (blur plus alpha threshold) merges the
 * bubble, a neck bar and the composer's card into one shape. That shape is clipped
 * to the area above the card, so the bubble appears to rise out of the input.
 */

const DURATION = 520;
/** A launch older than this is stale (the send failed or was queued). */
const LAUNCH_TTL = 2000;
/** Gap between bubble and composer, in px, at which the neck snaps. */
const NECK_SNAP = 72;

interface Launch {
  text: string;
  /** Top-left and width of the composer's text, in viewport pixels. */
  left: number;
  top: number;
  width: number;
  /** The composer's type, so the text keeps its size as it lifts and eases into the bubble's. */
  fontSize: number;
  lineHeight: number;
  card: HTMLElement;
  at: number;
}

interface Flight {
  text: string;
  retarget: (el: HTMLElement) => void;
}

let pending: Launch | null = null;
let active: Flight | null = null;
let filterSeq = 0;

const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Records where the composer's text sits, just before the composer clears it. */
export function prepareSendFlight(text: string, textarea: HTMLTextAreaElement | null): void {
  if (!textarea || reducedMotion()) return;
  const card = textarea.closest<HTMLElement>('[data-slot="input-group"]');
  if (!card) return;
  const rect = textarea.getBoundingClientRect();
  const style = getComputedStyle(textarea);
  const padLeft = parseFloat(style.paddingLeft) || 0;
  const padRight = parseFloat(style.paddingRight) || 0;
  const padTop = parseFloat(style.paddingTop) || 0;
  pending = {
    text: normalize(text),
    left: rect.left + padLeft,
    top: rect.top + padTop,
    width: rect.width - padLeft - padRight,
    fontSize: parseFloat(style.fontSize) || 14,
    lineHeight: parseFloat(style.lineHeight) || (parseFloat(style.fontSize) || 14) * 1.5,
    card,
    at: performance.now(),
  };
}

/**
 * Runs the flight into `el` (a bubble-content element) when its text matches a fresh
 * launch. A bubble that remounts mid-flight, such as the optimistic message being
 * replaced by the agent's echo, takes over the running flight instead.
 */
export function attachSendFlight(el: HTMLElement, text: string): void {
  const key = normalize(text);
  if (active && active.text === key) {
    active.retarget(el);
    return;
  }
  if (!pending || pending.text !== key || performance.now() - pending.at > LAUNCH_TTL) return;
  const launch = pending;
  pending = null;
  active = startFlight(launch, el);
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Slow lift (the neck stretches), quick pull away, soft landing. */
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function box(el: HTMLElement, css: string) {
  el.style.cssText = `position:absolute;left:0;top:0;${css}`;
  return el;
}

function place(el: HTMLElement, left: number, top: number, width: number, height: number) {
  el.style.transform = `translate(${left}px, ${top}px)`;
  el.style.width = `${Math.max(0, width)}px`;
  el.style.height = `${Math.max(0, height)}px`;
}

function startFlight(launch: Launch, first: HTMLElement): Flight {
  let target = first;
  target.style.visibility = "hidden";

  const style = getComputedStyle(target);
  const padLeft = parseFloat(style.paddingLeft) || 0;
  const padTop = parseFloat(style.paddingTop) || 0;
  const fill = style.backgroundColor;
  const fontSize = parseFloat(style.fontSize) || 14;
  const lineHeight = parseFloat(style.lineHeight) || fontSize * 1.6;
  const radius = style.borderTopLeftRadius;
  const from = { left: launch.left - padLeft, top: launch.top - padTop, width: launch.width + padLeft * 2 };

  const filterId = `send-goo-${++filterSeq}`;
  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  overlay.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:60;";
  overlay.innerHTML =
    `<svg width="0" height="0" style="position:absolute"><filter id="${filterId}" x="-20%" y="-20%" width="140%" height="140%">` +
    `<feGaussianBlur in="SourceGraphic" stdDeviation="7"/>` +
    `<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"/>` +
    `</filter></svg>`;

  // Shapes live in a strip that ends at the composer's top edge.
  const clip = box(document.createElement("div"), "right:0;overflow:hidden;");
  clip.style.width = "100%";
  const goo = box(document.createElement("div"), `inset:0;filter:url(#${filterId});`);
  goo.style.width = "100%";
  goo.style.height = "100%";
  const cardShape = box(document.createElement("div"), `background:${fill};border-radius:24px;`);
  const neck = box(document.createElement("div"), `background:${fill};border-radius:999px;transform-origin:0 100%;`);
  const bubble = box(document.createElement("div"), `background:${fill};border-radius:${radius};`);
  goo.append(cardShape, neck, bubble);
  clip.append(goo);

  // The text rides above the shapes, unclipped, so it starts exactly over the composer's text.
  const ghost = target.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.style.cssText =
    `position:absolute;left:0;top:0;margin:0;max-width:none;box-sizing:border-box;visibility:visible;` +
    `background:transparent;border-color:transparent;color:${style.color};`;
  overlay.append(clip, ghost);
  document.body.append(overlay);

  // A short prompt starts as wide as its own text, not the whole composer, so the
  // bubble lifts off around the words instead of as a wide, mostly empty pill.
  ghost.style.fontSize = `${launch.fontSize}px`;
  ghost.style.lineHeight = `${launch.lineHeight}px`;
  ghost.style.width = "max-content";
  // A prompt that fits on one line stays on one line: its width follows the text as
  // the type eases down, instead of wrapping when the width shrinks first.
  const singleLine = ghost.offsetWidth < from.width;
  if (singleLine) ghost.style.whiteSpace = "pre";
  // Hides the composer's placeholder while the text lifts out of it.
  launch.card.setAttribute("data-send-flight", "");

  const start = performance.now();
  let last = target.getBoundingClientRect();
  let frame = 0;

  const finish = () => {
    cancelAnimationFrame(frame);
    target.style.visibility = "";
    overlay.remove();
    launch.card.removeAttribute("data-send-flight");
    if (active === flight) active = null;
  };

  const step = (now: number) => {
    const t = Math.min(1, (now - start) / DURATION);
    const e = ease(t);
    if (target.isConnected) last = target.getBoundingClientRect();
    const to = last;

    const width = singleLine ? 0 : lerp(from.width, to.width, e);
    const left = lerp(from.left, to.left, e);
    const top = lerp(from.top, to.top, e);
    ghost.style.transform = `translate(${left}px, ${top}px)`;
    if (!singleLine) ghost.style.width = `${width}px`;
    const height = ghost.offsetHeight;
    place(bubble, left, top, singleLine ? ghost.offsetWidth : width, height);

    const card = launch.card.isConnected ? launch.card.getBoundingClientRect() : null;
    if (card) {
      clip.style.height = `${Math.max(0, card.top)}px`;
      place(cardShape, card.left, card.top, card.width, card.height);
      // The neck runs from where the text left the composer up to the bubble's lower
      // left. It thins as the gap grows and snaps once the gap passes NECK_SNAP.
      const gap = card.top - (top + height);
      const k = gap <= 0 ? 1 : Math.max(0, 1 - gap / NECK_SNAP);
      const neckTop = top + height - 16;
      const neckHeight = Math.max(0, card.top + 16 - neckTop);
      const neckWidth = k > 0 ? 18 + 40 * k ** 1.3 : 0;
      const tipX = left + 22;
      // Trail toward where the text left, but no flatter than about 57 degrees, or the
      // band gets too thin to survive the goo threshold.
      const reach = neckHeight * Math.tan(1);
      const baseX = tipX + Math.max(-reach, Math.min(reach, from.left + 22 - tipX));
      place(neck, baseX, neckTop, neckWidth, neckHeight);
      if (neckHeight > 0) neck.style.transform += ` skewX(${Math.atan2(baseX - tipX, neckHeight)}rad)`;
    } else {
      clip.style.height = "100%";
      neck.style.width = "0px";
      cardShape.style.width = "0px";
    }

    if (t < 1) frame = requestAnimationFrame(step);
    else finish();
  };
  // Place the first frame now so the copy never shows at the corner.
  step(start);

  const flight: Flight = {
    text: launch.text,
    retarget(el) {
      if (el === target) return;
      target.style.visibility = "";
      target = el;
      target.style.visibility = "hidden";
    },
  };
  return flight;
}
