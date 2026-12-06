import React from 'react';
import { Composition } from 'remotion';
import { PromoVideo } from './PromoVideo';
import { ShortPromoVideo } from './ShortPromoVideo';
import { SHORT_PROMO_TOTAL_FRAMES } from './shortPromoTimeline';
import {
  TUTORIAL_OPENING_FRAMES,
  TUTORIAL_TOTAL_FRAMES,
  TutorialOpeningClip,
  TutorialWalkthroughFull,
} from './TutorialBillboardCompositions';
import { FPS, TOTAL_FRAMES } from './timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="APGShortPromo"
        component={ShortPromoVideo}
        durationInFrames={SHORT_PROMO_TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="APGTutorialWalkthrough"
        component={TutorialWalkthroughFull}
        durationInFrames={TUTORIAL_TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="APGTutorialOpening"
        component={TutorialOpeningClip}
        durationInFrames={TUTORIAL_OPENING_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="APGDailyProgressPromo"
        component={PromoVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
