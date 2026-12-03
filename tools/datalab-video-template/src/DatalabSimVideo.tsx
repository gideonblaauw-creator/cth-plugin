import React from 'react';
import {AbsoluteFill} from 'remotion';
import {IllustrativeLabel} from './components/IllustrativeLabel';
import {LogoBadge} from './components/LogoBadge';
import {MapPass} from './components/MapPass';
import {TitleBand} from './components/TitleBand';
import {WaterOverlay} from './components/WaterOverlay';
import type {DatalabManifest} from './manifest';

export type SimLayout = 'hero' | 'vertical' | 'square';

const layoutSize = (layout: SimLayout) => {
  switch (layout) {
    case 'hero':
      return {width: 1920, height: 1080};
    case 'vertical':
      return {width: 1080, height: 1920};
    case 'square':
      return {width: 1080, height: 1080};
  }
};

export const DatalabSimVideo: React.FC<{
  manifest: DatalabManifest;
  layout: SimLayout;
}> = ({manifest, layout}) => {
  const size = layoutSize(layout);
  const compact = layout !== 'hero';

  return (
    <AbsoluteFill style={{width: size.width, height: size.height}}>
      <MapPass manifest={manifest} layout={size} />
      <WaterOverlay enabled={Boolean(manifest.waterOverlay)} />
      <TitleBand
        territoryNameEs={manifest.territoryNameEs}
        subtitleEs={manifest.subtitleEs}
        scenarioReadout={manifest.scenarioReadout}
        compact={compact}
      />
      <LogoBadge compact={compact} />
      <IllustrativeLabel canvasWidth={size.width} />
    </AbsoluteFill>
  );
};