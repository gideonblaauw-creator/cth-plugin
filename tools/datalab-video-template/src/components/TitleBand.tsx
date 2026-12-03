import React from 'react';
import {AbsoluteFill} from 'remotion';
import {colors} from '../colors';
import {fonts} from '../fonts';
import type {DatalabManifest} from '../manifest';

type Props = Pick<
  DatalabManifest,
  'territoryNameEs' | 'subtitleEs' | 'scenarioReadout'
> & {compact?: boolean};

export const TitleBand: React.FC<Props> = ({
  territoryNameEs,
  subtitleEs,
  scenarioReadout,
  compact = false,
}) => (
  <AbsoluteFill style={{justifyContent: 'flex-start'}}>
    <div
      style={{
        width: '100%',
        backgroundColor: colors.navyBand,
        borderBottom: `4px solid ${colors.cthGreen}`,
        padding: compact ? '28px 32px 22px' : '36px 48px 28px',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 24,
      }}
    >
      <div>
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: compact ? 44 : 56,
            fontWeight: 700,
            color: colors.white,
            lineHeight: 1.05,
          }}
        >
          {territoryNameEs}
        </div>
        <p
          style={{
            fontFamily: fonts.body,
            fontSize: compact ? 24 : 28,
            fontWeight: 600,
            color: colors.skyBlue,
            margin: '10px 0 0',
          }}
        >
          {subtitleEs}
        </p>
      </div>
      <div
        style={{
          backgroundColor: colors.deepBlue,
          border: `2px solid ${colors.cthLime}`,
          borderRadius: 8,
          padding: compact ? '14px 22px' : '18px 28px',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontFamily: fonts.display,
            fontSize: compact ? 36 : 44,
            fontWeight: 700,
            color: colors.cthLime,
          }}
        >
          {scenarioReadout}
        </span>
      </div>
    </div>
  </AbsoluteFill>
);