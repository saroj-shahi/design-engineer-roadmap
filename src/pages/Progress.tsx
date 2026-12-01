import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ExternalGlyph } from "../components/icons";
import { PLAN_TOPICS_KEY, checklists, planProgress, readTicks, stepKeyFor, type StepProgress } from "../components/progress";
import { drawProgressImage, shareTargets, SITE_URL, IMAGE_H, IMAGE_W, type ProgressCard } from "../components/share";
import {
  ActionLink,
  NextPage,
  PageHeader,
  Roll,
  SubHead,
  TRACK_A_OPTION_KEY,
  actionClass,
  pageHref,
  readStoredTrack,
  type Track,
  type TrackAOption,
} from "../components/ui";
import { leverageHabits, launchStages, planFor, trackAOptions, type ChecklistItem, type PlanTopicGroup } from "../data/research";
import { companionRoadmaps, externalRoadmaps } from "../data/roadmaps";

const NAME_KEY = "de-guide:share-name";
const HABITS_KEY = "de-guide:habits";
const LIBRARY_KEY = "de-guide:roadmap-topics";

type PlanId = "a-pde" | "a-meta" | "b";
const PLAN_IDS: PlanId[] = ["a-pde", "a-meta", "b"];
const planTrack = (id: PlanId): Track => (id === "b" ? "b" : "a");
const planOption = (id: PlanId): TrackAOption => (id === "a-meta" ? "meta" : "pde");
const planName = (id: PlanId) => (id === "b" ? "Track B · Starting out" : `Track A · ${trackAOptions.find((o) => o.id === planOption(id))!.name}`);

interface StepDone extends StepProgress {
  topics: string[];
}
interface PlanDone {
  id: PlanId;
  steps: StepDone[];
  done: number;
  total: number;
}

const groupsFor = (s: StepProgress): PlanTopicGroup[] =>
  s.route.track === "a" ? planFor(s.route.option)[s.route.month - 1].roadmapTopics : launchStages[s.route.stage - 1].roadmapTopics;

/** Everything the reader has ticked, read once from this browser's storage. */
function collect() {
  const ticks = readTicks(PLAN_TOPICS_KEY);
  const plans: PlanDone[] = PLAN_IDS.map((id) => {
    const steps = planProgress(planTrack(id), planOption(id), ticks).map((s) => {
      const key = stepKeyFor(s.route);
      const topics = groupsFor(s).flatMap((g) => g.topics.filter((t) => ticks.has(`${key}:${g.slug}:${t}`)));
      return { ...s, topics };
    });
    return { id, steps, done: steps.reduce((n, s) => n + s.done, 0), total: steps.reduce((n, s) => n + s.total, 0) };
  });

  const doneItems = (key: string, items: ChecklistItem[]) => {
    const set = readTicks(key);
    return { done: items.filter((i) => set.has(i.id)), total: items.length };
  };
  const checklist = { a: doneItems(checklists.a.key, checklists.a.items), b: doneItems(checklists.b.key, checklists.b.items) };
  const habits = doneItems(HABITS_KEY, leverageHabits);

  const roadmapTitle = (slug: string) => [...externalRoadmaps, ...companionRoadmaps].find((r) => r.slug === slug)?.title ?? slug;
  const library = new Map<string, string[]>();
  for (const k of readTicks(LIBRARY_KEY)) {
    const [slug, , ...rest] = k.split(":");
    const item = rest.join(":");
    if (!slug || !item) continue;
    library.set(slug, [...(library.get(slug) ?? []), item]);
  }
  const libraryList = [...library].map(([slug, items]) => ({ slug, title: roadmapTitle(slug), items }));

  // The plan to feature: the reader's chosen track and option, else whichever has the most ticks.
  let option: TrackAOption = "pde";
  try {
    option = localStorage.getItem(TRACK_A_OPTION_KEY) === "meta" ? "meta" : "pde";
  } catch {
    /* storage blocked */
  }
  const stored = readStoredTrack();
  const busiest = [...plans].sort((x, y) => y.done - x.done)[0];
  const featured: PlanId =
    busiest.done > 0 && (!stored || plans.find((p) => p.id === (stored === "b" ? "b" : `a-${option}`))!.done === 0)
      ? busiest.id
      : stored === "b"
        ? "b"
        : (`a-${option}` as PlanId);

  return { plans, featured, checklist, habits, library: libraryList };
}

type Progress = ReturnType<typeof collect>;

