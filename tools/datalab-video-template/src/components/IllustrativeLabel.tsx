import React from 'react';
import {AbsoluteFill} from 'remotion';
import {colors} from '../colors';
import {fonts} from '../fonts';

/** ≥14 px effective when previewed at 390 px layout width */
export const minLabelFontPx = (canvasWidth: number) =>
  Math.ceil((14 * canvasWidth) / 390);

export const IllustrativeLabel: React.FC<{canvasWidth: number}> = ({
  canvasWidth,
}) => {
  const fontSize = minLabelFontPx(canvasWidth);

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: Math.round(canvasWidth * 0.012),
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(7, 31, 61, 0.88)',
          borderTop: `2px solid ${colors.skyBlue}`,
          padding: `${Math.round(fontSize * 0.45)}px ${Math.round(fontSize * 1.2)}px`,
          borderRadius: 6,
        }}
      >
        <span
          style={{
            fontFamily: fonts.body,
            fontSize,
            fontWeight: 600,
            color: colors.white,
            letterSpacing: 0.3,
          }}
        >
          Simulación ilustrativa
        </span>
        <span
          style={{
            fontFamily: fonts.body,
            fontSize,
            fontWeight: 400,
            color: colors.lightCyan,
            marginLeft: Math.round(fontSize * 0.65),
          }}
        >
          / Illustrative simulation
        </span>
      </div>
    </AbsoluteFill>
  );
};