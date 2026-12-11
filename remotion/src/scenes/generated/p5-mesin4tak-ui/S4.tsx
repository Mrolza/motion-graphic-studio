import React from 'react';
import {
  StoryboardHudProvider,
  TelemetryProvider,
  SceneTransition,
  BlueprintStage,
  CameraRig,
  Ground,
  PistonCrankAssembly,
  MotionArrow,
  HudLayout,
  HudZone,
  Hud,
  useDriver,
} from '../../../kit';

export interface Scene_S4Props {
  telemetry?: boolean;
  hudData?: any[];
}

export const Scene_S4: React.FC<Scene_S4Props> = ({ telemetry = false, hudData = [] }) => (
  <TelemetryProvider enabled={telemetry}>
    <StoryboardHudProvider items={hudData}>
      <Scene_S4Inner telemetry={telemetry} />
    </StoryboardHudProvider>
  </TelemetryProvider>
);

const Scene_S4Inner: React.FC<{ telemetry: boolean }> = ({ telemetry }) => {
  const driver = useDriver({
    name: 'crank_angle',
    from: 0,
    to: 360,
    unit: '°',
    startSec: 0.03,
    durationSec: 4.19,
    curve: 'linear',
  });

  const angleRad = (driver.value * Math.PI) / 180;
  const pistonVelocity = -Math.sin(angleRad);

  // Arah panah gerak disesuaikan agar sesuai dengan pergerakan aktual piston di assembly
  const arrowVelocity: [number, number, number] = [
    Math.cos(angleRad) * 0.5,
    pistonVelocity * 2,
    0,
  ];

  return (
    <SceneTransition variant="fade" durationSec={0.25} palette="blueprint-navy">
      <BlueprintStage
        palette="blueprint-navy"
        telemetry={telemetry}
        hud={
          <HudLayout palette="blueprint-navy">
            <HudZone zone="callout" palette="blueprint-navy">
              <Hud id="S4_H1" driver={driver} palette="blueprint-navy" />
            </HudZone>
          </HudLayout>
        }
      >
        <Ground size={36} divisions={36} y={-0.55} />
        <PistonCrankAssembly
          entityId="piston_crank"
          crankAngleDeg={driver.value}
          position={[0, 0.45, 0]}
          cutaway
          palette="blueprint-navy"
        />
        <MotionArrow
          bindToPart="piston"
          velocity={arrowVelocity}
          palette="blueprint-navy"
        />
        <CameraRig
          mode="frameEntities"
          framing="portrait-center"
          focusBox={{ center: [0, 0.95, 0], size: [0.9, 1.8, 0.9] }}
          padding={1.1}
          elevationDeg={12}
        />
      </BlueprintStage>
    </SceneTransition>
  );
};