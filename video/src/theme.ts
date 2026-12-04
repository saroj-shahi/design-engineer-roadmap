import { loadFont as loadDisplay } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadSans } from "@remotion/google-fonts/DMSans";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";

// Plum Dusk tokens, copied from the site's src/index.css.
export const c = {
  desk: "#140f19",
  card: "#1c1623",
  surface: "#1a1421",
  edge: "#3a2f45",
  ink: "#efe8f4",
  ink2: "#cfc5d8",
  ink3: "#a99db4",
  accent: "#ff93b5",
  accentInk: "#ffa9c4",
  onAccent: "#140f19",
};

export const font = {
  display: loadDisplay("normal", {
    weights: ["600", "700"],
    subsets: ["latin"],
  }).fontFamily,
  sans: loadSans("normal", { weights: ["400", "500"], subsets: ["latin"] })
    .fontFamily,
  mono: loadMono("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};
