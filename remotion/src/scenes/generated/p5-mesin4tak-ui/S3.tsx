import React from 'react';
import {
  StoryboardHudProvider,
  TelemetryProvider,
  SceneTransition,
  BlueprintStage,
  CameraRig,
  Ground,
  CylinderSection,
  HudLayout,
  HudZone,
  Hud,
  useDriver
} from '../../../kit';

export interface Scene_S3Props {
  telemetry?: boolean;
  hudData?: any[];
}

const Scene_S3Inner: React.FC<{ telemetry: boolean }> = ({ telemetry }) => {
  const driver = useDriver({
    name: 'crank_angle',
    from: 0,
    to: 720,
    unit: '°',
    startSec: 0,
    durationSec: 19.35,
    curve: 'linear'
  });

  return (
    <SceneTransition variant="fade" durationSec={0.25} palette="blueprint-navy">
      <BlueprintStage
        palette="blueprint-navy"
        telemetry={telemetry}
        hud={
          <HudLayout palette="blueprint-navy">
            <HudZone zone="callout" palette="blueprint-navy">
              <Hud id="S3_H1" driver={driver} palette="blueprint-navy" />
              <Hud id="S3_H2" driver={driver} palette="blueprint-navy" />
            </HudZone>
          </HudLayout>
        }
      >
        <Ground size={36} divisions={36} y={-0.55} />
        <CylinderSection
          entityId="cylinder_section"
          view="section"
          crankAngleDeg={driver.value}
          position={[0, 0.35, 0]}
          palette="blueprint-navy"
        />
        <CameraRig
          mode="frameEntities"
          framing="portrait-center"
          focusBox={{ center: [0, 1.35, 0], size: [1.55, 3.25, 0.95] }}
          padding={1.45}
          startAngleDeg={0}
          endAngleDeg={0}
          elevationDeg={2}
        />
      </BlueprintStage>
    </SceneTransition>
  );
};

export const Scene_S3: React.FC<Scene_S3Props> = ({
  telemetry = false,
  hudData = []
}) => (
  <TelemetryProvider enabled={telemetry}>
    <StoryboardHudProvider items={hudData}>
      <Scene_S3Inner telemetry={telemetry} />
    </StoryboardHudProvider>
  </TelemetryProvider>
);