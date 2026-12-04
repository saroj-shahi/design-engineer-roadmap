import { Audio, Video } from "@remotion/media";
import type React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { c, font } from "./theme";
import vo from "./vo.json";

/** Frames from a scene's start to its narration line. */
export const NARRATION_DELAY = 6;

/** ElevenLabs voiceover for one scene (public/vo/<id>.mp3, made by scripts/narration.mjs). Silent until that file exists. */
export const Narration: React.FC<{ id: string }> = ({ id }) => {
  if (!(id in vo)) return null;
  return (
    <Sequence name={`Narration: ${id}`} from={NARRATION_DELAY} layout="none">
      <Audio src={staticFile(`vo/${id}.mp3`)} />
    </Sequence>
  );
};

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Background music (public/music.mp3, a 30 s seamless loop made by scripts/music.mjs), looped for the whole video.
 * It sits about 20 dB down under the narration and comes up in the pauses, with a fade in and out.
 */
export const Music: React.FC<{ windows: [number, number][] }> = ({
  windows,
}) => {
  const { durationInFrames } = useVideoConfig();
  // With `loop`, the volume callback's frame restarts on every repeat, so use the video's own frame.
  const f = useCurrentFrame();
  return (
    <Audio
      name="Music"
      src={staticFile("music.mp3")}
      loop
      volume={() => {
        const duck = Math.max(
          0,
          ...windows.map(([s, e]) =>
            interpolate(f, [s - 8, s, e, e + 12], [0, 1, 1, 0], clamp),
          ),
        );
        const fades = interpolate(
          f,
          [0, 20, durationInFrames - 50, durationInFrames - 2],
          [0, 1, 1, 0],
          clamp,
        );
        return fades * interpolate(duck, [0, 1], [0.24, 0.1]);
      }}
    />
  );
};

// Card that frames the screen capture: 86% of the frame, rounded like the site's cards.
const CARD = { w: 1652, h: 929, top: 44 };

const Backdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: c.desk,
      backgroundImage: `radial-gradient(1200px 600px at 50% -10%, rgba(255,147,181,0.10), transparent 70%)`,
    }}
  />
);

/** Section label, bottom-left inside the card. */
const Label: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: (1920 - CARD.w) / 2 + 28,
        top: CARD.top + CARD.h - 92,
        padding: "14px 22px",
        borderRadius: 999,
        border: `1px solid ${c.edge}`,
        backgroundColor: "rgba(28,22,35,0.92)",
        boxShadow: "0 12px 40px rgba(0,0,0,0.45)",
        fontFamily: font.mono,
        fontSize: 26,
        letterSpacing: "0.02em",
        color: c.accentInk,
        opacity: interpolate(frame, [6, 18], [0, 1], {
          ...clamp,
          easing: ease,
        }),
        translate: interpolate(frame, [6, 22], ["0px 18px", "0px 0px"], {
          ...clamp,
          easing: ease,
        }),
      }}
    >
      {text}
    </div>
  );
};

/** One voiceover line, shown as a subtitle under the card so the video works muted. */
const Subtitle: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: CARD.top + CARD.h + 26,
        textAlign: "center",
        fontFamily: font.sans,
        fontWeight: 500,
        fontSize: 38,
        color: c.ink,
        opacity: interpolate(
          frame,
          [4, 16, durationInFrames - 14, durationInFrames - 4],
          [0, 1, 1, 0],
          clamp,
        ),
      }}
    >
      {text}
    </div>
  );
};

type Zoom = {
  /** Zoom target as a percentage of the capture, e.g. "17% 84%". */
  origin: string;
  scale: number;
  /** Seconds into the shot: start zooming in, fully in, start zooming out, fully out. */
  keys: [number, number, number, number];
};

