import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {colors} from './colors';
import {fonts} from './fonts';
import {IllustrativeLabel} from './components/IllustrativeLabel';
import type {DatalabManifest} from './manifest';

export const DatalabEndCard: React.FC<{
  manifest: Pick<
    DatalabManifest,
    'territoryNameEn' | 'ctaText' | 'ctaUrl' | 'subtitleEn'
  >;
}> = ({manifest}) => (
  <AbsoluteFill
    style={{
      width: 1920,
      height: 1080,
      background: `linear-gradient(145deg, ${colors.deepBlue} 0%, ${colors.navyBand} 55%, #04101f 100%)`,
    }}
  >
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: 80,
        flexDirection: 'column',
        gap: 28,
      }}
    >
      <Img
        src={staticFile('datalab-logo-dark.png')}
        style={{width: 420, height: 'auto'}}
      />
      <div style={{textAlign: 'center', maxWidth: 1200}}>
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: 64,
            color: colors.white,
          }}
        >
          CleantechHUB Data Lab
        </div>
        <p
          style={{
            fontFamily: fonts.body,
            fontSize: 34,
            color: colors.skyBlue,
            margin: '16px 0 0',
            fontWeight: 600,
          }}
        >
          {manifest.subtitleEn}
        </p>
        <p
          style={{
            fontFamily: fonts.body,
            fontSize: 28,
            color: colors.lightCyan,
            margin: '12px 0 0',
          }}
        >
          {manifest.territoryNameEn}
        </p>
      </div>
      <div
        style={{
          marginTop: 12,
          backgroundColor: colors.cthGreen,
          borderRadius: 10,
          padding: '20px 56px',
          boxShadow: `0 0 0 3px ${colors.cthLime}`,
        }}
      >
        <span
          style={{
            fontFamily: fonts.display,
            fontSize: 46,
            color: colors.white,
            fontWeight: 700,
          }}
        >
          {manifest.ctaText}
        </span>
      </div>
      <p
        style={{
          fontFamily: fonts.body,
          fontSize: 22,
          color: colors.cthLime,
          margin: 0,
        }}
      >
        {manifest.ctaUrl.replace(/^https?:\/\//, '')}
      </p>
    </AbsoluteFill>
    <IllustrativeLabel canvasWidth={1920} />
  </AbsoluteFill>
);