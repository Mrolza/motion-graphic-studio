import React from 'react';
import { Composition } from 'remotion';
import { Scene_S1 as Comp_0 } from './p2-kereta/S1';
import { AssembledProject as Comp_1 } from './p2-kereta/Assembled';
import { Scene_S1 as Comp_2 } from './p2-mesin4tak/S1';
import { Scene_S2 as Comp_3 } from './p2-mesin4tak/S2';
import { Scene_S3 as Comp_4 } from './p2-mesin4tak/S3';
import { AssembledProject as Comp_5 } from './p2-mesin4tak/Assembled';
import { Scene_S1 as Comp_6 } from './p5-mesin4tak-ui/S1';
import { Scene_S2 as Comp_7 } from './p5-mesin4tak-ui/S2';
import { Scene_S3 as Comp_8 } from './p5-mesin4tak-ui/S3';
import { Scene_S4 as Comp_9 } from './p5-mesin4tak-ui/S4';

export const GENERATED_COMPOSITIONS: Record<string, { component: React.FC<any>; durationInFrames: number }> = {
  'gen-p2-kereta-S1': { component: Comp_0, durationInFrames: 144 },
  'gen-p2-kereta-assembled': { component: Comp_1, durationInFrames: 1036 },
  'gen-p2-mesin4tak-S1': { component: Comp_2, durationInFrames: 326 },
  'gen-p2-mesin4tak-S2': { component: Comp_3, durationInFrames: 321 },
  'gen-p2-mesin4tak-S3': { component: Comp_4, durationInFrames: 444 },
  'gen-p2-mesin4tak-assembled': { component: Comp_5, durationInFrames: 1437 },
  'gen-p5-mesin4tak-ui-S1': { component: Comp_6, durationInFrames: 135 },
  'gen-p5-mesin4tak-ui-S2': { component: Comp_7, durationInFrames: 148 },
  'gen-p5-mesin4tak-ui-S3': { component: Comp_8, durationInFrames: 581 },
  'gen-p5-mesin4tak-ui-S4': { component: Comp_9, durationInFrames: 127 },
};

export const GeneratedCompositions: React.FC = () => (
  <>
      <Composition id="gen-p2-kereta-S1" component={Comp_0} durationInFrames={144} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
      <Composition id="gen-p2-kereta-assembled" component={Comp_1} durationInFrames={1036} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
      <Composition id="gen-p2-mesin4tak-S1" component={Comp_2} durationInFrames={326} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
      <Composition id="gen-p2-mesin4tak-S2" component={Comp_3} durationInFrames={321} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
      <Composition id="gen-p2-mesin4tak-S3" component={Comp_4} durationInFrames={444} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
      <Composition id="gen-p2-mesin4tak-assembled" component={Comp_5} durationInFrames={1437} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
      <Composition id="gen-p5-mesin4tak-ui-S1" component={Comp_6} durationInFrames={135} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
      <Composition id="gen-p5-mesin4tak-ui-S2" component={Comp_7} durationInFrames={148} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
      <Composition id="gen-p5-mesin4tak-ui-S3" component={Comp_8} durationInFrames={581} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
      <Composition id="gen-p5-mesin4tak-ui-S4" component={Comp_9} durationInFrames={127} fps={30} width={720} height={1280} defaultProps={{ telemetry: false }} />
  </>
);
