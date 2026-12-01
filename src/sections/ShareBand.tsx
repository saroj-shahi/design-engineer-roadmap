import { useEffect, useRef, useState } from "react";
import { ExternalGlyph } from "../components/icons";
import { ActionLink, Roll, actionClass, pageHref } from "../components/ui";

const TITLE = "Design Engineer Field Guide";
const BLURB =
  "A free field guide for designers moving into code: a six-month plan for working designers, a four-stage plan for people starting out, and the Design Engineer, Meta-Designer and AX Designer roles explained.";

/** The guide's home URL on whatever host serves it, so shares never point at a sub-page or a stale domain. */
const siteUrl = () => `${location.origin}${location.pathname}`;

const targets = (url: string) => {
  const u = encodeURIComponent(url);
  const text = encodeURIComponent(BLURB);
  return [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "X", href: `https://x.com/intent/post?text=${text}&url=${u}` },
    { label: "Bluesky", href: `https://bsky.app/intent/compose?text=${encodeURIComponent(`${BLURB} ${url}`)}` },
    { label: "Reddit", href: `https://www.reddit.com/submit?url=${u}&title=${encodeURIComponent(TITLE)}` },
    { label: "Email", href: `mailto:?subject=${encodeURIComponent(TITLE)}&body=${encodeURIComponent(`${BLURB}\n\n${url}`)}` },
  ];
};

const chip =
  "group hit inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-mono text-label font-normal text-ink-2 shadow-[inset_0_0_0_1px_var(--line-strong)] transition-[color,box-shadow] duration-300 hover:text-ink hover:shadow-[inset_0_0_0_1px_var(--accent)] focus-visible:text-ink";

