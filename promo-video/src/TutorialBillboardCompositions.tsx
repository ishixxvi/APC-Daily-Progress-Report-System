import React from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import { TutorialOpeningBillboard } from './components/Billboards';
import { PromoVideo } from './PromoVideo';
import { SCENES, TOTAL_FRAMES } from './timeline';

export const TUTORIAL_OPENING_FRAMES = 90;
export const TUTORIAL_TOTAL_FRAMES = TUTORIAL_OPENING_FRAMES + TOTAL_FRAMES;

export const TutorialOpeningClip: React.FC = () => {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#0A0B0E' }}>
      <Audio
        src={staticFile('sfx/bg-upbeat-corporate.wav')}
        loop
        volume={(f) =>
          interpolate(
            f,
            [0, 8, TUTORIAL_OPENING_FRAMES - 12, TUTORIAL_OPENING_FRAMES],
            [0, 0.26, 0.26, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
        }
      />
      <Sequence from={10} durationInFrames={30}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={76} durationInFrames={14}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.28} />
      </Sequence>
      <TutorialOpeningBillboard durationInFrames={TUTORIAL_OPENING_FRAMES} />
    </div>
  );
};

export const TutorialWalkthroughFull: React.FC = () => {
  const closingStart = TUTORIAL_OPENING_FRAMES + SCENES.closing.from;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#0A0B0E' }}>
      <Audio
        src={staticFile('sfx/bg-upbeat-corporate.wav')}
        loop
        volume={(f) =>
          interpolate(
            f,
            [
              0,
              8,
              84,
              110,
              closingStart,
              closingStart + 60,
              TUTORIAL_TOTAL_FRAMES - 50,
              TUTORIAL_TOTAL_FRAMES,
            ],
            [0, 0.26, 0.26, 0.13, 0.13, 0.24, 0.24, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
        }
      />

      <Sequence from={10} durationInFrames={30}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={78} durationInFrames={14}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.28} />
      </Sequence>

      <Sequence from={0} durationInFrames={TUTORIAL_OPENING_FRAMES}>
        <TutorialOpeningBillboard durationInFrames={TUTORIAL_OPENING_FRAMES} />
      </Sequence>

      <Sequence from={TUTORIAL_OPENING_FRAMES} durationInFrames={TOTAL_FRAMES}>
        <PromoVideo disableMusic />
      </Sequence>
    </div>
  );
};
