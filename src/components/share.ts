/* Sharing: the guide's public URL, the share-intent links, and the personal progress image (drawn on a canvas, never uploaded). */

/** Shares always point at the live guide, so a post made from a preview or local copy still lands readers on the real site. */
export const SITE_URL = "https://design-engineer-roadmap.vercel.app/";
export const SITE_HOST = "design-engineer-roadmap.vercel.app";
export const SITE_TITLE = "Design Engineer Field Guide";
export const SITE_BLURB =
  "A free field guide for designers moving into code: a six-month plan for working designers, a four-stage plan for people starting out, and the Design Engineer, Meta-Designer and AX Designer roles explained.";

export interface ShareTarget {
  label: string;
  href: string;
  /** Opens in the same tab (mail client) rather than a new one. */
  mail?: boolean;
}

/** Intent links for the usual community channels, carrying `text` and `url`. */
export function shareTargets(text: string, url = SITE_URL, subject = SITE_TITLE): ShareTarget[] {
  const u = encodeURIComponent(url);
  return [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "X", href: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${u}` },
    { label: "Bluesky", href: `https://bsky.app/intent/compose?text=${encodeURIComponent(`${text} ${url}`)}` },
    { label: "Reddit", href: `https://www.reddit.com/submit?url=${u}&title=${encodeURIComponent(subject)}` },
    { label: "Email", href: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${text}\n\n${url}`)}`, mail: true },
  ];
}

/* ───────── Progress image ───────── */

export interface ProgressCard {
  name: string;
  /** "Track A · Design Engineer" */
  track: string;
  done: number;
  total: number;
  /** One bar per month or stage. */
  steps: { short: string; done: number; total: number }[];
  checklist: { done: number; total: number };
  libraryTopics: number;
}

export const IMAGE_W = 1200;
export const IMAGE_H = 630;

const token = (name: string, fallback: string) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
};