/** A call to pass the guide on: native share where the device has it, copy link, and the common community channels. */
export function ShareBand() {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const flash = (s: "copied" | "failed") => {
    setStatus(s);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 3000);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(siteUrl());
      flash("copied");
    } catch {
      flash("failed");
    }
  };
  const share = async () => {
    try {
      await navigator.share({ title: TITLE, text: BLURB, url: siteUrl() });
    } catch {
      /* Dismissed or blocked: nothing to do. */
    }
  };

  return (
    <section aria-labelledby="share-title" className="relative z-[1] mx-auto w-full max-w-[1440px] px-(--gutter) pb-16 sm:pb-24">
      <div className="grid items-center gap-8 overflow-hidden rounded-card border border-edge bg-card p-6 shadow-1 sm:p-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="font-mono text-label font-normal text-accent-ink">Share the guide</p>
          <h2 id="share-title" className="font-display text-display-m text-balance mt-3 max-w-[20ch] text-ink">
            Nobody makes this move alone.
          </h2>
          <p className="text-pretty mt-4 max-w-[56ch] text-ink-2">
            Most of us got here because someone shared what they knew: a link, a file, an hour of their time. Pass that on. Send the guide to a teammate, a
            mentee or a friend who is just starting, and grow together.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {canShare ? (
              <button type="button" onClick={share} className={actionClass("primary")}>
                <Roll>Share the guide</Roll>
              </button>
            ) : null}
            <button type="button" onClick={copy} className={actionClass(canShare ? "secondary" : "primary")}>
              <Roll>{status === "copied" ? "Link copied" : status === "failed" ? "Copy failed" : "Copy link"}</Roll>
            </button>
            <ActionLink href={pageHref("progress", "share")} variant="secondary">
              Share my progress
            </ActionLink>
            <span role="status" className="sr-only">
              {status === "copied" ? "Link copied to clipboard" : status === "failed" ? "Could not copy the link" : ""}
            </span>
          </div>
          <ul aria-label="Share on" className="mt-6 flex flex-wrap gap-2">
            {targets(siteUrl()).map((t) => {
              const mail = t.href.startsWith("mailto:");
              return (
                <li key={t.label}>
                  <a href={t.href} {...(mail ? {} : { target: "_blank", rel: "noopener noreferrer" })} className={chip}>
                    {t.label}
                    {!mail && (
                      <>
                        <ExternalGlyph className="text-ink-3 transition-colors duration-300 group-hover:text-accent-ink" />
                        <span className="sr-only"> (opens in new tab)</span>
                      </>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <ShareArt className="order-first mx-auto w-full max-w-[22rem] md:order-none md:col-span-5 md:max-w-none" />
      </div>
    </section>
  );
}

type Pt = readonly [number, number];
type Branch = { from: Pt; to: Pt; gen: number };

/* One source, three people it reaches, and the people each of them reaches in turn. */
const ROOT: Pt = [64, 150];
const GEN1: Pt[] = [
  [178, 76],
  [190, 154],
  [172, 230],
];
const GEN2: Pt[][] = [
  [
    [282, 38],
    [296, 98],
  ],
  [
    [306, 140],
    [292, 186],
  ],
  [
    [284, 226],
    [300, 270],
  ],
];
const GEN3: Pt[][] = [
  [[362, 24]],
  [
    [370, 84],
    [352, 118],
  ],
  [[378, 150]],
  [[364, 198]],
  [[352, 232]],
  [[372, 280]],
];

const branches: Branch[] = [
  ...GEN1.map((to) => ({ from: ROOT, to, gen: 1 })),
  ...GEN2.flatMap((kids, i) => kids.map((to) => ({ from: GEN1[i], to, gen: 2 }))),
  ...GEN3.flatMap((kids, i) => kids.map((to) => ({ from: GEN2.flat()[i], to, gen: 3 }))),
];

/** A soft S-curve from parent to child, like a branch reaching out. */
const curve = ([x1, y1]: Pt, [x2, y2]: Pt) => {
  const mx = x1 + (x2 - x1) * 0.55;
  return `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
};
const delay = (gen: number, i = 0) => ({ "--d": `${(gen - 1) * 420 + i * 60}ms` }) as React.CSSProperties;

/** Decorative: light passing from one node to many, growing outward. Draws in once it scrolls into view. */
function ShareArt({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg ref={ref} data-on={on || undefined} viewBox="0 0 400 300" aria-hidden="true" focusable="false" className={`share-art h-auto ${className}`}>
      {/* Faint ground grid, the guide's 12-column rhythm */}
      <g stroke="var(--line)" strokeWidth="1">
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={20 + i * 36} y1="10" x2={20 + i * 36} y2="290" />
        ))}
      </g>

      {/* Branches, then light travelling along them */}
      <g fill="none" strokeLinecap="round">
        {branches.map((b, i) => (
          <path
            key={`p${i}`}
            className="sa-path"
            pathLength={1}
            d={curve(b.from, b.to)}
            stroke={b.gen === 1 ? "var(--accent)" : "var(--line-strong)"}
            strokeOpacity={b.gen === 1 ? 0.7 : 1}
            strokeWidth={b.gen === 1 ? 1.75 : b.gen === 2 ? 1.25 : 1}
            style={delay(b.gen, i % 6)}
          />
        ))}
        {branches
          .filter((b) => b.gen < 3)
          .map((b, i) => (
            <path
              key={`f${i}`}
              className="sa-pulse"
              pathLength={1}
              d={curve(b.from, b.to)}
              stroke="var(--accent-ink)"
              strokeWidth="2.5"
              style={delay(b.gen, i % 3)}
            />
          ))}
      </g>

      {/* People: the further out, the newer to the path */}
      {GEN3.flat().map(([x, y], i) => (
        <circle key={`n3${i}`} className="sa-node" cx={x} cy={y} r="3" fill="var(--ink-3)" style={delay(3, i)} />
      ))}
      {GEN2.flat().map(([x, y], i) => (
        <circle key={`n2${i}`} className="sa-node" cx={x} cy={y} r="5.5" fill="var(--card)" stroke="var(--ink-2)" strokeWidth="1.5" style={delay(2, i)} />
      ))}
      {GEN1.map(([x, y], i) => (
        <g key={`n1${i}`} className="sa-node" style={delay(1, i)}>
          <circle cx={x} cy={y} r="13" fill="var(--accent-soft)" />
          <circle cx={x} cy={y} r="7.5" fill="var(--card)" stroke="var(--accent)" strokeWidth="2" />
        </g>
      ))}

      {/* The one who shares */}
      <circle className="sa-ring" cx={ROOT[0]} cy={ROOT[1]} r="20" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
      <g className="sa-node" style={delay(0)}>
        <circle cx={ROOT[0]} cy={ROOT[1]} r="26" fill="var(--accent-soft)" />
        <circle cx={ROOT[0]} cy={ROOT[1]} r="12" fill="var(--accent)" />
      </g>
    </svg>
  );
}
