import React from 'react';
import {Composition} from 'remotion';
import mompoxManifest from '../sample/mompox-manifest.json';
import {
  END_CARD_DURATION_S,
  FPS,
  HERO,
  MAP_DURATION_S,
  SQUARE,
  VERTICAL,
} from './constants';
import {DatalabEndCard} from './DatalabEndCard';
import {DatalabSimVideo} from './DatalabSimVideo';
import {defaultManifest, type DatalabManifest} from './manifest';

const manifest = {...defaultManifest, ...mompoxManifest} as DatalabManifest;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Hero"
      component={DatalabSimVideo}
      durationInFrames={MAP_DURATION_S * FPS}
      fps={FPS}
      width={HERO.width}
      height={HERO.height}
      defaultProps={{manifest, layout: 'hero' as const}}
    />
    <Composition
      id="Vertical"
      component={DatalabSimVideo}
      durationInFrames={MAP_DURATION_S * FPS}
      fps={FPS}
      width={VERTICAL.width}
      height={VERTICAL.height}
      defaultProps={{manifest, layout: 'vertical' as const}}
    />
    <Composition
      id="Square"
      component={DatalabSimVideo}
      durationInFrames={MAP_DURATION_S * FPS}
      fps={FPS}
      width={SQUARE.width}
      height={SQUARE.height}
      defaultProps={{manifest, layout: 'square' as const}}
    />
    <Composition
      id="EndCard"
      component={DatalabEndCard}
      durationInFrames={END_CARD_DURATION_S * FPS}
      fps={FPS}
      width={HERO.width}
      height={HERO.height}
      defaultProps={{manifest}}
    />
  </>
);