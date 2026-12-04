// Generates the background music bed with the ElevenLabs CLI into public/music.mp3.
// The Music API needs a paid ElevenLabs plan, so this uses the sound-effects endpoint (free plan) to make a
// 30 s seamless loop; the video repeats it under the narration (see <Music> in src/scenes.tsx).
// Usage: npm run music   (ELEVENLABS_CLI: path to the CLI binary, if `npx @elevenlabs/cli` is not wanted)
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."); // the video project folder
const cli = process.env.ELEVENLABS_CLI ? [process.env.ELEVENLABS_CLI] : ["npx", "-y", "@elevenlabs/cli"];

const prompt =
  "Seamless background music loop for a modern tech product video: minimal ambient electronic at 96 BPM, warm soft analog synth pads, " +
  "a gentle pulsing bass, a muted plucked arpeggio and a light ticking hi-hat. Calm, focused, optimistic. Instrumental, no vocals, no heavy drums.";

const audio = execFileSync(
  cli[0],
  [
    ...cli.slice(1),
    "text-to-sound-effects",
    "convert",
    "--text",
    prompt,
    "--duration-seconds",
    "30",
    "--loop",
    "true",
    "--prompt-influence",
    "0.6",
    "--output-format",
    "mp3_44100_128",
    "--format",
    "raw",
  ],
  { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "inherit"] },
);
const file = join(root, "public", "music.mp3");
writeFileSync(file, audio);
const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim());
if (!seconds) throw new Error("The CLI did not return audio");
console.log(`Saved ${file} (${seconds.toFixed(1)}s)`);