const readName = () => {
  try {
    return localStorage.getItem(NAME_KEY) ?? "";
  } catch {
    return "";
  }
};

export function Progress({ parts = [] }: { parts?: string[] }) {
  const data = useMemo(() => collect(), []);
  const plan = data.plans.find((p) => p.id === data.featured)!;
  const track = planTrack(plan.id);
  const checklist = data.checklist[track];
  const libraryCount = data.library.reduce((n, r) => n + r.items.length, 0);
  const anything =
    data.plans.some((p) => p.done > 0) || data.checklist.a.done.length + data.checklist.b.done.length + data.habits.done.length + libraryCount > 0;

  return (
    <>
      <div className="mx-auto w-full max-w-[1440px] px-(--gutter) pb-24 pt-8 sm:pb-32 sm:pt-12">
        <PageHeader
          id="progress-title"
          title={["My", <em key="e">progress</em>]}
          lede="Everything you have ticked across the plan, the checklist and the library, in one place. It is saved in this browser only."
        />

        <ShareProgress data={data} plan={plan} openAtStart={parts[0] === "share"} />

        <section aria-labelledby="progress-done-title" className="mt-24 sm:mt-32">
          <SubHead
            id="progress-done-title"
            eyebrow="Completed"
            title={
              <>
                What you've <em>finished</em>
              </>
            }
            note="Every topic, checklist item, habit and library topic you have ticked, grouped by where you ticked it."
          />
          {/* Summary beside the list on wide screens (sticky while the list scrolls), above it on phones. */}
          <div className="grid gap-6 lg:grid-cols-12">
            <aside
              data-nav
              aria-label="Summary"
              className="grid gap-4 self-start sm:grid-cols-2 lg:sticky lg:top-24 lg:col-span-4 lg:col-start-9 lg:row-start-1"
            >
              <Stat label="Plan topics" value={plan.done} max={plan.total} note={planName(plan.id)} href={planHref(plan)} />
              <Stat
                label="Checklist"
                value={checklist.done.length}
                max={checklist.total}
                note={track === "a" ? "Track A proof of work" : "Track B first steps"}
                href={pageHref("ready", track)}
              />
              <Stat label="Habits" value={data.habits.done.length} max={data.habits.total} note="Ways to multiply your work" href={planHref(data.plans[0])} />
              <Stat label="Library topics" value={libraryCount} note="roadmap.sh topics ticked" href={pageHref("library", "roadmaps")} />
            </aside>
            <div className="lg:col-span-8 lg:col-start-1 lg:row-start-1">{anything ? <DoneLists data={data} /> : <Empty />}</div>
          </div>
        </section>
      </div>
      <NextPage to="plan" title="Back to your plan" note="Pick up where you left off, one month or stage at a time." />
    </>
  );
}

/** A plan's link: its first unfinished step, or its first step. */
function planHref(p: PlanDone) {
  const step = p.steps.find((s) => s.done < s.total) ?? p.steps[0];
  const r = step.route;
  return r.track === "a" ? pageHref("plan", "a", r.option, `m${r.month}`) : pageHref("plan", "b", `s${r.stage}`);
}

function Stat({ label, value, max, note, href }: { label: string; value: number; max?: number; note: string; href: string }) {
  const pct = max ? Math.round((value / max) * 100) : null;
  return (
    <a
      href={href}
      className="group flex flex-col rounded-card border border-edge bg-card p-5 shadow-1 transition-[border-color,translate] duration-300 hover:-translate-y-0.5 hover:border-line-strong motion-reduce:hover:translate-y-0"
    >
      <span className="font-mono text-label font-normal text-ink-3">{label}</span>
      <span className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-display-m tabular-nums text-ink">{value}</span>
        {max !== undefined && <span className="font-mono text-label tabular-nums text-ink-3">/ {max}</span>}
      </span>
      {pct !== null && (
        <span
          role="progressbar"
          aria-label={`${label}: ${value} of ${max}`}
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
          className="mt-4 block h-1.5 overflow-hidden rounded-full bg-line"
        >
          <span className="block h-full rounded-full bg-accent transition-[width] duration-700 ease-silk" style={{ width: `${pct}%` }} />
        </span>
      )}
      <span className="text-pretty mt-3 text-sm text-ink-2 group-hover:text-ink">{note}</span>
    </a>
  );
}

/* ───────── Share my progress ───────── */

