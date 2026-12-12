import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../colors';

/** Optional 2D water shimmer (screen blend) — clipped by soft radial mask */
export const WaterOverlay: React.FC<{enabled: boolean}> = ({enabled}) => {
  const frame = useCurrentFrame();
  if (!enabled) {
    return null;
  }

  const shift = interpolate(frame % 90, [0, 45, 90], [0, 24, 0]);
  const opacity = 0.22 + 0.08 * Math.sin(frame / 15);

  return (
    <AbsoluteFill
      style={{
        mixBlendMode: 'screen',
        opacity,
        WebkitMaskImage:
          'radial-gradient(ellipse 72% 58% at 50% 62%, black 35%, transparent 78%)',
        maskImage:
          'radial-gradient(ellipse 72% 58% at 50% 62%, black 35%, transparent 78%)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(115deg, transparent 0%, ${colors.skyBlue}55 ${40 + shift}%, ${colors.lightCyan}88 ${55 + shift}%, transparent 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `repeating-linear-gradient(0deg, transparent, transparent 18px, ${colors.skyBlue}22 19px, transparent 22px)`,
          transform: `translateY(${shift}px)`,
        }}
      />
    </AbsoluteFill>
  );
};