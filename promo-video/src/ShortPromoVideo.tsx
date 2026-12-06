import React from 'react';
import {
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  GraduationCap,
  RefreshCw,
  Sparkles,
  TrendingUp,
  UserCheck,
  Zap,
} from 'lucide-react';
import { COLORS, FONTS, GOLD_GRADIENT } from './theme';
import {
  ACTIVE_INTERNS,
  BASE_TABLE_TASKS,
  ISHI_SCHOOL_REPORT_ROWS,
  ISHI_TURNOVER_ROWS,
} from './data/demoData';
import { AppBentoCards, AppHeader, AppTaskTable } from './components/AppShell';
import { DomCursor } from './components/Stage';
import {
  ShortPromoOpeningBillboard,
  UnifiedClosingBillboard,
} from './components/Billboards';
import {
  SHORT_CUES,
  SHORT_PROMO_TOTAL_FRAMES,
  SHORT_SCENES,
  VO_DURATION_FRAMES,
  VO_START,
} from './shortPromoTimeline';

const StudioBackdrop: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const shift = Math.sin(frame * 0.015) * 18;

  return (
    <div
      data-stage-root="true"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#F6F3EC',
        color: '#111318',
        fontFamily: FONTS.sans,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: [
            `radial-gradient(circle 860px at ${24 + shift * 0.12}% 18%, rgba(255, 253, 248, 0.96), transparent 70%)`,
            `radial-gradient(circle 760px at ${78 - shift * 0.1}% 82%, rgba(229, 184, 92, 0.14), transparent 68%)`,
            'linear-gradient(to right, rgba(168, 124, 38, 0.075) 1px, transparent 1px)',
            'linear-gradient(to bottom, rgba(168, 124, 38, 0.075) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '100% 100%, 100% 100%, 48px 48px, 48px 48px',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 28,
          left: 44,
          right: 44,
          height: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          zIndex: 40,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            src={staticFile('alpha-logo.png')}
            alt="APG"
            style={{
              width: 24,
              height: 24,
              objectFit: 'contain',
              filter: 'drop-shadow(0 1px 2px rgba(17,19,24,0.35))',
            }}
          />
          <span
            style={{
              fontFamily: FONTS.tech,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: '#181A20',
            }}
          >
            ALPHA PREMIER GROUP • APG DPR
          </span>
        </div>

        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: '#8D6315',
            backgroundColor: 'rgba(229, 184, 92, 0.18)',
            border: '1px solid rgba(178, 132, 44, 0.35)',
            padding: '4px 12px',
            borderRadius: 999,
          }}
        >
          PRODUCT OVERVIEW
        </div>
      </div>

      {children}
    </div>
  );
};

function impactShake(frame: number, triggerFrame: number): number {
  const dt = frame - triggerFrame;
  if (dt < 0 || dt > 14) return 0;
  return Math.sin(dt * 1.9) * Math.exp(-dt * 0.25) * 9;
}

const ChaosToApgScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sayGoodbyeLocal = SHORT_CUES.sayGoodbye - SHORT_SCENES.chaosToApg.from;
  const laggyLocal = SHORT_CUES.laggyTabs - SHORT_SCENES.chaosToApg.from;
  const brokenLocal = SHORT_CUES.brokenTables - SHORT_SCENES.chaosToApg.from;
  const fridayLocal = SHORT_CUES.fridayAfternoons - SHORT_SCENES.chaosToApg.from;
  const whipLocal = SHORT_CUES.whipToApg - SHORT_SCENES.chaosToApg.from;

  const isApgActive = frame >= whipLocal;

  const whipProgress = spring({
    frame: Math.max(0, frame - whipLocal),
    fps,
    config: { damping: 16, stiffness: 135, mass: 0.9 },
  });

  const chaosOffsetX = isApgActive ? interpolate(whipProgress, [0, 1], [0, -1960]) : 0;
  const apgOffsetX = isApgActive ? interpolate(whipProgress, [0, 1], [1920, 0]) : 1920;

  const chaosEnterX = interpolate(
    spring({ frame, fps, config: { damping: 18, stiffness: 135 } }),
    [0, 1],
    [-64, 0]
  );
  const chaosFloatY = Math.sin(frame * 0.055) * 6;
  const chaosTilt = -2.0 + Math.sin(frame * 0.038) * 0.7;
  const chaosPushScale = interpolate(frame, [0, whipLocal], [0.965, 1.032], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const totalShake =
    impactShake(frame, laggyLocal) +
    impactShake(frame, brokenLocal) +
    impactShake(frame, fridayLocal);

  const lagHit = frame >= laggyLocal;
  const brokenHit = frame >= brokenLocal;
  const fridayHit = frame >= fridayLocal;

  const goodbyePop = spring({
    frame: Math.max(0, frame - sayGoodbyeLocal),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const fridayBannerPop = spring({
    frame: Math.max(0, frame - fridayLocal),
    fps,
    config: { damping: 14, stiffness: 165 },
  });

  const typedFull = 'Updating APG Main Website layouts... (stalled sync)';
  const typedLen = Math.min(typedFull.length, Math.max(12, Math.floor(frame * 0.34)));
  const liveTyped = typedFull.slice(0, typedLen);
  const caretOn = frame % 16 < 9;

  const tabStripShift = lagHit ? -Math.min(72, (frame - laggyLocal) * 1.4) : 0;
  const brokenJolt = brokenHit
    ? spring({
        frame: frame - brokenLocal,
        fps,
        config: { damping: 10, stiffness: 210 },
      }) * 12
    : 0;

  const apgExitX = interpolate(
    frame,
    [SHORT_SCENES.chaosToApg.durationInFrames - 12, SHORT_SCENES.chaosToApg.durationInFrames],
    [0, -1920],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const cursors = [
    { name: 'Ishi', color: '#3B82F6', x: 210 + Math.sin(frame * 0.14) * 52, y: 174 + Math.cos(frame * 0.09) * 12 },
    { name: 'Deign', color: '#10B981', x: 460 + Math.cos(frame * 0.12) * 44, y: 244 + Math.sin(frame * 0.11) * 10 },
    { name: 'Lorraine', color: '#F59E0B', x: 290 + Math.sin(frame * 0.18 + 1) * 58, y: 314 + Math.cos(frame * 0.1) * 12 },
    { name: 'Narciso', color: '#EC4899', x: 540 + Math.cos(frame * 0.16 + 2) * 46, y: 186 + Math.sin(frame * 0.13) * 14 },
  ];

  const workspacePush = interpolate(
    frame,
    [whipLocal, SHORT_SCENES.chaosToApg.durationInFrames],
    [0.975, 1.03],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const workspaceFloatY = Math.sin((frame - whipLocal) * 0.05) * 4;

  const bottleneckItems = [
    { label: '140+ laggy monthly tabs', active: lagHit, trigger: laggyLocal },
    { label: 'Broken merged table formatting', active: brokenHit, trigger: brokenLocal },
    { label: 'Friday report copy-paste marathons', active: fridayHit, trigger: fridayLocal },
  ];

  return (
    <StudioBackdrop>
      {chaosOffsetX > -1900 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translateX(${chaosOffsetX}px)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '72px 96px',
            gap: 64,
          }}
        >
          <div
            style={{
              width: 930,
              backgroundColor: '#FFFFFF',
              borderRadius: 24,
              border: fridayHit
                ? '2px solid #DC2626'
                : lagHit
                ? '2px solid #EA580C'
                : '1.5px solid rgba(17, 19, 24, 0.16)',
              boxShadow: lagHit
                ? '0 36px 84px rgba(220, 38, 38, 0.18), 0 18px 44px rgba(17, 19, 24, 0.14)'
                : '0 32px 72px rgba(17, 19, 24, 0.14)',
              padding: 26,
              transform: `translate(${chaosEnterX + totalShake}px, ${chaosFloatY}px) rotate(${chaosTilt}deg) scale(${chaosPushScale})`,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 14,
                borderBottom: '1px solid #E5E7EB',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileText size={20} color="#2563EB" />
                <span style={{ fontWeight: 800, fontSize: 16, color: '#111827' }}>
                  2026_APG_Daily_Progress_Report_SHARED.docx
                </span>
              </div>
              <div
                style={{
                  backgroundColor: lagHit ? '#FEE2E2' : '#FEF3C7',
                  color: lagHit ? '#B91C1C' : '#92400E',
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  fontWeight: 700,
                  padding: '5px 12px',
                  borderRadius: 999,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                }}
              >
                <RefreshCw
                  size={13}
                  style={{ transform: `rotate(${frame * 9}deg)` }}
                />
                {lagHit ? '24+ ACTIVE EDITORS • 14.2s LAG' : '24 EDITING SIMULTANEOUSLY...'}
              </div>
            </div>

            <div style={{ overflow: 'hidden', marginBottom: 16 }}>
              <div
                style={{
                  display: 'flex',
                  gap: 6,
                  transform: `translateX(${tabStripShift}px)`,
                  width: 'max-content',
                }}
              >
                {['Nov 27', 'Nov 26', 'Nov 25', 'Oct 30', 'Sep 18', 'Aug 12', 'Jul 04', 'Jun 19', '+148 Tabs...'].map(
                  (tab, idx) => (
                    <div
                      key={tab}
                      style={{
                        padding: '5px 11px',
                        borderRadius: 7,
                        fontSize: 12,
                        fontWeight: 700,
                        backgroundColor: idx <= 1 && lagHit ? '#FECACA' : '#F3F4F6',
                        color: idx <= 1 && lagHit ? '#991B1B' : '#4B5563',
                        border: idx === 0 ? '1.5px solid #EF4444' : '1px solid #E5E7EB',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tab}
                    </div>
                  )
                )}
              </div>
            </div>

            <div
              style={{
                borderRadius: 12,
                border: brokenHit ? '1.5px solid #FCA5A5' : '1px solid #E5E7EB',
                overflow: 'hidden',
                backgroundColor: '#FAFAFA',
              }}
            >
              {[
                {
                  intern: 'ISHI',
                  task: `${liveTyped}${caretOn ? '|' : ''}`,
                  broken: false,
                },
                {
                  intern: 'DEIGN',
                  task: brokenHit
                    ? '### MERGED ROW ERROR — cell split required'
                    : 'Formatting Nov 27 summary table...',
                  broken: brokenHit,
                },
                {
                  intern: 'LORRAINE',
                  task: 'Manual copy-paste weekly school summary...',
                  broken: false,
                },
                {
                  intern: 'NARCISO',
                  task: lagHit ? 'Waiting for Google Doc response (14.2s)...' : 'Uploading listings tally...',
                  broken: false,
                },
              ].map((row, idx) => (
                <div
                  key={row.intern}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '120px 1fr 110px',
                    padding: '12px 14px',
                    borderBottom: idx < 3 ? '1px solid #E5E7EB' : 'none',
                    backgroundColor: row.broken
                      ? '#FEF2F2'
                      : idx % 2 === 0
                      ? '#FFFFFF'
                      : '#F9FAFB',
                    alignItems: 'center',
                    gap: 12,
                    transform: idx === 1 ? `translateX(${brokenJolt}px)` : 'none',
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: 13, color: '#1F2937' }}>
                    {row.intern}
                  </span>
                  <span
                    style={{
                      fontSize: 13.5,
                      color: row.broken ? '#DC2626' : '#374151',
                      fontWeight: row.broken ? 800 : 500,
                    }}
                  >
                    {row.task}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontFamily: FONTS.mono,
                      color: row.broken ? '#DC2626' : '#9CA3AF',
                      textAlign: 'right',
                      fontWeight: row.broken ? 800 : 500,
                    }}
                  >
                    {row.broken ? 'ERR_SPLIT' : 'manual'}
                  </span>
                </div>
              ))}
            </div>

            {cursors.map((c) => (
              <div
                key={c.name}
                style={{
                  position: 'absolute',
                  left: c.x,
                  top: c.y,
                  pointerEvents: 'none',
                }}
              >
                <div style={{ width: 2.5, height: 22, backgroundColor: c.color }} />
                <div
                  style={{
                    backgroundColor: c.color,
                    color: '#FFFFFF',
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 5,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
                  }}
                >
                  {c.name}
                </div>
              </div>
            ))}

            {fridayHit && (
              <div
                style={{
                  marginTop: 14,
                  padding: '11px 16px',
                  borderRadius: 12,
                  backgroundColor: '#111318',
                  color: '#FCA5A5',
                  border: '1px solid rgba(248, 113, 113, 0.45)',
                  opacity: fridayBannerPop,
                  transform: `translateY(${interpolate(fridayBannerPop, [0, 1], [16, 0])}px)`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 13.5,
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={16} color="#F87171" />
                    FRIDAY 5:15 PM • Rewriting weekly reports by hand again
                  </span>
                  <span style={{ fontFamily: FONTS.mono, color: '#F7E192' }}>
                    +45 MIN WASTED
                  </span>
                </div>
                <div
                  style={{
                    height: 5,
                    borderRadius: 999,
                    backgroundColor: '#272932',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: '88%',
                      height: '100%',
                      background: 'linear-gradient(90deg, #EF4444, #F59E0B)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div
              style={{
                display: 'inline-flex',
                alignSelf: 'flex-start',
                padding: '6px 14px',
                borderRadius: 999,
                backgroundColor: '#111318',
                color: COLORS.gold,
                fontFamily: FONTS.mono,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.12em',
              }}
            >
              THE OLD BOTTLENECK
            </div>

            <div
              style={{
                fontFamily: FONTS.tech,
                fontSize: 48,
                fontWeight: 800,
                lineHeight: 1.12,
                color: '#111318',
                transform:
                  frame >= sayGoodbyeLocal
                    ? `translateY(${interpolate(goodbyePop, [0, 1], [18, 0])}px)`
                    : 'none',
                opacity: frame >= sayGoodbyeLocal ? Math.max(0.2, goodbyePop) : 1,
              }}
            >
              {frame >= sayGoodbyeLocal ? (
                <>
                  Say goodbye to <span style={{ color: '#A37010' }}>overcrowded docs.</span>
                </>
              ) : (
                <>
                  One shared doc. <span style={{ color: '#B91C1C' }}>20+ stalled interns.</span>
                </>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {bottleneckItems.map((item) => {
                const hitPop = item.active
                  ? spring({
                      frame: Math.max(0, frame - item.trigger),
                      fps,
                      config: { damping: 14, stiffness: 165 },
                    })
                  : 0;
                return (
                  <div
                    key={item.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 18px',
                      borderRadius: 14,
                      backgroundColor: item.active ? '#111318' : 'rgba(255,255,255,0.78)',
                      color: item.active ? '#FAF7F0' : '#4B5563',
                      border: item.active
                        ? `1.5px solid ${COLORS.gold}`
                        : '1px solid rgba(17,19,24,0.1)',
                      boxShadow: item.active ? '0 14px 30px rgba(17,19,24,0.16)' : 'none',
                      fontSize: 16,
                      fontWeight: 700,
                      transform: `translateX(${interpolate(hitPop, [0, 1], [0, 10])}px) scale(${interpolate(
                        hitPop,
                        [0, 1],
                        [1, 1.02]
                      )})`,
                    }}
                  >
                    <AlertTriangle
                      size={18}
                      color={item.active ? COLORS.gold : '#9CA3AF'}
                    />
                    {item.label}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {isApgActive && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate(${apgOffsetX + apgExitX}px, ${workspaceFloatY}px) scale(${workspacePush})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '74px 86px 46px',
          }}
        >
          <div
            style={{
              width: 1580,
              borderRadius: 24,
              overflow: 'hidden',
              backgroundColor: COLORS.obsidianBg,
              border: '2px solid rgba(229, 184, 92, 0.72)',
              boxShadow: '0 36px 96px rgba(17, 19, 24, 0.28)',
              transform: 'rotate(-0.6deg)',
            }}
          >
            <AppHeader selectedYear={2026} dateLabel="Nov 27, 2026" />
            <div style={{ padding: '18px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <AppBentoCards
                monthLabel="November 2026"
                listingsTotal={142}
                inquiriesTotal={86}
                topListerLabel="ISHI (28)"
                topInquirerLabel="LORRAINE (19)"
                activeInternCount={14}
              />
              <AppTaskTable tasks={BASE_TABLE_TASKS.slice(0, 4)} />
            </div>
          </div>
        </div>
      )}
    </StudioBackdrop>
  );
};

const AttendanceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterX = interpolate(
    spring({ frame, fps, config: { damping: 18, stiffness: 155 } }),
    [0, 1],
    [1920, 0]
  );
  const exitX = interpolate(
    frame,
    [SHORT_SCENES.attendance.durationInFrames - 10, SHORT_SCENES.attendance.durationInFrames],
    [0, -1920],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const selectClickLocal = SHORT_CUES.selectAllClick - SHORT_SCENES.attendance.from;
  const addClickLocal = SHORT_CUES.addTodayClick - SHORT_SCENES.attendance.from;

  const isAllSelected = frame >= selectClickLocal;
  const isAdded = frame >= addClickLocal;
  const presentCount = isAdded || isAllSelected ? 14 : 0;

  return (
    <StudioBackdrop>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${enterX + exitX}px)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '80px 104px',
          gap: 72,
        }}
      >
        <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div
            style={{
              display: 'inline-flex',
              alignSelf: 'flex-start',
              alignItems: 'center',
              gap: 10,
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: '#111318',
              color: COLORS.gold,
              fontFamily: FONTS.mono,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.14em',
            }}
          >
            <UserCheck size={16} />
            01 / ONE-CLICK ATTENDANCE
          </div>

          <div
            style={{
              fontFamily: FONTS.tech,
              fontSize: 54,
              fontWeight: 800,
              lineHeight: 1.1,
              color: '#111318',
            }}
          >
            Check in the whole team in <span style={{ color: '#A37010' }}>one click.</span>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignSelf: 'flex-start',
              alignItems: 'center',
              gap: 14,
              padding: '14px 24px',
              borderRadius: 16,
              backgroundColor: isAdded ? '#064E3B' : '#FFFFFF',
              color: isAdded ? '#6EE7B7' : '#111318',
              border: isAdded ? '1.5px solid #10B981' : '1.5px solid rgba(17,19,24,0.14)',
              boxShadow: '0 16px 36px rgba(17, 19, 24, 0.1)',
            }}
          >
            <span style={{ fontFamily: FONTS.tech, fontSize: 36, fontWeight: 800 }}>
              {presentCount} / 14
            </span>
            <span style={{ fontSize: 15, fontWeight: 700 }}>
              {isAdded ? 'Checked Into Today’s Roster' : 'Ready to Check In'}
            </span>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            backgroundColor: '#121318',
            borderRadius: 24,
            border: '2px solid rgba(229, 184, 92, 0.72)',
            boxShadow: '0 34px 86px rgba(17, 19, 24, 0.25)',
            padding: 28,
            transform: 'rotate(1.6deg)',
            color: '#F4F4F6',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 18,
              paddingBottom: 14,
              borderBottom: '1px solid rgba(229,184,92,0.22)',
            }}
          >
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.gold, letterSpacing: '0.14em' }}>
                ADD INTERN (PRESENT IN OFFICE)
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>
                November 27, 2026 • Active Roster
              </div>
            </div>

            <div
              data-target="short-select-all"
              style={{
                padding: '9px 18px',
                borderRadius: 10,
                backgroundColor: isAllSelected ? COLORS.gold : '#1E2028',
                color: isAllSelected ? '#111318' : COLORS.goldLight,
                fontSize: 13.5,
                fontWeight: 800,
                border: '1px solid rgba(229,184,92,0.55)',
              }}
            >
              {isAllSelected ? 'All 14 Selected ✓' : 'Select All (14)'}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
              marginBottom: 22,
            }}
          >
            {ACTIVE_INTERNS.slice(0, 8).map((intern, i) => {
              const checked = isAllSelected || i === 0;
              return (
                <div
                  key={intern.employee_no}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '11px 14px',
                    borderRadius: 12,
                    backgroundColor: checked ? 'rgba(229, 184, 92, 0.14)' : '#1B1C22',
                    border: checked
                      ? '1.5px solid rgba(229, 184, 92, 0.72)'
                      : '1px solid #2E303A',
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      background: checked ? GOLD_GRADIENT : 'transparent',
                      border: checked ? 'none' : '1.5px solid #525563',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {checked && <Check size={14} color="#111318" strokeWidth={3} />}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#FFFFFF' }}>
                      {intern.display_name}
                    </div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: '#A1A1AA',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {intern.role}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            data-target="short-add-today"
            style={{
              width: '100%',
              padding: '15px 22px',
              borderRadius: 14,
              background: isAdded
                ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                : GOLD_GRADIENT,
              color: isAdded ? '#FFFFFF' : '#111318',
              fontSize: 16,
              fontWeight: 800,
              textAlign: 'center',
              letterSpacing: '0.04em',
              boxShadow: isAdded
                ? '0 12px 32px rgba(16, 185, 129, 0.35)'
                : '0 12px 32px rgba(229, 184, 92, 0.3)',
            }}
          >
            {isAdded ? '✓ Added 14 Interns to Today’s List' : 'Add Selected to Today’s List'}
          </div>
        </div>
      </div>

      <DomCursor
        visible={frame >= 10 && frame < SHORT_SCENES.attendance.durationInFrames - 8}
        initialPos={[1180, 520]}
        steps={[
          {
            frame: selectClickLocal,
            target: 'short-select-all',
            click: true,
            glideFrames: 14,
            fallback: [1580, 326],
          },
          {
            frame: addClickLocal,
            target: 'short-add-today',
            click: true,
            glideFrames: 14,
            fallback: [1300, 748],
          },
        ]}
      />
    </StudioBackdrop>
  );
};

const ChecklistScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterX = interpolate(
    spring({ frame, fps, config: { damping: 18, stiffness: 155 } }),
    [0, 1],
    [1920, 0]
  );
  const exitX = interpolate(
    frame,
    [SHORT_SCENES.checklist.durationInFrames - 10, SHORT_SCENES.checklist.durationInFrames],
    [0, -1920],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const completeLocal = SHORT_CUES.autocompleteSync - SHORT_SCENES.checklist.from;
  const cascadeEndLocal = SHORT_CUES.checkCascadeEnd - SHORT_SCENES.checklist.from;
  const isCompleted = frame >= completeLocal;

  const items = [
    'Refine APG hero & gold nav alignment',
    'Responsive mobile drawer breakpoints',
    'Commercial space card layout sync',
    'Export production build check',
  ];

  const checkedCount = items.reduce((acc, _, idx) => {
    const itemFrame = completeLocal + idx * 4;
    return frame >= itemFrame ? acc + 1 : acc;
  }, 0);

  const barPct = (checkedCount / 4) * 100;

  return (
    <StudioBackdrop>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${enterX + exitX}px)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '80px 104px',
          gap: 72,
        }}
      >
        <div
          style={{
            width: 860,
            backgroundColor: '#121318',
            borderRadius: 24,
            border: isCompleted
              ? '2px solid rgba(16, 185, 129, 0.78)'
              : '2px solid rgba(229, 184, 92, 0.72)',
            boxShadow: '0 34px 86px rgba(17, 19, 24, 0.25)',
            padding: 30,
            transform: 'rotate(-1.5deg)',
            color: '#F4F4F6',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 18,
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              marginBottom: 20,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(229,184,92,0.16)',
                    color: COLORS.gold,
                    fontWeight: 800,
                    fontSize: 13,
                  }}
                >
                  ISHI • IT / MARKETING ASSOCIATE
                </span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: '#9CA3AF' }}>
                  09:00 AM – 05:00 PM
                </span>
              </div>
              <div style={{ fontSize: 21, fontWeight: 700, marginTop: 10, color: '#FFFFFF' }}>
                Updated APG Main Website UI layouts in Figma & code
              </div>
            </div>

            <div
              data-target="short-status-pill"
              style={{
                padding: '10px 18px',
                borderRadius: 999,
                backgroundColor: isCompleted ? 'rgba(6, 78, 59, 0.75)' : 'rgba(229, 184, 92, 0.16)',
                border: isCompleted
                  ? '1.5px solid #10B981'
                  : '1.5px solid rgba(229, 184, 92, 0.7)',
                color: isCompleted ? '#6EE7B7' : COLORS.goldLight,
                fontSize: 14,
                fontWeight: 800,
                whiteSpace: 'nowrap',
              }}
            >
              {isCompleted ? '✓ Completed' : 'In progress ▾'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {items.map((text, idx) => {
              const checked = frame >= completeLocal + idx * 4;
              return (
                <div
                  key={text}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '14px 18px',
                    borderRadius: 14,
                    backgroundColor: checked ? 'rgba(16, 185, 129, 0.14)' : '#1C1D24',
                    border: checked
                      ? '1.5px solid rgba(16, 185, 129, 0.55)'
                      : '1px solid #2E303C',
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      backgroundColor: checked ? '#10B981' : 'transparent',
                      border: checked ? 'none' : '2px solid #5B5E6D',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {checked && <Check size={15} color="#06291F" strokeWidth={3} />}
                  </div>
                  <span
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: checked ? '#A7F3D0' : '#E4E4E7',
                      textDecoration: checked ? 'line-through' : 'none',
                    }}
                  >
                    {text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div
            style={{
              display: 'inline-flex',
              alignSelf: 'flex-start',
              alignItems: 'center',
              gap: 10,
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: '#111318',
              color: COLORS.gold,
              fontFamily: FONTS.mono,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.14em',
            }}
          >
            <CheckCircle2 size={16} />
            02 / SMART SYNC CHECKLISTS
          </div>

          <div
            style={{
              fontFamily: FONTS.tech,
              fontSize: 50,
              fontWeight: 800,
              lineHeight: 1.12,
              color: '#111318',
            }}
          >
            Checklists that <span style={{ color: '#A37010' }}>autocomplete in sync.</span>
          </div>

          <div
            style={{
              padding: 20,
              borderRadius: 18,
              backgroundColor: '#FFFFFF',
              border: '1.5px solid rgba(17,19,24,0.12)',
              boxShadow: '0 16px 36px rgba(17,19,24,0.08)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 10,
                fontWeight: 800,
                fontSize: 15,
              }}
            >
              <span>SUB-TASK COMPLETION</span>
              <span style={{ color: frame >= cascadeEndLocal ? '#059669' : '#9F6F16' }}>
                {checkedCount} / 4 AUTO-SYNCED
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 12,
                borderRadius: 999,
                backgroundColor: '#EAE4D6',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${barPct}%`,
                  height: '100%',
                  background:
                    frame >= cascadeEndLocal
                      ? 'linear-gradient(90deg, #10B981, #059669)'
                      : GOLD_GRADIENT,
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <DomCursor
        visible={frame >= 14 && frame < SHORT_SCENES.checklist.durationInFrames - 8}
        initialPos={[640, 520]}
        steps={[
          {
            frame: completeLocal,
            target: 'short-status-pill',
            click: true,
            glideFrames: 24,
            fallback: [832, 355],
          },
        ]}
      />
    </StudioBackdrop>
  );
};

const LeaderboardsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterX = interpolate(
    spring({ frame, fps, config: { damping: 18, stiffness: 155 } }),
    [0, 1],
    [1920, 0]
  );
  const exitX = interpolate(
    frame,
    [SHORT_SCENES.leaderboards.durationInFrames - 10, SHORT_SCENES.leaderboards.durationInFrames],
    [0, -1920],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const surgeLocal = SHORT_CUES.leaderboardsSurge - SHORT_SCENES.leaderboards.from;
  const surgeT = interpolate(frame, [10, surgeLocal, surgeLocal + 24], [0, 0.38, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const listings = Math.round(interpolate(surgeT, [0, 1], [142, 186]));
  const inquiries = Math.round(interpolate(surgeT, [0, 1], [284, 342]));

  const listers = [
    { name: 'ISHI', val: Math.round(interpolate(surgeT, [0, 1], [28, 42])), pct: interpolate(surgeT, [0, 1], [70, 96]) },
    { name: 'DEIGN', val: 34, pct: 78 },
    { name: 'LORRAINE', val: 29, pct: 66 },
  ];

  const inquirers = [
    { name: 'LORRAINE', val: Math.round(interpolate(surgeT, [0, 1], [24, 38])), pct: interpolate(surgeT, [0, 1], [66, 94]) },
    { name: 'ISHI', val: Math.round(interpolate(surgeT, [0, 1], [19, 31])), pct: interpolate(surgeT, [0, 1], [54, 78]) },
    { name: 'NARCISO', val: 25, pct: 62 },
  ];

  return (
    <StudioBackdrop>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${enterX + exitX}px)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '74px 104px',
          gap: 32,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '7px 16px',
                borderRadius: 999,
                backgroundColor: '#111318',
                color: COLORS.gold,
                fontFamily: FONTS.mono,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.14em',
                marginBottom: 14,
              }}
            >
              <TrendingUp size={16} />
              03 / LIVE METRICS & LEADERBOARDS
            </div>
            <div style={{ fontFamily: FONTS.tech, fontSize: 52, fontWeight: 800, color: '#111318' }}>
              Monthly totals & rankings <span style={{ color: '#A37010' }}>update live.</span>
            </div>
          </div>

          <div
            style={{
              padding: '10px 20px',
              borderRadius: 12,
              backgroundColor: '#064E3B',
              color: '#6EE7B7',
              fontFamily: FONTS.mono,
              fontSize: 14,
              fontWeight: 700,
              border: '1px solid #10B981',
            }}
          >
            ● NOVEMBER 2026 REAL-TIME SYNC
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
          <div
            style={{
              backgroundColor: '#121318',
              borderRadius: 22,
              border: '2px solid rgba(229,184,92,0.68)',
              padding: '28px 32px',
              color: '#FFFFFF',
              boxShadow: '0 28px 68px rgba(17, 19, 24, 0.2)',
              transform: 'rotate(-0.8deg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 13, color: COLORS.gold, fontWeight: 800, letterSpacing: '0.12em' }}>
                  MONTHLY LISTINGS TOTAL
                </div>
                <div style={{ fontFamily: FONTS.tech, fontSize: 64, fontWeight: 800, marginTop: 4 }}>
                  {listings}
                </div>
              </div>
              <div
                style={{
                  padding: '10px 16px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(229,184,92,0.14)',
                  border: '1px solid rgba(229,184,92,0.45)',
                  color: COLORS.goldLight,
                  fontWeight: 800,
                  fontSize: 15,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Award size={18} color={COLORS.gold} />
                TOP LISTER: ISHI
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {listers.map((row, i) => (
                <div key={row.name} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span
                    style={{
                      width: 112,
                      whiteSpace: 'nowrap',
                      fontWeight: 800,
                      fontSize: 14,
                      color: i === 0 ? COLORS.gold : '#D4D4D8',
                    }}
                  >
                    #{i + 1} {row.name}
                  </span>
                  <div style={{ flex: 1, height: 14, borderRadius: 999, backgroundColor: '#23252F', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${row.pct}%`,
                        height: '100%',
                        background: i === 0 ? GOLD_GRADIENT : '#525563',
                        borderRadius: 999,
                      }}
                    />
                  </div>
                  <span style={{ width: 42, fontFamily: FONTS.mono, fontWeight: 700, textAlign: 'right' }}>
                    {row.val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#121318',
              borderRadius: 22,
              border: '2px solid rgba(229,184,92,0.68)',
              padding: '28px 32px',
              color: '#FFFFFF',
              boxShadow: '0 28px 68px rgba(17, 19, 24, 0.2)',
              transform: 'rotate(0.8deg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 13, color: COLORS.gold, fontWeight: 800, letterSpacing: '0.12em' }}>
                  MONTHLY INQUIRIES TOTAL
                </div>
                <div style={{ fontFamily: FONTS.tech, fontSize: 64, fontWeight: 800, marginTop: 4 }}>
                  {inquiries}
                </div>
              </div>
              <div
                style={{
                  padding: '10px 16px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(229,184,92,0.14)',
                  border: '1px solid rgba(229,184,92,0.45)',
                  color: COLORS.goldLight,
                  fontWeight: 800,
                  fontSize: 15,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Award size={18} color={COLORS.gold} />
                TOP INQUIRER: LORRAINE
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {inquirers.map((row, i) => (
                <div key={row.name} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ width: 112, whiteSpace: 'nowrap', fontWeight: 800, fontSize: 14, color: i === 0 ? COLORS.gold : '#D4D4D8' }}>
                    #{i + 1} {row.name}
                  </span>
                  <div style={{ flex: 1, height: 14, borderRadius: 999, backgroundColor: '#23252F', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${row.pct}%`,
                        height: '100%',
                        background: i === 0 ? GOLD_GRADIENT : '#525563',
                        borderRadius: 999,
                      }}
                    />
                  </div>
                  <span style={{ width: 42, fontFamily: FONTS.mono, fontWeight: 700, textAlign: 'right' }}>
                    {row.val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </StudioBackdrop>
  );
};

const ExportsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterX = interpolate(
    spring({ frame, fps, config: { damping: 18, stiffness: 155 } }),
    [0, 1],
    [1920, 0]
  );
  const exitX = interpolate(
    frame,
    [SHORT_SCENES.exports.durationInFrames - 10, SHORT_SCENES.exports.durationInFrames],
    [0, -1920],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const schoolLocal = SHORT_CUES.schoolReportCard - SHORT_SCENES.exports.from;
  const turnoverLocal = SHORT_CUES.turnoverCard - SHORT_SCENES.exports.from;
  const secondsLocal = SHORT_CUES.inSecondsBadge - SHORT_SCENES.exports.from;

  const schoolPop = spring({
    frame: Math.max(0, frame - schoolLocal),
    fps,
    config: { damping: 16, stiffness: 135 },
  });
  const turnoverPop = spring({
    frame: Math.max(0, frame - turnoverLocal),
    fps,
    config: { damping: 16, stiffness: 135 },
  });
  const toastPop = spring({
    frame: Math.max(0, frame - secondsLocal),
    fps,
    config: { damping: 15, stiffness: 145 },
  });

  return (
    <StudioBackdrop>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${enterX + exitX}px)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '74px 104px',
          gap: 28,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '7px 16px',
                borderRadius: 999,
                backgroundColor: '#111318',
                color: COLORS.gold,
                fontFamily: FONTS.mono,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.14em',
                marginBottom: 12,
              }}
            >
              <Download size={16} />
              04 / READY-TO-SIGN EXPORTS
            </div>
            <div style={{ fontFamily: FONTS.tech, fontSize: 50, fontWeight: 800, color: '#111318' }}>
              Word & PDF reports <span style={{ color: '#A37010' }}>generated in seconds.</span>
            </div>
          </div>

          <div
            style={{
              opacity: toastPop,
              transform: `scale(${interpolate(toastPop, [0, 1], [0.88, 1])})`,
              padding: '12px 22px',
              borderRadius: 14,
              backgroundColor: '#064E3B',
              color: '#6EE7B7',
              border: '1.5px solid #10B981',
              fontWeight: 800,
              fontSize: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: '0 16px 36px rgba(17, 19, 24, 0.16)',
            }}
          >
            <CheckCircle2 size={20} />
            EXPORTED DOCX & PDF READY
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 36 }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 22,
              border: '2px solid rgba(178, 132, 44, 0.45)',
              boxShadow: '0 30px 76px rgba(17, 19, 24, 0.16)',
              padding: 28,
              opacity: Math.max(0.35, schoolPop),
              transform: `rotate(-1.3deg) translateY(${interpolate(schoolPop, [0, 1], [24, 0])}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: '#111318',
                    color: COLORS.gold,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <GraduationCap size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 18, color: '#111318' }}>
                    Weekly School Report
                  </div>
                  <div style={{ fontSize: 13, color: '#6B7280' }}>
                    Kizziah Ishi C. De Guerto • Nov 23–27, 2026
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ padding: '6px 12px', borderRadius: 8, backgroundColor: '#1D4ED8', color: '#FFFFFF', fontWeight: 800, fontSize: 12 }}>
                  .DOCX
                </span>
                <span style={{ padding: '6px 12px', borderRadius: 8, backgroundColor: '#B91C1C', color: '#FFFFFF', fontWeight: 800, fontSize: 12 }}>
                  .PDF
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ISHI_SCHOOL_REPORT_ROWS.slice(0, 3).map((r) => (
                <div
                  key={r.date}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 10,
                    backgroundColor: '#F9F7F1',
                    border: '1px solid #E8DFC8',
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: '#9F6F16', marginBottom: 4 }}>
                    {r.day.toUpperCase()} • {r.date}
                  </div>
                  <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.4 }}>
                    {r.paragraph.slice(0, 128)}...
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 22,
              border: '2px solid rgba(178, 132, 44, 0.45)',
              boxShadow: '0 30px 76px rgba(17, 19, 24, 0.16)',
              padding: 28,
              opacity: Math.max(0.2, turnoverPop),
              transform: `rotate(1.3deg) translateY(${interpolate(turnoverPop, [0, 1], [28, 0])}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: '#111318',
                    color: COLORS.gold,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ClipboardCheck size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 18, color: '#111318' }}>
                    Intern Turnover Sheet
                  </div>
                  <div style={{ fontSize: 13, color: '#6B7280' }}>
                    Ready-to-Sign • Active Responsibilities & Links
                  </div>
                </div>
              </div>
              <span style={{ padding: '6px 12px', borderRadius: 8, backgroundColor: '#111318', color: COLORS.gold, fontWeight: 800, fontSize: 12 }}>
                SIGNED PDF
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ISHI_TURNOVER_ROWS.map((r) => (
                <div
                  key={r.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 145px',
                    gap: 12,
                    padding: '11px 14px',
                    borderRadius: 10,
                    backgroundColor: '#F9F7F1',
                    border: '1px solid #E8DFC8',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ fontSize: 13, color: '#1F2937' }}>
                    <strong style={{ color: '#111318' }}>{r.boldPrefix}</strong>
                    {r.restText.slice(0, 74)}...
                  </div>
                  <div
                    style={{
                      padding: '6px 10px',
                      borderRadius: 8,
                      backgroundColor: '#111318',
                      color: COLORS.goldLight,
                      fontSize: 12,
                      fontWeight: 700,
                      textAlign: 'center',
                    }}
                  >
                    → {r.turnoverTo}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </StudioBackdrop>
  );
};

const MomentumScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterX = interpolate(
    spring({ frame, fps, config: { damping: 18, stiffness: 155 } }),
    [0, 1],
    [1920, 0]
  );
  const fadeOut = interpolate(
    frame,
    [SHORT_SCENES.momentum.durationInFrames - 12, SHORT_SCENES.momentum.durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const speedLocal = SHORT_CUES.wordSpeed - SHORT_SCENES.momentum.from;
  const clarityLocal = SHORT_CUES.wordClarity - SHORT_SCENES.momentum.from;
  const momentumLocal = SHORT_CUES.wordMomentum - SHORT_SCENES.momentum.from;

  const p1 = spring({ frame: Math.max(0, frame - speedLocal), fps, config: { damping: 15, stiffness: 165 } });
  const p2 = spring({ frame: Math.max(0, frame - clarityLocal), fps, config: { damping: 15, stiffness: 165 } });
  const p3 = spring({ frame: Math.max(0, frame - momentumLocal), fps, config: { damping: 15, stiffness: 155 } });

  const cards = [
    {
      label: 'BUILT FOR',
      title: 'SPEED',
      sub: 'One-click check-ins & live auto-complete',
      icon: <Zap size={28} color="#111318" />,
      pop: p1,
      accent: false,
    },
    {
      label: 'DESIGNED FOR',
      title: 'CLARITY',
      sub: 'Zero broken tables or buried tabs',
      icon: <Sparkles size={28} color="#111318" />,
      pop: p2,
      accent: false,
    },
    {
      label: 'ENGINEERED FOR',
      title: 'REAL MOMENTUM',
      sub: 'Ready-to-sign Word & PDF exports every week',
      icon: <Clock size={28} color="#111318" />,
      pop: p3,
      accent: true,
    },
  ];

  return (
    <StudioBackdrop>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: fadeOut,
          transform: `translateX(${enterX}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 104px',
          gap: 38,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: '0.28em',
            color: '#9C6F19',
          }}
        >
          WHY ALPHA PREMIER TEAMS SWITCHED
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, width: '100%' }}>
          {cards.map((c) => (
            <div
              key={c.title}
              style={{
                padding: '38px 32px',
                borderRadius: 24,
                backgroundColor: c.accent ? '#111318' : '#FFFFFF',
                color: c.accent ? '#FAF7F0' : '#111318',
                border: c.accent
                  ? '2px solid rgba(229, 184, 92, 0.85)'
                  : '1.5px solid rgba(17, 19, 24, 0.14)',
                boxShadow: c.accent
                  ? '0 30px 76px rgba(17, 19, 24, 0.25)'
                  : '0 22px 54px rgba(17, 19, 24, 0.1)',
                opacity: c.pop,
                transform: `translateY(${interpolate(c.pop, [0, 1], [28, 0])}px) scale(${interpolate(
                  c.pop,
                  [0, 1],
                  [0.92, 1]
                )})`,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: GOLD_GRADIENT,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {c.icon}
              </div>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: c.accent ? COLORS.gold : '#9C6F19',
                }}
              >
                {c.label}
              </div>
              <div
                style={{
                  fontFamily: FONTS.tech,
                  fontSize: 34,
                  fontWeight: 800,
                  color: c.accent ? COLORS.goldLight : '#111318',
                }}
              >
                {c.title}
              </div>
              <div
                style={{
                  fontSize: 16,
                  color: c.accent ? '#D4D4D8' : '#4B5563',
                  lineHeight: 1.45,
                }}
              >
                {c.sub}
              </div>
            </div>
          ))}
        </div>
      </div>
    </StudioBackdrop>
  );
};

