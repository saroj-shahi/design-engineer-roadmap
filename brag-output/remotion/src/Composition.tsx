import { fade } from "@remotion/transitions/fade";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { useVideoConfig } from "remotion";
import {
  EndCard,
  Hook,
  Music,
  Narration,
  NARRATION_DELAY,
  Shot,
} from "./scenes";
import vo from "./vo.json";

// Shot start times (`from`) are seconds into public/capture.mp4, recorded by brag-output/blueprint/capture.mjs.
// Lines follow the voiceover script in the blueprint, spoken by the ElevenLabs narration (narration.mjs); the Plan subtitle shows its first sentence.
const T = 12; // cross-fade length in frames

// Scene lengths in seconds, in order. They set the cuts and tell the music when to duck under the narration.
// Keep Root.tsx's durationInFrames equal to the sum in frames minus 8 cross-fades of T.
export const SCENES = {
  hook: 3.4,
  start: 5.2,
  roles: 4.6,
  tabs: 7.6,
  plan: 11.5,
  tick: 3.3,
  library: 8,
  progress: 6.6,
  end: 4.5,
};

/** Frames where each narration line plays, on the video's clock. */
const narrationWindows = (fps: number): [number, number][] => {
  let start = 0;
  return Object.entries(SCENES).flatMap(([id, seconds], i) => {
    const sceneStart = start - i * T;
    start += Math.round(seconds * fps);
    const length = (vo as Record<string, number>)[id];
    if (!length) return [];
    const from = sceneStart + NARRATION_DELAY;
    return [[from, from + Math.round(length * fps)] as [number, number]];
  });
};

export const LaunchVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  const len = (id: keyof typeof SCENES) => Math.round(SCENES[id] * fps);
  const xfade = (
    <TransitionSeries.Transition
      presentation={fade()}
      timing={linearTiming({ durationInFrames: T })}
    />
  );
  return (
    <>
      <Music windows={narrationWindows(fps)} />
      <TransitionSeries name="Shots">
        <TransitionSeries.Sequence name="Hook" durationInFrames={len("hook")}>
          <Narration id="hook" />
          <Hook />
        </TransitionSeries.Sequence>
        {xfade}
        <TransitionSeries.Sequence name="Start" durationInFrames={len("start")}>
          <Narration id="start" />
          <Shot
            from={0.5}
            label="design-engineer-roadmap.vercel.app"
            line="Few people learn both, and that gap is where good products stall."
          />
        </TransitionSeries.Sequence>
        {xfade}
        <TransitionSeries.Sequence name="Roles" durationInFrames={len("roles")}>
          <Narration id="roles" />
          <Shot
            from={6.3}
            label="Roles"
            line="The Design Engineer Field Guide maps the path between them."
          />
        </TransitionSeries.Sequence>
        {xfade}
        <TransitionSeries.Sequence
          name="Role tabs"
          durationInFrames={len("tabs")}
        >
          <Narration id="tabs" />
          <Shot
            from={11.1}
            label="Design Engineer · Meta-Designer · AX Designer"
            line="Pick a role: Design Engineer, Meta-Designer, or AX Designer. Each one is a bridge."
          />
        </TransitionSeries.Sequence>
        {xfade}
        <TransitionSeries.Sequence name="Plan" durationInFrames={len("plan")}>
          <Narration id="plan" />
          <Shot
            from={19.2}
            playbackRate={1.2}
            label="Track A: working designers · Track B: starting out"
            line="The Plan turns that choice into steps, month by month."
          />
        </TransitionSeries.Sequence>
        {xfade}
        <TransitionSeries.Sequence
          name="Tick a topic"
          durationInFrames={len("tick")}
        >
          <Narration id="tick" />
          {/* The tick lands at 34.7 s in the capture; slowed so the zoom reads. */}
          <Shot
            from={33.6}
            playbackRate={0.6}
            label="Saved in your browser · no sign-up"
            line="Tick a topic. It's saved in your browser."
            zoom={{ origin: "17% 82%", scale: 1.6, keys: [0.3, 1.2, 2.4, 3.2] }}
          />
        </TransitionSeries.Sequence>
        {xfade}
        <TransitionSeries.Sequence
          name="Library"
          durationInFrames={len("library")}
        >
          <Narration id="library" />
          <Shot
            from={40.3}
            label="Library · roadmap.sh curricula"
            line="The Library holds the reference: structured roadmaps, one step at a time."
          />
        </TransitionSeries.Sequence>
        {xfade}
        <TransitionSeries.Sequence
          name="My progress"
          durationInFrames={len("progress")}
        >
          <Narration id="progress" />
          <Shot
            from={48.8}
            label="My progress"
            line="And the progress card turns your checklist into something you can share."
          />
        </TransitionSeries.Sequence>
        {xfade}
        <TransitionSeries.Sequence
          name="End card"
          durationInFrames={len("end")}
        >
          <Narration id="end" />
          <EndCard from={56} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </>
  );
};