/** Breaks `text` into at most `max` lines that fit `width`, ending the last with an ellipsis if it runs over. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, max: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width <= width || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= max) return lines;
  const kept = lines.slice(0, max);
  let last = kept[max - 1];
  while (last.length > 1 && ctx.measureText(`${last}…`).width > width) last = last.slice(0, -1);
  kept[max - 1] = `${last.trimEnd()}…`;
  return kept;
}

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

/** Same branching motif as the share band: one node lighting the ones it reaches. `lit` (0–1) sets how far the light has spread. */
function drawNetwork(ctx: CanvasRenderingContext2D, ox: number, oy: number, s: number, lit: number, c: Record<string, string>) {
  const P = (x: number, y: number) => [ox + x * s, oy + y * s] as const;
  const root = P(64, 150);
  const g1 = [P(178, 76), P(190, 154), P(172, 230)];
  const g2 = [P(282, 38), P(296, 98), P(306, 140), P(292, 186), P(284, 226), P(300, 270)];
  const g3 = [P(362, 24), P(370, 84), P(352, 118), P(378, 150), P(364, 198), P(352, 232), P(372, 280)];
  const g3Parent = [0, 1, 1, 2, 3, 4, 5];
  const all = [...g1, ...g2, ...g3];
  const litCount = Math.round(lit * all.length);
  const isLit = (i: number) => i < litCount;
  const curve = ([x1, y1]: readonly [number, number], [x2, y2]: readonly [number, number], on: boolean, w: number) => {
    const mx = x1 + (x2 - x1) * 0.55;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2);
    ctx.strokeStyle = on ? c.accent : c.lineStrong;
    ctx.globalAlpha = on ? 0.85 : 1;
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  g1.forEach((p, i) => curve(root, p, isLit(i), 2.5));
  g2.forEach((p, i) => curve(g1[Math.floor(i / 2)], p, isLit(3 + i), 1.75));
  g3.forEach((p, i) => curve(g2[g3Parent[i]], p, isLit(9 + i), 1.25));
  const dot = ([x, y]: readonly [number, number], r: number, on: boolean, halo = 0) => {
    if (on && halo) {
      ctx.beginPath();
      ctx.arc(x, y, halo, 0, Math.PI * 2);
      ctx.fillStyle = c.accentSoft;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = on ? c.accent : c.card;
    ctx.fill();
    ctx.strokeStyle = on ? c.accent : c.ink3;
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  g3.forEach((p, i) => dot(p, 4, isLit(9 + i)));
  g2.forEach((p, i) => dot(p, 7, isLit(3 + i)));
  g1.forEach((p, i) => dot(p, 10, isLit(i), 20));
  dot(root, 16, true, 36);
}

/** Draws the share image for `card` onto `canvas` (1200×630, the Open Graph size). Waits for the site fonts first. */
export async function drawProgressImage(canvas: HTMLCanvasElement, card: ProgressCard) {
  try {
    await Promise.all([
      document.fonts.load('600 64px "Bricolage Grotesque Variable"'),
      document.fonts.load('400 24px "DM Mono"'),
      document.fonts.load('400 28px "DM Sans Variable"'),
    ]);
  } catch {
    /* Fall back to system fonts. */
  }
  const c = {
    desk: token("--desk", "#140f19"),
    card: token("--card", "#1c1623"),
    edge: token("--edge", "#3a2f45"),
    ink: token("--ink", "#efe8f4"),
    ink2: token("--ink-2", "#cfc5d8"),
    ink3: token("--ink-3", "#a99db4"),
    line: token("--line", "rgba(239,232,244,0.1)"),
    lineStrong: token("--line-strong", "rgba(239,232,244,0.28)"),
    accent: token("--accent", "#ff93b5"),
    accentInk: token("--accent-ink", "#ffa9c4"),
    accentSoft: token("--accent-soft", "#33202d"),
  };
  const display = '"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif';
  const sans = '"DM Sans Variable", "DM Sans", system-ui, sans-serif';
  const mono = '"DM Mono", ui-monospace, Menlo, monospace';

  canvas.width = IMAGE_W;
  canvas.height = IMAGE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Ground and the 12-column rhythm
  ctx.fillStyle = c.desk;
  ctx.fillRect(0, 0, IMAGE_W, IMAGE_H);
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 12; i++) {
    const x = 48 + i * 92;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, IMAGE_H);
    ctx.stroke();
  }
  // Card
  roundRect(ctx, 32, 32, IMAGE_W - 64, IMAGE_H - 64, 28);
  ctx.fillStyle = c.card;
  ctx.fill();
  ctx.strokeStyle = c.edge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Accent rule along the top of the card
  roundRect(ctx, 32, 32, IMAGE_W - 64, 6, 3);
  ctx.fillStyle = c.accent;
  ctx.fill();

  const L = 88;
  // Brand mark: frame + chevron, as in the favicon
  ctx.strokeStyle = c.ink;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(L, 84, 30, 30);
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(L + 18, 88);
  ctx.lineTo(L + 28, 99);
  ctx.lineTo(L + 18, 110);
  ctx.stroke();
  ctx.fillStyle = c.ink;
  ctx.font = `600 24px ${display}`;
  ctx.textBaseline = "middle";
  ctx.fillText(SITE_TITLE, L + 46, 100);

  // Eyebrow
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = c.accentInk;
  ctx.font = `400 22px ${mono}`;
  ctx.fillText(`My progress · ${card.track}`, L, 180);

  // Headline
  const name = card.name.trim();
  const headline = name ? `${name} is bridging design and code.` : "Bridging design and code, one topic at a time.";
  ctx.fillStyle = c.ink;
  ctx.font = `600 54px ${display}`;
  const lines = wrap(ctx, headline, 640, 2);
  lines.forEach((ln, i) => ctx.fillText(ln, L, 246 + i * 60));

  // Big number
  const statY = lines.length > 1 ? 426 : 370;
  ctx.fillStyle = c.accent;
  ctx.font = `600 104px ${display}`;
  const num = String(card.done);
  ctx.fillText(num, L - 4, statY);
  const numW = ctx.measureText(num).width;
  ctx.fillStyle = c.ink2;
  ctx.font = `400 26px ${sans}`;
  ctx.fillText(`of ${card.total} plan topics`, L + numW + 16, statY - 44);
  ctx.fillText("ticked so far", L + numW + 16, statY - 12);

  // One bar per step
  const barsY = statY + 34;
  const gap = 10;
  const barW = (620 - gap * (card.steps.length - 1)) / card.steps.length;
  card.steps.forEach((s, i) => {
    const x = L + i * (barW + gap);
    roundRect(ctx, x, barsY, barW, 10, 5);
    ctx.fillStyle = c.lineStrong;
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.globalAlpha = 1;
    const f = s.total ? s.done / s.total : 0;
    if (f > 0) {
      roundRect(ctx, x, barsY, Math.max(10, barW * f), 10, 5);
      ctx.fillStyle = c.accent;
      ctx.fill();
    }
    ctx.fillStyle = f === 1 ? c.accentInk : c.ink3;
    ctx.font = `400 18px ${mono}`;
    ctx.fillText(f === 1 ? `✓ ${s.short}` : s.short, x, barsY + 36);
  });

  // Network, lit as far as the reader has come
  drawNetwork(ctx, 760, 120, 0.95, card.total ? card.done / card.total : 0, c);

  // Side stats under the network
  ctx.font = `400 20px ${mono}`;
  ctx.fillStyle = c.ink3;
  const side = [`Checklist ${card.checklist.done}/${card.checklist.total}`, ...(card.libraryTopics ? [`Library topics ${card.libraryTopics}`] : [])];
  ctx.textAlign = "right";
  side.forEach((t, i) => ctx.fillText(t, IMAGE_W - 88, 448 + i * 30));

  // Footer: the invitation and the link
  ctx.strokeStyle = c.edge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(L, 532);
  ctx.lineTo(IMAGE_W - 88, 532);
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = c.ink2;
  ctx.font = `400 22px ${sans}`;
  ctx.fillText("Free and open. Start your own plan →", L, 572);
  ctx.textAlign = "right";
  ctx.fillStyle = c.accentInk;
  ctx.font = `400 22px ${mono}`;
  ctx.fillText(SITE_HOST, IMAGE_W - 88, 572);
  ctx.textAlign = "left";
}
