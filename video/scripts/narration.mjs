// Generates the voiceover with the ElevenLabs CLI (signed in via its Keychain credential), one MP3 per scene, into public/vo/.
// Usage: npm run narration              (all lines)
//        npm run narration -- plan tick  (only these scenes)
// Optional: ELEVENLABS_VOICE_ID (default: Eric, "Smooth, Trustworthy"), ELEVENLABS_MODEL_ID, ELEVENLABS_CLI (path to the CLI binary).
// Writes src/vo.json with each clip's length so the video only plays lines that exist, and so they can be fitted to their scenes.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Scene ids match <Narration id="…"> in src/Composition.tsx. `max` is the scene length in seconds, minus a short lead-in.
const LINES = [
  { id: "hook", max: 2.8, text: "Designers ship mockups. Engineers ship interfaces." },
  { id: "start", max: 4.3, text: "Few people learn both, and that gap is where good products stall." },
  { id: "roles", max: 4.4, text: "The Design Engineer Field Guide maps the path between them." },
  { id: "tabs", max: 7.4, text: "Pick a role: Design Engineer, Meta-Designer, or AX Designer. Each one is a bridge." },
  { id: "plan", max: 11.3, text: "The Plan turns that choice into steps, month by month. Track A is for working designers. Track B is for people starting out." },
  { id: "tick", max: 3.1, text: "Tick a topic. It's saved in your browser." },
  { id: "library", max: 7.8, text: "The Library holds the reference: structured roadmaps, one step at a time." },
  { id: "progress", max: 6.4, text: "And the progress card turns your checklist into something you can share." },
  { id: "end", max: 4.3, text: "Design Engineer Field Guide. Learn to ship what you design." },
];

const root = join(dirname(fileURLToPath(import.meta.url)), ".."); // the video project folder
const cli = process.env.ELEVENLABS_CLI ? [process.env.ELEVENLABS_CLI] : ["npx", "-y", "@elevenlabs/cli"];
const voice = process.env.ELEVENLABS_VOICE_ID ?? "cjVigY5qzO86Huf0OWal";
const model = process.env.ELEVENLABS_MODEL_ID ?? "eleven_multilingual_v2";
const only = process.argv.slice(2);
const outDir = join(root, "public", "vo");
mkdirSync(outDir, { recursive: true });

const manifestPath = join(root, "src", "vo.json");
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
let tooLong = 0;

for (const [i, line] of LINES.entries()) {
  if (only.length && !only.includes(line.id)) continue;
  const args = [
    "text-to-speech", "convert",
    "--voice-id", voice,
    "--model-id", model,
    "--output-format", "mp3_44100_128",
    "--text", line.text,
    "--voice-settings", JSON.stringify({ stability: 0.5, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true }),
    "--seed", "7",
    "--format", "raw",
  ];
  // Neighbouring lines keep the intonation continuous across clips.
  if (LINES[i - 1]) args.push("--previous-text", LINES[i - 1].text);
  if (LINES[i + 1]) args.push("--next-text", LINES[i + 1].text);

  const audio = execFileSync(cli[0], [...cli.slice(1), ...args], { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "inherit"] });
  const file = join(outDir, `${line.id}.mp3`);
  writeFileSync(file, audio);
  const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim());
  if (!seconds) throw new Error(`${line.id}: the CLI did not return audio`);
  manifest[line.id] = Math.round(seconds * 100) / 100;
  // Save after each line, so a failure part-way keeps the clips already made.
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  const fit = seconds <= line.max ? "fits" : `TOO LONG by ${(seconds - line.max).toFixed(1)}s`;
  if (seconds > line.max) tooLong++;
  console.log(`${line.id.padEnd(9)} ${seconds.toFixed(2)}s / ${line.max}s  ${fit}`);
}

console.log(`Saved ${outDir} and ${manifestPath}${tooLong ? ` (${tooLong} line(s) too long for their scene)` : ""}`);
