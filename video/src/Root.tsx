import { Composition } from "remotion";
import { LaunchVideo } from "./Composition";

// 1641 frames of scenes minus 8 cross-fades of 12 frames = 1545 frames (51.5 s at 30 fps).
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LaunchVideo"
        component={LaunchVideo}
        durationInFrames={1545}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