export const ShortPromoVideo: React.FC = () => {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#FAF7F0' }}>
      <Sequence from={VO_START} durationInFrames={VO_DURATION_FRAMES}>
        <Audio src={staticFile('voiceover-short-promo.mp3')} volume={1} />
      </Sequence>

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
              102,
              1250,
              1278,
              SHORT_PROMO_TOTAL_FRAMES,
            ],
            [0, 0.28, 0.28, 0.13, 0.13, 0.26, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
        }
      />

      {[10, SHORT_CUES.whipToApg, SHORT_CUES.addTodayClick, SHORT_CUES.checkCascadeEnd, SHORT_CUES.inSecondsBadge, SHORT_CUES.closingBrandSpeak].map(
        (f) => (
          <Sequence key={`chime-${f}`} from={f} durationInFrames={30}>
            <Audio src={staticFile('sfx/chime.wav')} volume={0.34} />
          </Sequence>
        )
      )}

      {[SHORT_CUES.whipToApg, SHORT_CUES.attendanceEnter, SHORT_CUES.checklistEnter, SHORT_CUES.leaderboardsEnter, SHORT_CUES.exportsEnter, SHORT_CUES.momentumEnter, SHORT_CUES.closingEnter].map(
        (f) => (
          <Sequence key={`whoosh-${f}`} from={f} durationInFrames={14}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
          </Sequence>
        )
      )}

      {[SHORT_CUES.selectAllClick, SHORT_CUES.addTodayClick, SHORT_CUES.autocompleteSync].map((f) => (
        <Sequence key={`click-${f}`} from={f} durationInFrames={8}>
          <Audio src={staticFile('sfx/click.wav')} volume={0.42} />
        </Sequence>
      ))}

      <Sequence from={SHORT_SCENES.opening.from} durationInFrames={SHORT_SCENES.opening.durationInFrames}>
        <ShortPromoOpeningBillboard durationInFrames={SHORT_SCENES.opening.durationInFrames} />
      </Sequence>

      <Sequence from={SHORT_SCENES.chaosToApg.from} durationInFrames={SHORT_SCENES.chaosToApg.durationInFrames}>
        <ChaosToApgScene />
      </Sequence>

      <Sequence from={SHORT_SCENES.attendance.from} durationInFrames={SHORT_SCENES.attendance.durationInFrames}>
        <AttendanceScene />
      </Sequence>

      <Sequence from={SHORT_SCENES.checklist.from} durationInFrames={SHORT_SCENES.checklist.durationInFrames}>
        <ChecklistScene />
      </Sequence>

      <Sequence from={SHORT_SCENES.leaderboards.from} durationInFrames={SHORT_SCENES.leaderboards.durationInFrames}>
        <LeaderboardsScene />
      </Sequence>

      <Sequence from={SHORT_SCENES.exports.from} durationInFrames={SHORT_SCENES.exports.durationInFrames}>
        <ExportsScene />
      </Sequence>

      <Sequence from={SHORT_SCENES.momentum.from} durationInFrames={SHORT_SCENES.momentum.durationInFrames}>
        <MomentumScene />
      </Sequence>

      <Sequence from={SHORT_SCENES.closing.from} durationInFrames={SHORT_SCENES.closing.durationInFrames}>
        <UnifiedClosingBillboard
          durationInFrames={SHORT_SCENES.closing.durationInFrames}
          variant="editorial"
          taglineFrames={[68, 98, 140]}
          creditsFrame={148}
        />
      </Sequence>
    </div>
  );
};
