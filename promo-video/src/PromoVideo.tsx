import React from 'react';
import { Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { SCENES, TOTAL_FRAMES } from './timeline';
import { ChapterBadge, SceneTransition } from './components/Stage';
import { SoundLayer } from './components/SoundLayer';
import { Scene01Hook } from './scenes/Scene01Hook';
import { Scene02Calendar } from './scenes/Scene02Calendar';
import { Scene03SummaryCards } from './scenes/Scene03SummaryCards';
import { Scene04Attendance } from './scenes/Scene04Attendance';
import { Scene05TaskLogging } from './scenes/Scene05TaskLogging';
import { Scene06ManageInterns } from './scenes/Scene06ManageInterns';
import { Scene07DownloadReport } from './scenes/Scene07DownloadReport';
import { Scene08WeeklySchoolReport } from './scenes/Scene08WeeklySchoolReport';
import { Scene09InternTurnover } from './scenes/Scene09InternTurnover';
import { Scene10Closing } from './scenes/Scene10Closing';

const SCENE_LIST = [
  { ...SCENES.hook, Component: Scene01Hook, overlapTail: 12 },
  { ...SCENES.calendar, Component: Scene02Calendar, overlapTail: 12 },
  { ...SCENES.summary, Component: Scene03SummaryCards, overlapTail: 12 },
  { ...SCENES.attendance, Component: Scene04Attendance, overlapTail: 12 },
  { ...SCENES.taskLogging, Component: Scene05TaskLogging, overlapTail: 12 },
  { ...SCENES.manageInterns, Component: Scene06ManageInterns, overlapTail: 12 },
  { ...SCENES.downloadReport, Component: Scene07DownloadReport, overlapTail: 12 },
  { ...SCENES.weeklySchoolReport, Component: Scene08WeeklySchoolReport, overlapTail: 12 },
  { ...SCENES.internTurnover, Component: Scene09InternTurnover, overlapTail: 18 },
  { ...SCENES.closing, Component: Scene10Closing, overlapTail: 0 },
];

export const PromoVideo: React.FC<{ disableMusic?: boolean }> = ({
  disableMusic = false,
}) => {
  const frame = useCurrentFrame();

  const currentScene =
    SCENE_LIST.find((s) => frame >= s.from && frame < s.from + s.durationInFrames) ||
    SCENE_LIST[SCENE_LIST.length - 1];

  const isClosingFinale = frame >= SCENES.closing.from;
  const badgeOpacity = interpolate(
    frame,
    [SCENES.closing.from - 14, SCENES.closing.from],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#0B0B0C' }}>
      <Audio src={staticFile('promo-voiceover.mp3')} volume={1} />
      <SoundLayer includeMusic={!disableMusic} />

      {SCENE_LIST.map(({ id, from, durationInFrames, overlapTail, Component }) => (
        <Sequence key={id} from={from} durationInFrames={durationInFrames + overlapTail}>
          <SceneTransition
            durationInFrames={durationInFrames + overlapTail}
            isFirst={id === 'hook'}
            isLast={id === 'closing'}
          >
            <Component />
          </SceneTransition>
        </Sequence>
      ))}

      {!isClosingFinale && (
        <div style={{ opacity: badgeOpacity }}>
          <ChapterBadge
            step={currentScene.step}
            label={currentScene.label}
            progress={frame / TOTAL_FRAMES}
          />
        </div>
      )}
    </div>
  );
};
