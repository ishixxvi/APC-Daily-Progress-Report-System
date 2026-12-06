import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { CUES } from '../timeline';
import { BASE_TABLE_TASKS } from '../data/demoData';
import { AppBentoCards, AppHeader, AppTaskTable } from '../components/AppShell';
import {
  BrowserWindow,
  computeCamera,
  CursorTargetStep,
  DomCursor,
  HeroPopOutCard,
  KineticSectionStinger,
  StageBackdrop,
} from '../components/Stage';

export const Scene03SummaryCards: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camera = computeCamera(frame, fps, [
    { frame: 0, scale: 1.06, x: 0, y: 0, rotateX: 1.8, rotateY: -1.8 },
    { frame: CUES.s3.showSummary, scale: 1.38, x: 430, y: 270, rotateX: 1.1, rotateY: -0.6 },
    { frame: CUES.s3.focusInquiries, scale: 1.40, x: 240, y: 270, rotateX: 1.0, rotateY: -0.4 },
    { frame: CUES.s3.focusTopLister, scale: 1.38, x: 340, y: 245, rotateX: 1.0, rotateY: -0.6 },
    { frame: CUES.s3.popOutEnter, scale: 1.04, x: 0, y: 0, rotateX: 1.6, rotateY: -1.6 },
  ]);

  const revealRoll = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 18, stiffness: 90 },
  });

  const stepProgress = interpolate(
    frame,
    [CUES.s3.tickUpStart, CUES.s3.tickUpEnd],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const ishiListings = Math.round(interpolate(stepProgress, [0, 1], [20, 28]));
  const ishiInquiries = Math.round(interpolate(stepProgress, [0, 1], [12, 19]));

  const baseListings = Math.round(interpolate(revealRoll, [0, 1], [118, 142]));
  const baseInquiries = Math.round(interpolate(revealRoll, [0, 1], [68, 86]));

  const totalListings =
    frame >= CUES.s3.popOutEnter ? 142 + ishiListings : baseListings;
  const totalInquiries =
    frame >= CUES.s3.popOutEnter ? 86 + ishiInquiries : baseInquiries;

  const ishiLeads = frame >= CUES.s3.tickUpStart + 45;
  const topLister = ishiLeads ? `ISHI (${ishiListings})` : 'DEIGN (24)';
  const topInquirer = ishiLeads ? `ISHI (${ishiInquiries})` : 'DEIGN (16)';

  const liveTasks = [
    ...BASE_TABLE_TASKS,
    {
      id: 'ishi-preview-1',
      person: 'ISHI',
      task: 'Look for listings and inquiries',
      time: '8:00 AM - 5:00 PM',
      listingsCount: ishiListings,
      inquiriesCount: ishiInquiries,
      isListingRow: true,
      status: 'In progress' as const,
    },
  ];

  const steps: CursorTargetStep[] = [
    { frame: CUES.s3.showSummary + 10, target: 'kpi-listings-card', click: false },
    { frame: CUES.s3.focusListings, target: 'kpi-listings-card', click: false, hoverGlow: true },
    { frame: CUES.s3.focusInquiries, target: 'kpi-inquiries-card', click: false, hoverGlow: true },
    { frame: CUES.s3.focusTopLister, target: 'kpi-top-lister', click: false, hoverGlow: true },
    { frame: CUES.s3.focusTopInquirer, target: 'kpi-top-inquirer', click: false, hoverGlow: true },
  ];

  return (
    <StageBackdrop>
      <BrowserWindow camera={camera}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <AppHeader selectedYear={2026} />
          <div style={{ padding: '16px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <AppBentoCards
              monthLabel="November 2026"
              listingsTotal={totalListings}
              inquiriesTotal={totalInquiries}
              topListerLabel={topLister}
              topInquirerLabel={topInquirer}
              highlightCard={
                frame < CUES.s3.focusInquiries
                  ? 'listings'
                  : frame < CUES.s3.focusTopLister
                    ? 'inquiries'
                    : 'both-kpi'
              }
              pulseLeaderboard={frame >= CUES.s3.focusTopLister}
            />
            <AppTaskTable tasks={liveTasks} />
          </div>
        </div>
      </BrowserWindow>

      <KineticSectionStinger step="03" title="Live Totals & Leaderboards" />
      <DomCursor steps={steps} visible={frame < CUES.s3.popOutEnter} initialPos={[640, 420]} />

      <HeroPopOutCard
        title="Real-Time Monthly Leaderboards"
        badge="LIVE AUTO-CALC"
        enterFrame={CUES.s3.popOutEnter}
        exitFrame={CUES.s3.popOutExit}
        width={840}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 14,
              backgroundColor: COLORS.surfaceBg,
              border: '1.5px solid rgba(229, 184, 92, 0.72)',
              padding: '18px 20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <div style={{ fontFamily: FONTS.tech, fontSize: 13, fontWeight: 800, color: '#FFFFFF' }}>
                  TOTAL LISTINGS
                </div>
                <div style={{ fontSize: 12, color: COLORS.textMuted }}>November 2026</div>
              </div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 36,
                  fontWeight: 800,
                  color: COLORS.gold,
                  backgroundColor: COLORS.cardBg,
                  border: '1px solid rgba(229, 184, 92, 0.5)',
                  padding: '6px 16px',
                  borderRadius: 12,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {totalListings}
              </div>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 999,
                backgroundColor: '#1E2028',
                overflow: 'hidden',
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  width: `${interpolate(stepProgress, [0, 1], [68, 92])}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #B98924, #E5B85C)',
                }}
              />
            </div>
            <div
              style={{
                paddingTop: 10,
                borderTop: `1px solid ${COLORS.border}`,
                fontSize: 13,
                fontWeight: 700,
                color: ishiLeads ? '#FFFFFF' : COLORS.textMuted,
              }}
            >
              TOP LISTER: <span style={{ color: COLORS.gold }}>{topLister}</span>
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 14,
              backgroundColor: COLORS.surfaceBg,
              border: '1.5px solid rgba(229, 184, 92, 0.72)',
              padding: '18px 20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <div style={{ fontFamily: FONTS.tech, fontSize: 13, fontWeight: 800, color: '#FFFFFF' }}>
                  TOTAL INQUIRIES
                </div>
                <div style={{ fontSize: 12, color: COLORS.textMuted }}>November 2026</div>
              </div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 36,
                  fontWeight: 800,
                  color: COLORS.gold,
                  backgroundColor: COLORS.cardBg,
                  border: '1px solid rgba(229, 184, 92, 0.5)',
                  padding: '6px 16px',
                  borderRadius: 12,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {totalInquiries}
              </div>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 999,
                backgroundColor: '#1E2028',
                overflow: 'hidden',
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  width: `${interpolate(stepProgress, [0, 1], [62, 88])}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #B98924, #E5B85C)',
                }}
              />
            </div>
            <div
              style={{
                paddingTop: 10,
                borderTop: `1px solid ${COLORS.border}`,
                fontSize: 13,
                fontWeight: 700,
                color: ishiLeads ? '#FFFFFF' : COLORS.textMuted,
              }}
            >
              TOP INQUIRER: <span style={{ color: COLORS.gold }}>{topInquirer}</span>
            </div>
          </div>
        </div>
      </HeroPopOutCard>
    </StageBackdrop>
  );
};