function ShareProgress({ data, plan, openAtStart }: { data: Progress; plan: PlanDone; openAtStart: boolean }) {
  const [open, setOpen] = useState(openAtStart);
  const [name, setName] = useState(readName);
  const [img, setImg] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [status, setStatus] = useState("");
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const panelId = useId();
  const nameId = useId();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (openAtStart) ref.current?.scrollIntoView({ block: "start" });
  }, [openAtStart]);

  const track = planTrack(plan.id);
  const card: ProgressCard = useMemo(
    () => ({
      name,
      track: planName(plan.id),
      done: plan.done,
      total: plan.total,
      steps: plan.steps.map((s) => ({ short: s.label.replace(/^Month /, "M").replace(/^Stage /, "S"), done: s.done, total: s.total })),
      checklist: { done: data.checklist[track].done.length, total: data.checklist[track].total },
      libraryTopics: data.library.reduce((n, r) => n + r.items.length, 0),
    }),
    [name, plan, data, track],
  );

  useEffect(() => {
    if (!open) return;
    let live = true;
    const c = (canvas.current ??= document.createElement("canvas"));
    drawProgressImage(c, card).then(() => {
      if (!live) return;
      setImg(c.toDataURL("image/png"));
      c.toBlob((b) => live && setBlob(b), "image/png");
    });
    return () => {
      live = false;
    };
  }, [open, card]);

  const saveName = (v: string) => {
    setName(v);
    try {
      if (v.trim()) localStorage.setItem(NAME_KEY, v);
      else localStorage.removeItem(NAME_KEY);
    } catch {
      /* storage blocked: the name lives for this visit */
    }
  };

  const post = `I've ticked ${plan.done} of ${plan.total} topics on my ${planName(plan.id).replace(" · ", ": ")} plan in the Design Engineer Field Guide. It's free and open for anyone bridging design and code.`;
  const file = blob ? new File([blob], "my-design-engineer-progress.png", { type: "image/png" }) : null;
  const canShareFile = !!file && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });

  const flash = (s: string) => {
    setStatus(s);
    window.setTimeout(() => setStatus(""), 3000);
  };
  const shareImage = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: "My progress", text: `${post} ${SITE_URL}` });
    } catch {
      /* dismissed */
    }
  };
  const copyPost = async () => {
    try {
      await navigator.clipboard.writeText(`${post} ${SITE_URL}`);
      flash("Post text copied");
    } catch {
      flash("Could not copy");
    }
  };

  return (
    <section ref={ref} aria-labelledby="share-progress-title" className="mt-6 scroll-mt-36 overflow-hidden rounded-card border border-edge bg-card shadow-1">
      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="font-mono text-label font-normal text-accent-ink">Share my progress</p>
          <h2 id="share-progress-title" className="font-display text-display-m text-balance mt-3 text-ink">
            Every topic you tick is worth celebrating.
          </h2>
          <p className="text-pretty mt-3 max-w-[56ch] text-ink-2">
            Make a card with your name and progress, then post it. It might be the nudge someone else needs to start.
          </p>
        </div>
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)} className={`${actionClass("primary")} shrink-0`}>
          <Roll>{open ? "Hide share card" : "Share my progress"}</Roll>
        </button>
      </div>

      <div id={panelId} hidden={!open} className="border-t border-line p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label htmlFor={nameId} className="font-mono text-label font-normal text-ink-3">
              Your name, as it should appear
            </label>
            <input
              id={nameId}
              type="text"
              autoComplete="name"
              maxLength={40}
              value={name}
              onChange={(e) => saveName(e.target.value)}
              placeholder="e.g. Alex Rivera"
              className="mt-3 block min-h-12 w-full rounded-s border border-edge bg-sunken px-4 text-ink placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink"
            />
            <p className="mt-3 text-sm text-ink-3">Optional. The image is made in your browser; your name is never sent anywhere.</p>

            <div className="mt-8 flex flex-wrap gap-3">
              {canShareFile && (
                <button type="button" onClick={shareImage} className={actionClass("primary")}>
                  <Roll>Share image</Roll>
                </button>
              )}
              {img && (
                <a href={img} download="my-design-engineer-progress.png" className={actionClass(canShareFile ? "secondary" : "primary")}>
                  <Roll>Download image</Roll>
                </a>
              )}
              <button type="button" onClick={copyPost} className={actionClass("secondary")}>
                <Roll>Copy post text</Roll>
              </button>
              <span role="status" className="self-center font-mono text-label text-accent-ink">
                {status}
              </span>
            </div>

            <p className="mt-8 font-mono text-label font-normal text-ink-3">Post it on</p>
            <ul aria-label="Post on" className="mt-3 flex flex-wrap gap-2">
              {shareTargets(post).map((t) => (
                <li key={t.label}>
                  <a
                    href={t.href}
                    {...(t.mail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                    className="group hit inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-mono text-label font-normal text-ink-2 shadow-[inset_0_0_0_1px_var(--line-strong)] transition-[color,box-shadow] duration-300 hover:text-ink hover:shadow-[inset_0_0_0_1px_var(--accent)]"
                  >
                    {t.label}
                    {!t.mail && (
                      <>
                        <ExternalGlyph className="text-ink-3 transition-colors duration-300 group-hover:text-accent-ink" />
                        <span className="sr-only"> (opens in new tab)</span>
                      </>
                    )}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-3">Download the image first, then attach it to your post.</p>
          </div>

          <figure className="lg:col-span-8">
            <div className="overflow-hidden rounded-s border border-edge bg-sunken" style={{ aspectRatio: `${IMAGE_W} / ${IMAGE_H}` }}>
              {img && (
                <img
                  src={img}
                  width={IMAGE_W}
                  height={IMAGE_H}
                  className="block h-auto w-full"
                  alt={`Share card: ${name.trim() ? `${name.trim()} is bridging design and code` : "Bridging design and code"}. ${plan.done} of ${plan.total} plan topics ticked on ${planName(plan.id)}, with a link to the Design Engineer Field Guide.`}
                />
              )}
            </div>
            <figcaption className="mt-3 font-mono text-label font-normal text-ink-3">Preview · 1200 × 630, sized for LinkedIn, X and Bluesky</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ───────── Completed lists ───────── */

const Tick = () => (
  <span aria-hidden className="mt-[0.2em] grid size-4 shrink-0 place-items-center rounded-full bg-accent text-[10px] leading-none text-on-accent">
    ✓
  </span>
);

function DoneList({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-ink-2">
          <Tick />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

function Group({ title, count, children }: { title: string; count: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-edge bg-card p-6 shadow-1 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
        <span className="font-mono text-label tabular-nums text-accent-ink">{count}</span>
      </div>
      {children}
    </div>
  );
}

function DoneLists({ data }: { data: Progress }) {
  const plans = data.plans.filter((p) => p.done > 0);
  const checks = (["a", "b"] as Track[]).filter((t) => data.checklist[t].done.length > 0);
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {plans.map((p) => (
        <Group key={p.id} title={`${planName(p.id)} plan`} count={`${p.done} / ${p.total} topics`}>
          {p.steps
            .filter((s) => s.done > 0)
            .map((s) => (
              <div key={s.label} className="mt-6">
                <h4 className="font-mono text-label font-normal text-ink-3">
                  {s.label} · {s.title} <span className="tabular-nums">{s.done === s.total ? "· ✓ done" : `· ${s.done}/${s.total}`}</span>
                </h4>
                <DoneList items={s.topics} />
              </div>
            ))}
        </Group>
      ))}
      {checks.map((t) => (
        <Group key={t} title={`Track ${t.toUpperCase()} checklist`} count={`${data.checklist[t].done.length} / ${data.checklist[t].total}`}>
          <DoneList items={data.checklist[t].done.map((i) => i.title)} />
        </Group>
      ))}
      {data.habits.done.length > 0 && (
        <Group title="Habits" count={`${data.habits.done.length} / ${data.habits.total}`}>
          <DoneList items={data.habits.done.map((i) => i.title)} />
        </Group>
      )}
      {data.library.map((r) => (
        <Group key={r.slug} title={`${r.title} topics`} count={`${r.items.length} ticked`}>
          <DoneList items={r.items} />
        </Group>
      ))}
    </div>
  );
}

function Empty() {
  return (
    <div className="rounded-card border border-dashed border-line-strong p-8 text-center sm:p-12">
      <p className="font-display text-display-m text-balance text-ink">Nothing ticked yet.</p>
      <p className="text-pretty mx-auto mt-3 max-w-[48ch] text-ink-2">
        Tick topics as you learn them in your plan and they will collect here. One topic is a fine place to start.
      </p>
      <div className="mt-8 flex justify-center">
        <ActionLink href={pageHref("plan")}>Open your plan</ActionLink>
      </div>
    </div>
  );
}