const Capture: React.FC<{
  trimBefore: number;
  playbackRate?: number;
  zoom?: Zoom;
}> = ({ trimBefore, playbackRate = 1, zoom }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const scale = zoom
    ? interpolate(
        frame,
        zoom.keys.map((s) => s * fps),
        [1, zoom.scale, zoom.scale, 1],
        { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) },
      )
    : interpolate(frame, [0, durationInFrames], [1, 1.035], clamp); // slow push-in
  return (
    <div
      style={{
        position: "absolute",
        left: (1920 - CARD.w) / 2,
        top: CARD.top,
        width: CARD.w,
        height: CARD.h,
        borderRadius: 22,
        overflow: "hidden",
        border: `1px solid ${c.edge}`,
        boxShadow:
          "0 30px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.02)",
        backgroundColor: c.card,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          scale: String(scale),
          transformOrigin: zoom?.origin ?? "50% 0%",
        }}
      >
        <Video
          src={staticFile("capture.mp4")}
          trimBefore={trimBefore}
          playbackRate={playbackRate}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
};

export type ShotProps = {
  /** Where the shot starts in capture.mp4, in seconds. */
  from: number;
  label: string;
  line: string;
  playbackRate?: number;
  zoom?: Zoom;
};

export const Shot: React.FC<ShotProps> = ({
  from,
  label,
  line,
  playbackRate,
  zoom,
}) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Backdrop />
      <Capture
        trimBefore={Math.round(from * fps)}
        playbackRate={playbackRate}
        zoom={zoom}
      />
      <Label text={label} />
      <Subtitle text={line} />
    </AbsoluteFill>
  );
};

/** 0:00 — the problem, stated before any footage. */
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line = (at: number) => ({
    opacity: interpolate(frame, [at * fps, at * fps + 14], [0, 1], {
      ...clamp,
      easing: ease,
    }),
    translate: interpolate(
      frame,
      [at * fps, at * fps + 20],
      ["0px 40px", "0px 0px"],
      { ...clamp, easing: ease },
    ),
  });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Backdrop />
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: font.mono,
            fontSize: 30,
            color: c.accentInk,
            letterSpacing: "0.12em",
            marginBottom: 40,
            ...line(0),
          }}
        >
          DESIGN × CODE
        </div>
        <div
          style={{
            fontFamily: font.display,
            fontWeight: 700,
            fontSize: 132,
            lineHeight: 1.04,
            letterSpacing: "-0.035em",
            color: c.ink,
          }}
        >
          <div style={line(0.25)}>
            Designers ship <span style={{ color: c.accent }}>mockups.</span>
          </div>
          <div style={line(1.1)}>
            Engineers ship <span style={{ color: c.accent }}>interfaces.</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Closing card over a dimmed, blurred last shot. */
export const EndCard: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = (at: number) => ({
    opacity: interpolate(frame, [at * fps, at * fps + 14], [0, 1], {
      ...clamp,
      easing: ease,
    }),
    translate: interpolate(
      frame,
      [at * fps, at * fps + 20],
      ["0px 30px", "0px 0px"],
      { ...clamp, easing: ease },
    ),
  });
  return (
    <AbsoluteFill style={{ backgroundColor: c.desk }}>
      <AbsoluteFill
        style={{ opacity: 0.28, filter: "blur(28px)", scale: "1.1" }}
      >
        <Video
          src={staticFile("capture.mp4")}
          trimBefore={Math.round(from * fps)}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <Img
          src={staticFile("logo.svg")}
          style={{ width: 132, height: 132, marginBottom: 44, ...rise(0.1) }}
        />
        <div
          style={{
            fontFamily: font.display,
            fontWeight: 700,
            fontSize: 112,
            letterSpacing: "-0.035em",
            lineHeight: 1,
            color: c.ink,
            ...rise(0.3),
          }}
        >
          Design Engineer Field Guide
        </div>
        <div
          style={{
            fontFamily: font.sans,
            fontSize: 44,
            color: c.ink2,
            marginTop: 30,
            ...rise(0.6),
          }}
        >
          Learn to ship what you{" "}
          <span style={{ color: c.accent }}>design.</span>
        </div>
        <div
          style={{
            marginTop: 64,
            padding: "18px 32px",
            borderRadius: 999,
            backgroundColor: c.accent,
            color: c.onAccent,
            fontFamily: font.mono,
            fontSize: 32,
            ...rise(1.0),
          }}
        >
          design-engineer-roadmap.vercel.app
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
