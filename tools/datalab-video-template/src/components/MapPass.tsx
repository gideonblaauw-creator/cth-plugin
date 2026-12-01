import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import type {DatalabManifest} from '../manifest';

type Layout = {width: number; height: number};

export const MapPass: React.FC<{
  manifest: Pick<DatalabManifest, 'inputClip'>;
  layout: Layout;
}> = ({manifest, layout}) => {
  const src = staticFile(
    manifest.inputClip.replace(/^\//, '').replace(/^sample\//, ''),
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#071F3D'}}>
      <OffthreadVideo
        src={src}
        style={{
          width: layout.width,
          height: layout.height,
          objectFit: 'cover',
          objectPosition: 'center',
        }}
        muted
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(7,31,61,0.15) 0%, transparent 22%, transparent 72%, rgba(7,31,61,0.35) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};