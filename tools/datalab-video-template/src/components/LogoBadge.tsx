import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

export const LogoBadge: React.FC<{compact?: boolean}> = ({compact = false}) => (
  <AbsoluteFill
    style={{
      justifyContent: 'flex-start',
      alignItems: 'flex-end',
      padding: compact ? 24 : 36,
      paddingTop: compact ? 160 : 200,
    }}
  >
    <Img
      src={staticFile('datalab-logo-dark.png')}
      style={{
        width: compact ? 220 : 280,
        height: 'auto',
        filter: 'drop-shadow(0 2px 12px rgba(0,0,0,0.45))',
      }}
    />
  </AbsoluteFill>
);