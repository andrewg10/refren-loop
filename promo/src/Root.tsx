import { Composition } from "remotion";
import { Promo } from "./Promo";
import { config } from "./config";

export const Root = () => (
  <Composition
    id="Promo"
    component={Promo}
    fps={config.fps}
    durationInFrames={config.seconds * config.fps}
    width={1080}
    height={1920}
    defaultProps={{ landscape: config.landscape }}
    calculateMetadata={({ props }) =>
      props.landscape ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 }}
  />
);
