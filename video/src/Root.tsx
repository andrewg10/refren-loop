import { Composition } from "remotion";
import { Promo } from "./Promo";
import { config } from "./config";

const [width, height] = config.size === "portrait" ? [1080, 1920] : [1920, 1080];
export const Root = () => (
  <Composition id="Promo" component={Promo} fps={config.fps} durationInFrames={config.scenes.end[1] * config.fps} width={width} height={height} />
);
