import React from 'react';
import {
  Award,
  ClipboardCheck,
  GraduationCap,
  ListChecks,
  UserCheck,
} from 'lucide-react';
import { interpolate, useCurrentFrame } from 'remotion';
import { UnifiedClosingBillboard } from '../components/Billboards';
import { CUES, SCENES } from '../timeline';

export const Scene10Closing: React.FC = () => {
  const frame = useCurrentFrame();

  const sceneDissolve = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const milestones = [
    { label: 'Morning Attendance', cue: CUES.s10.chip1, icon: <UserCheck size={18} /> },
    { label: 'Daily Task Tracking', cue: CUES.s10.chip2, icon: <ListChecks size={18} /> },
    { label: 'Monthly Leaderboards', cue: CUES.s10.chip3, icon: <Award size={18} /> },
    { label: 'Weekly School Reports', cue: CUES.s10.chip4, icon: <GraduationCap size={18} /> },
    { label: 'Intern Turnover Docs', cue: CUES.s10.chip5, icon: <ClipboardCheck size={18} /> },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: sceneDissolve }}>
      <UnifiedClosingBillboard
        durationInFrames={SCENES.closing.durationInFrames}
        variant="obsidian"
        milestonePills={milestones}
        pillsExitFrame={362}
        taglineFrames={[375, 415, 463]}
        creditsFrame={485}
      />
    </div>
  );
};
