import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Download,
  FileText,
  GraduationCap,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { COLORS, FONTS, GOLD_BTN_GRADIENT, GOLD_GRADIENT } from '../theme';
import { CUES } from '../timeline';
import {
  BASE_TABLE_TASKS,
  ISHI_SCHOOL_REPORT_ROWS,
  ISHI_WHOLE_WEEK_SUMMARY,
} from '../data/demoData';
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

export const Scene08WeeklySchoolReport: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const modalOpenFrame = CUES.s8.openModal;
  const modalAge = Math.max(0, frame - modalOpenFrame);
  const modalPop = spring({
    frame: modalAge,
    fps,
    config: { damping: 18, stiffness: 125 },
  });

  const camera = computeCamera(frame, fps, [
    { frame: 0, scale: 1.05, x: 0, y: 0, rotateX: 1.8, rotateY: -1.8 },
    { frame: CUES.s8.clickSchoolBtn - 25, scale: 1.36, x: -480, y: 320, rotateX: 1.2, rotateY: 0.4 },
    { frame: CUES.s8.openModal, scale: 1.04, x: 0, y: 0, rotateX: 1.4, rotateY: -1.4 },
    { frame: CUES.s8.clickInternBox - 15, scale: 1.24, x: 260, y: 210, rotateX: 1.0, rotateY: -0.6 },
    { frame: CUES.s8.highlightSlimHeader - 10, scale: 1.18, x: 0, y: 155, rotateX: 1.0, rotateY: -0.6 },
    { frame: CUES.s8.clickStartDate - 15, scale: 1.08, x: 0, y: 25, rotateX: 1.0, rotateY: -0.5 },
    { frame: CUES.s8.focusDailyTab - 15, scale: 1.08, x: 0, y: 0, rotateX: 1.1, rotateY: -0.8 },
    { frame: CUES.s8.clickConvertBtn - 20, scale: 1.24, x: -200, y: 175, rotateX: 1.0, rotateY: 0.4 },
    { frame: CUES.s8.heroConvertPopEnter, scale: 1.04, x: 0, y: 0, rotateX: 1.4, rotateY: -1.4 },
    { frame: CUES.s8.clickResetBtn - 15, scale: 1.24, x: -240, y: 175, rotateX: 1.0, rotateY: 0.4 },
    { frame: CUES.s8.clickWeeklyTab - 15, scale: 1.12, x: 0, y: -30, rotateX: 1.0, rotateY: -0.6 },
    { frame: CUES.s8.clickDownloadBtns - 20, scale: 1.18, x: -160, y: -230, rotateX: 1.1, rotateY: 0.4 },
    { frame: CUES.s8.heroDocPreviewEnter, scale: 1.02, x: 0, y: 0, rotateX: 1.4, rotateY: -1.4 },
  ]);

  const showInternSearchDropdown =
    frame >= CUES.s8.clickInternBox && frame < CUES.s8.selectIshi;
  const showDatePicker =
    frame >= CUES.s8.clickStartDate && frame < CUES.s8.closeDatePicker;
  const isConvertedToParagraph =
    (frame >= CUES.s8.clickConvertBtn && frame < CUES.s8.clickResetBtn) ||
    frame >= CUES.s8.clickWeeklyTab;
  const reportMode: 'daily' | 'weekly' =
    frame >= CUES.s8.clickWeeklyTab ? 'weekly' : 'daily';
  const summarySuffix = ' Ready for university OJT supervisor verification.';
  const inlineTypeStart = CUES.s8.clickInlineBox + 8;
  const inlineTypeEnd = CUES.s8.clickInlineBox + 104;
  const inlineTypedLen =
    frame < inlineTypeStart
      ? 0
      : frame < inlineTypeEnd
      ? Math.min(
          summarySuffix.length,
          Math.floor(((frame - inlineTypeStart) / (inlineTypeEnd - inlineTypeStart)) * summarySuffix.length) + 1
        )
      : summarySuffix.length;
  const isInlineSummaryEditing =
    frame >= CUES.s8.clickInlineBox && frame < inlineTypeEnd + 10;
  const isInlineSummaryEdited = frame >= CUES.s8.clickInlineBox;
  const highlightSlimHeader =
    frame >= CUES.s8.highlightSlimHeader && frame < CUES.s8.clickStartDate;

  let tracedDayIdx = -1;
  if (frame >= CUES.s8.focusDailyTab + 15 && frame < CUES.s8.clickConvertBtn - 15) {
    const dt = frame - (CUES.s8.focusDailyTab + 15);
    tracedDayIdx = Math.min(4, Math.floor(dt / 65));
  }

  const summaryDisplay = isInlineSummaryEdited
    ? `${ISHI_WHOLE_WEEK_SUMMARY}${summarySuffix.slice(0, inlineTypedLen)}`
    : ISHI_WHOLE_WEEK_SUMMARY;

  const steps: CursorTargetStep[] = [
    { frame: CUES.s8.clickSchoolBtn, target: 'school-report-btn', click: true },
    { frame: CUES.s8.clickInternBox, target: 'sr-intern-trigger', click: true },
    { frame: CUES.s8.selectIshi, target: 'sr-intern-option-ISHI', click: true },
    { frame: CUES.s8.highlightSlimHeader + 10, target: 'sr-badge-name', hoverGlow: true },
    { frame: CUES.s8.highlightSlimHeader + 68, target: 'sr-badge-role', hoverGlow: true },
    { frame: CUES.s8.highlightSlimHeader + 125, target: 'sr-badge-id', hoverGlow: true },
    { frame: CUES.s8.highlightSlimHeader + 185, target: 'sr-badge-totals', hoverGlow: true },
    { frame: CUES.s8.clickStartDate, target: 'sr-start-date', click: true },
    { frame: CUES.s8.closeDatePicker, target: 'sr-date-27', click: true },
    { frame: CUES.s8.focusDailyTab, target: 'sr-tab-daily', hoverGlow: true },
    { frame: CUES.s8.focusDailyTab + 35, target: 'sr-day-row-0', hoverGlow: true },
    { frame: CUES.s8.focusDailyTab + 95, target: 'sr-day-row-1', hoverGlow: true },
    { frame: CUES.s8.focusDailyTab + 160, target: 'sr-day-row-2', hoverGlow: true },
    { frame: CUES.s8.focusDailyTab + 225, target: 'sr-day-row-3', hoverGlow: true },
    { frame: CUES.s8.focusDailyTab + 290, target: 'sr-day-row-4', hoverGlow: true },
    { frame: CUES.s8.clickConvertBtn, target: 'sr-convert-btn', click: true },
    { frame: CUES.s8.clickResetBtn, target: 'sr-reset-btn', click: true },
    { frame: CUES.s8.clickWeeklyTab, target: 'sr-tab-weekly', click: true },
    { frame: CUES.s8.clickInlineBox, target: 'sr-weekly-summary-box', click: true },
    { frame: CUES.s8.clickDownloadBtns, target: 'sr-download-word', click: true },
  ];

  const convertMorphP = interpolate(
    frame,
    [CUES.s8.heroConvertPopEnter + 20, CUES.s8.heroConvertPopEnter + 90],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <StageBackdrop>
      <BrowserWindow camera={camera}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
          <AppHeader selectedYear={2026} highlightButton="school" />
          <div style={{ padding: '14px 28px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <AppBentoCards />
            <AppTaskTable tasks={BASE_TABLE_TASKS} />
          </div>

          {frame >= modalOpenFrame && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 60,
                backgroundColor: 'rgba(0, 0, 0, 0.48)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 18,
              }}
            >
              <div
                style={{
                  width: 1120,
                  height: 810,
                  transform: `scale(${interpolate(modalPop, [0, 1], [0.94, 1])})`,
                  opacity: modalPop,
                  borderRadius: 16,
                  border: '1.5px solid rgba(229, 184, 92, 0.55)',
                  backgroundColor: COLORS.surfaceBg,
                  padding: 3,
                  boxShadow: '0 28px 72px rgba(0,0,0,0.9)',
                  display: 'flex',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    borderRadius: 13,
                    backgroundColor: COLORS.cardBg,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    style={{
                      height: 3,
                      background: 'linear-gradient(90deg, #8F6B13, #E5B85C, #8F6B13)',
                    }}
                  />

                  <div
                    style={{
                      padding: '10px 18px',
                      backgroundColor: COLORS.headerBar,
                      borderBottom: '1px solid rgba(229, 184, 92, 0.45)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 7,
                          background: GOLD_GRADIENT,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <GraduationCap size={14} color="#09090B" strokeWidth={2.3} />
                      </div>
                      <span
                        style={{
                          fontFamily: FONTS.tech,
                          fontSize: 12,
                          fontWeight: 700,
                          letterSpacing: '0.09em',
                          color: COLORS.gold,
                        }}
                      >
                        WEEKLY SCHOOL REPORT
                      </span>
                    </div>
                    <X size={16} color={COLORS.textMuted} />
                  </div>

                  <div
                    style={{
                      padding: '10px 16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      flex: 1,
                      overflow: 'visible',
                    }}
                  >
                    <div
                      style={{
                        position: 'relative',
                        zIndex: 35,
                        overflow: 'visible',
                        backgroundColor: COLORS.surfaceBg,
                        border: highlightSlimHeader
                          ? '1.5px solid rgba(229, 184, 92, 0.78)'
                          : `1px solid ${COLORS.border}`,
                        borderRadius: 12,
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                          <div
                            style={{
                              fontFamily: FONTS.tech,
                              fontSize: 9.5,
                              fontWeight: 700,
                              color: COLORS.textMuted,
                              textTransform: 'uppercase',
                              marginBottom: 3,
                            }}
                          >
                            Intern Name
                          </div>
                          <div
                            data-target="sr-intern-trigger"
                            style={{
                              height: 30,
                              borderRadius: 7,
                              border: showInternSearchDropdown
                                ? `1.5px solid ${COLORS.gold}`
                                : `1px solid ${COLORS.border}`,
                              backgroundColor: COLORS.cardBg,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              overflow: 'hidden',
                            }}
                          >
                            <span
                              style={{
                                padding: '0 10px',
                                fontSize: 12,
                                fontWeight: 700,
                                color: '#F4F4F6',
                              }}
                            >
                              ISHI
                            </span>
                            <div
                              style={{
                                height: '100%',
                                padding: '0 8px',
                                borderLeft: `1px solid ${COLORS.border}`,
                                backgroundColor: COLORS.cardAltBg,
                                display: 'flex',
                                alignItems: 'center',
                              }}
                            >
                              <ChevronDown size={13} color={COLORS.gold} />
                            </div>
                          </div>

                          {showInternSearchDropdown && (
                            <div
                              style={{
                                position: 'absolute',
                                left: 0,
                                right: 0,
                                top: '100%',
                                marginTop: 4,
                                borderRadius: 10,
                                border: '1.5px solid rgba(229, 184, 92, 0.55)',
                                backgroundColor: COLORS.cardBg,
                                boxShadow: '0 18px 40px rgba(0,0,0,0.85)',
                                padding: 6,
                                zIndex: 40,
                              }}
                            >
                              <div
                                data-target="sr-intern-option-ISHI"
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  padding: '7px 10px',
                                  borderRadius: 8,
                                  backgroundColor: 'rgba(229, 184, 92, 0.16)',
                                  border: '1px solid rgba(229, 184, 92, 0.5)',
                                }}
                              >
                                <div>
                                  <div style={{ fontSize: 12, fontWeight: 700, color: '#FFFFFF' }}>
                                    ISHI
                                  </div>
                                  <div style={{ fontSize: 10.5, color: COLORS.textMuted }}>
                                    Kizziah Ishi C. De Guerto
                                  </div>
                                </div>
                                <span
                                  style={{
                                    fontFamily: FONTS.mono,
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    color: COLORS.gold,
                                    backgroundColor: COLORS.surfaceBg,
                                    padding: '2px 7px',
                                    borderRadius: 6,
                                  }}
                                >
                                  APG-2026-104
                                </span>
                              </div>
                            </div>
                          )}
                        </div>

                        <div style={{ width: 175, position: 'relative' }}>
                          <div
                            style={{
                              fontFamily: FONTS.tech,
                              fontSize: 9.5,
                              fontWeight: 700,
                              color: COLORS.textMuted,
                              textTransform: 'uppercase',
                              marginBottom: 3,
                            }}
                          >
                            Start Date (Mon–Fri)
                          </div>
                          <div
                            data-target="sr-start-date"
                            style={{
                              height: 30,
                              borderRadius: 7,
                              border: showDatePicker
                                ? `1.5px solid ${COLORS.gold}`
                                : `1px solid ${COLORS.border}`,
                              backgroundColor: COLORS.cardBg,
                              padding: '0 9px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontFamily: FONTS.mono,
                              fontSize: 11,
                              fontWeight: 600,
                            }}
                          >
                            <span>Nov 23, 2026 (Mon)</span>
                            <Calendar size={12} color={COLORS.gold} />
                          </div>

                          {showDatePicker && (
                            <div
                              style={{
                                position: 'absolute',
                                left: 0,
                                top: '100%',
                                marginTop: 6,
                                width: 276,
                                borderRadius: 12,
                                border: '1.5px solid rgba(229, 184, 92, 0.75)',
                                backgroundColor: '#121318',
                                boxShadow: '0 22px 54px rgba(0,0,0,0.94)',
                                padding: 11,
                                zIndex: 60,
                              }}
                            >
                              <div
                                style={{
                                  fontFamily: FONTS.tech,
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  textAlign: 'center',
                                  marginBottom: 7,
                                }}
                              >
                                NOVEMBER <span style={{ color: COLORS.gold }}>2026</span>
                              </div>
                              <div
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns: 'repeat(7, 1fr)',
                                  gap: 3,
                                  marginBottom: 4,
                                  textAlign: 'center',
                                }}
                              >
                                {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((wd, wi) => (
                                  <div
                                    key={wd}
                                    style={{
                                      fontSize: 8.5,
                                      fontWeight: 700,
                                      color: wi === 0 || wi === 6 ? '#52525B' : COLORS.textMuted,
                                    }}
                                  >
                                    {wd}
                                  </div>
                                ))}
                              </div>
                              <div
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns: 'repeat(7, 1fr)',
                                  gap: 3,
                                }}
                              >
                                {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
                                  const dow = d % 7;
                                  const isWknd = dow === 1 || dow === 0;
                                  const isRange = !isWknd && d >= 23 && d <= 27;
                                  return (
                                    <div
                                      key={d}
                                      data-target={d === 27 ? 'sr-date-27' : undefined}
                                      style={{
                                        height: 24,
                                        borderRadius: 6,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontFamily: FONTS.mono,
                                        fontSize: 10.5,
                                        fontWeight: isRange ? 700 : 500,
                                        backgroundColor: isRange
                                          ? 'rgba(229, 184, 92, 0.28)'
                                          : isWknd
                                            ? '#18191D'
                                            : 'transparent',
                                        border: isRange
                                          ? '1px solid rgba(229, 184, 92, 0.55)'
                                          : '1px solid transparent',
                                        color: isWknd
                                          ? '#52525B'
                                          : isRange
                                            ? COLORS.goldLight
                                            : '#D4D4D8',
                                        textDecoration: isWknd ? 'line-through' : 'none',
                                      }}
                                    >
                                      {d}
                                    </div>
                                  );
                                })}
                              </div>
                              <div
                                style={{
                                  marginTop: 7,
                                  paddingTop: 6,
                                  borderTop: `1px solid ${COLORS.border}`,
                                  fontSize: 10,
                                  color: COLORS.textMuted,
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                }}
                              >
                                <span style={{ color: COLORS.gold }}>Mon–Fri only</span>
                                <span>Sat & Sun disabled</span>
                              </div>
                            </div>
                          )}
                        </div>

                        <div style={{ width: 175 }}>
                          <div
                            style={{
                              fontFamily: FONTS.tech,
                              fontSize: 9.5,
                              fontWeight: 700,
                              color: COLORS.textMuted,
                              textTransform: 'uppercase',
                              marginBottom: 3,
                            }}
                          >
                            End Date (Mon–Fri)
                          </div>
                          <div
                            style={{
                              height: 30,
                              borderRadius: 7,
                              border: `1px solid ${COLORS.border}`,
                              backgroundColor: COLORS.cardBg,
                              padding: '0 9px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontFamily: FONTS.mono,
                              fontSize: 11,
                              fontWeight: 600,
                            }}
                          >
                            <span>Nov 27, 2026 (Fri)</span>
                            <Calendar size={12} color={COLORS.gold} />
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
                          <div
                            data-target="sr-convert-btn"
                            style={{
                              height: 30,
                              padding: '0 12px',
                              borderRadius: 7,
                              background: GOLD_BTN_GRADIENT,
                              color: '#09090B',
                              fontSize: 11.5,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              boxShadow:
                                frame >= CUES.s8.clickConvertBtn - 30 &&
                                  frame < CUES.s8.heroConvertPopExit
                                  ? '0 0 0 3px rgba(229, 184, 92, 0.45)'
                                  : 'none',
                            }}
                          >
                            <Sparkles size={13} />
                            <span>
                              {reportMode === 'daily'
                                ? 'Convert Bullets to Paragraph'
                                : 'Regenerate Weekly Summary'}
                            </span>
                          </div>
                          {reportMode === 'daily' && (
                            <div
                              data-target="sr-reset-btn"
                              style={{
                                width: 30,
                                height: 30,
                                borderRadius: 7,
                                border:
                                  frame >= CUES.s8.clickResetBtn - 25 &&
                                    frame < CUES.s8.clickWeeklyTab
                                    ? `1.5px solid ${COLORS.gold}`
                                    : `1px solid ${COLORS.border}`,
                                backgroundColor: COLORS.cardBg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <RotateCcw size={13} color={COLORS.gold} />
                            </div>
                          )}
                        </div>
                      </div>

                      <div
                        style={{
                          paddingTop: 7,
                          borderTop: `1px solid ${COLORS.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5 }}>
                          <span style={{ fontFamily: FONTS.tech, fontSize: 9.5, color: COLORS.textMuted }}>
                            FULL NAME:
                          </span>
                          <span
                            data-target="sr-badge-name"
                            style={{
                              fontFamily: FONTS.display,
                              fontWeight: 700,
                              color: '#FFFFFF',
                              padding: '1px 5px',
                              borderRadius: 5,
                            }}
                          >
                            Kizziah Ishi C. De Guerto
                          </span>
                          <span
                            data-target="sr-badge-role"
                            style={{
                              fontSize: 10.5,
                              fontWeight: 600,
                              color: COLORS.gold,
                              backgroundColor: COLORS.cardBg,
                              border: '1px solid rgba(229, 184, 92, 0.45)',
                              padding: '1px 9px',
                              borderRadius: 999,
                            }}
                          >
                            IT / Marketing Associate
                          </span>
                          <span
                            data-target="sr-badge-id"
                            style={{
                              fontFamily: FONTS.mono,
                              fontSize: 10.5,
                              fontWeight: 700,
                              color: COLORS.gold,
                              backgroundColor: COLORS.cardBg,
                              border: '1px solid rgba(229, 184, 92, 0.45)',
                              padding: '1px 7px',
                              borderRadius: 6,
                            }}
                          >
                            APG-2026-104
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span
                            data-target="sr-badge-totals"
                            style={{
                              fontSize: 10.5,
                              fontWeight: 600,
                              color: COLORS.gold,
                              backgroundColor: COLORS.cardBg,
                              border: '1px solid rgba(229, 184, 92, 0.4)',
                              padding: '2px 8px',
                              borderRadius: 6,
                            }}
                          >
                            Week Totals: 28 Listings · 19 Inquiries
                          </span>

                          <div
                            style={{
                              display: 'inline-flex',
                              padding: 2,
                              borderRadius: 7,
                              backgroundColor: COLORS.cardBg,
                              border: `1px solid ${COLORS.border}`,
                            }}
                          >
                            <div
                              data-target="sr-tab-daily"
                              style={{
                                padding: '3px 9px',
                                borderRadius: 5,
                                fontSize: 10.5,
                                fontWeight: 700,
                                backgroundColor: reportMode === 'daily' ? COLORS.gold : 'transparent',
                                color: reportMode === 'daily' ? '#09090B' : COLORS.textMuted,
                              }}
                            >
                              Daily Breakdown (Mon–Fri)
                            </div>
                            <div
                              data-target="sr-tab-weekly"
                              style={{
                                padding: '3px 9px',
                                borderRadius: 5,
                                fontSize: 10.5,
                                fontWeight: 700,
                                backgroundColor: reportMode === 'weekly' ? COLORS.gold : 'transparent',
                                color: reportMode === 'weekly' ? '#09090B' : COLORS.textMuted,
                              }}
                            >
                              Whole Week Summary
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        flex: 1,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 12,
                        backgroundColor: COLORS.cardBg,
                        overflow: 'hidden',
                      }}
                    >
                      {reportMode === 'daily' ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                          <thead>
                            <tr
                              style={{
                                backgroundColor: COLORS.headerBar,
                                color: COLORS.gold,
                                fontFamily: FONTS.tech,
                                fontSize: 10,
                                fontWeight: 700,
                                letterSpacing: '0.09em',
                                borderBottom: '2px solid rgba(229, 184, 92, 0.65)',
                              }}
                            >
                              <th
                                style={{
                                  padding: '9px 14px',
                                  width: 125,
                                  textAlign: 'left',
                                  borderRight: `1px solid ${COLORS.border}`,
                                }}
                              >
                                DATE
                              </th>
                              <th
                                style={{
                                  padding: '9px 12px',
                                  width: 105,
                                  textAlign: 'left',
                                  borderRight: `1px solid ${COLORS.border}`,
                                }}
                              >
                                DAY
                              </th>
                              <th style={{ padding: '9px 14px', textAlign: 'left' }}>ACTIVITIES</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ISHI_SCHOOL_REPORT_ROWS.map((r, rIdx) => {
                              const rowPop = spring({
                                frame: Math.max(0, modalAge - 8 - rIdx * 4),
                                fps,
                                config: { damping: 16, stiffness: 140 },
                              });
                              const isTraced = tracedDayIdx === rIdx;
                              return (
                                <tr
                                  key={r.date}
                                  data-target={`sr-day-row-${rIdx}`}
                                  style={{
                                    opacity: rowPop,
                                    borderBottom: `1px solid ${COLORS.rowBorder}`,
                                    backgroundColor: isTraced
                                      ? 'rgba(229, 184, 92, 0.08)'
                                      : 'transparent',
                                    verticalAlign: 'top',
                                  }}
                                >
                                  <td
                                    style={{
                                      padding: '10px 14px',
                                      fontWeight: 700,
                                      backgroundColor: COLORS.cardAltBg,
                                      boxShadow: isTraced
                                        ? `inset 5px 0 0 ${COLORS.gold}`
                                        : `inset 3px 0 0 ${COLORS.gold}`,
                                      borderRight: `1px solid ${COLORS.border}`,
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {r.date}
                                  </td>
                                  <td
                                    style={{
                                      padding: '10px 12px',
                                      fontWeight: 600,
                                      color: isTraced ? COLORS.goldLight : COLORS.textSecondary,
                                      borderRight: `1px solid ${COLORS.border}`,
                                    }}
                                  >
                                    {r.day}
                                  </td>
                                  <td style={{ padding: '7px 12px' }}>
                                    <div
                                      style={{
                                        position: 'relative',
                                        overflow: 'hidden',
                                        backgroundColor: COLORS.surfaceBg,
                                        border:
                                          isTraced || isConvertedToParagraph
                                            ? '1px solid rgba(229, 184, 92, 0.58)'
                                            : `1px solid ${COLORS.border}`,
                                        borderRadius: 8,
                                        padding: '7px 10px',
                                        fontSize: 11.5,
                                        lineHeight: 1.48,
                                        color: '#F4F4F6',
                                        whiteSpace: 'pre-line',
                                      }}
                                    >
                                      {isConvertedToParagraph ? r.paragraph : r.bullets}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                          <thead>
                            <tr
                              style={{
                                backgroundColor: COLORS.headerBar,
                                color: COLORS.gold,
                                fontFamily: FONTS.tech,
                                fontSize: 10,
                                fontWeight: 700,
                                letterSpacing: '0.09em',
                                borderBottom: '2px solid rgba(229, 184, 92, 0.65)',
                              }}
                            >
                              <th
                                style={{
                                  padding: '10px 16px',
                                  width: 220,
                                  textAlign: 'left',
                                  borderRight: `1px solid ${COLORS.border}`,
                                }}
                              >
                                WEEK PERIOD
                              </th>
                              <th style={{ padding: '10px 16px', textAlign: 'left' }}>
                                WEEKLY ACCOMPLISHMENT SUMMARY
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td
                                style={{
                                  padding: 18,
                                  backgroundColor: COLORS.cardAltBg,
                                  boxShadow: `inset 3px 0 0 ${COLORS.gold}`,
                                  borderRight: `1px solid ${COLORS.border}`,
                                  verticalAlign: 'top',
                                }}
                              >
                                <div style={{ fontWeight: 700, color: '#FFFFFF', marginBottom: 6 }}>
                                  Nov 23, 2026 – Nov 27, 2026
                                </div>
                                <div style={{ fontSize: 11.5, color: COLORS.textMuted }}>
                                  5 office days (Mon–Fri) · 5 with entries
                                </div>
                              </td>
                              <td style={{ padding: 16 }}>
                                <div
                                  data-target="sr-weekly-summary-box"
                                  style={{
                                    position: 'relative',
                                    overflow: 'hidden',
                                    backgroundColor: COLORS.surfaceBg,
                                    border: isInlineSummaryEdited
                                      ? `1.5px solid ${COLORS.gold}`
                                      : `1px solid ${COLORS.border}`,
                                    borderRadius: 10,
                                    padding: '14px 16px',
                                    lineHeight: 1.65,
                                    color: '#F4F4F6',
                                  }}
                                >
                                  {summaryDisplay}
                                  {isInlineSummaryEditing && frame % 16 < 9 && (
                                    <span style={{ color: COLORS.gold, fontWeight: 800, marginLeft: 1 }}>
                                      |
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      )}
                    </div>

                    <div
                      style={{
                        paddingTop: 8,
                        borderTop: `1px solid ${COLORS.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontSize: 11, color: COLORS.textMuted }}>
                        ISHI · <strong style={{ color: COLORS.textSecondary }}>Nov 23–27, 2026</strong> · 5/5 days with entries
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div
                          data-target="sr-download-word"
                          style={{
                            padding: '7px 14px',
                            borderRadius: 8,
                            backgroundColor: COLORS.surfaceBg,
                            border: '1px solid rgba(229, 184, 92, 0.5)',
                            color: COLORS.gold,
                            fontSize: 12,
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <FileText size={14} />
                          <span>Download Word (.docx)</span>
                        </div>
                        <div
                          data-target="sr-download-pdf"
                          style={{
                            padding: '7px 14px',
                            borderRadius: 8,
                            background: GOLD_GRADIENT,
                            color: '#09090B',
                            fontSize: 12,
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <Download size={14} strokeWidth={2.3} />
                          <span>Download PDF</span>
                        </div>
                        <div
                          style={{
                            padding: '7px 14px',
                            borderRadius: 8,
                            backgroundColor: COLORS.surfaceBg,
                            border: `1px solid ${COLORS.border}`,
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          Close
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </BrowserWindow>

      <KineticSectionStinger step="08" title="Weekly School Report" />

      <HeroPopOutCard
        title="One-Click Narrative Paragraph Converter"
        badge="ACADEMIC OJT POLISH"
        enterFrame={CUES.s8.heroConvertPopEnter}
        exitFrame={CUES.s8.heroConvertPopExit}
        width={1160}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 56px 1.12fr',
            gap: 16,
            alignItems: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: COLORS.surfaceBg,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 12,
              padding: 16,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.tech,
                fontSize: 10.5,
                fontWeight: 700,
                color: COLORS.textMuted,
                marginBottom: 8,
              }}
            >
              FRIDAY, NOV 27 — RAW LOG BULLETS
            </div>
            <div
              style={{
                fontSize: 13.5,
                lineHeight: 1.6,
                color: '#D4D4D8',
                whiteSpace: 'pre-line',
              }}
            >
              {ISHI_SCHOOL_REPORT_ROWS[4].bullets}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: GOLD_GRADIENT,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#09090B',
                transform: `scale(${interpolate(convertMorphP, [0, 0.5, 1], [0.95, 1.12, 1])})`,
                boxShadow: '0 0 24px rgba(229, 184, 92, 0.45)',
              }}
            >
              <ArrowRight size={22} strokeWidth={2.5} />
            </div>
            <span style={{ fontFamily: FONTS.tech, fontSize: 9.5, color: COLORS.gold }}>
              CONVERT
            </span>
          </div>

            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                backgroundColor: '#121318',
                border: '1.5px solid rgba(229, 184, 92, 0.65)',
                borderRadius: 12,
                padding: 16,
                boxShadow: '0 0 32px rgba(229, 184, 92, 0.16)',
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.tech,
                fontSize: 10.5,
                fontWeight: 700,
                color: COLORS.gold,
                marginBottom: 8,
              }}
            >
              POLISHED OJT PARAGRAPH (EDITABLE & REVERSIBLE)
            </div>
            <div
              style={{
                fontSize: 14.5,
                lineHeight: 1.62,
                color: '#FFFFFF',
                fontWeight: 500,
              }}
            >
              {ISHI_SCHOOL_REPORT_ROWS[4].paragraph}
            </div>
          </div>
        </div>
      </HeroPopOutCard>

      <HeroPopOutCard
        title="Formal Academic Export (.docx & .pdf)"
        badge="104-ISHI-WEEKLY SUMMARY"
        enterFrame={CUES.s8.heroDocPreviewEnter}
        exitFrame={2725}
        width={680}
      >
        <div
          style={{
            borderRadius: 12,
            border: `2px solid ${COLORS.gold}`,
            backgroundColor: '#FFFFFF',
            color: '#111827',
            overflow: 'hidden',
          }}
        >
          <div style={{ height: 6, background: GOLD_GRADIENT }} />
          <div style={{ padding: '22px 26px' }}>
            <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: '0.03em' }}>
              ALPHA PREMIER GROUP OF COMPANIES
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#9A7B16', marginBottom: 14 }}>
              INTERNSHIP WEEKLY ACCOMPLISHMENT REPORT
            </div>
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 12.5,
                marginBottom: 14,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 6,
              }}
            >
              <div>
                <strong>Intern:</strong> Kizziah Ishi C. De Guerto
              </div>
              <div>
                <strong>Emp. No.:</strong> APG-2026-104
              </div>
              <div>
                <strong>Role:</strong> IT / Marketing Associate
              </div>
              <div>
                <strong>Period:</strong> Nov 23–27, 2026
              </div>
            </div>
            <div
              style={{
                border: '1px solid #CBD5E1',
                borderRadius: 8,
                padding: '12px 14px',
                fontSize: 12.5,
                lineHeight: 1.55,
                color: '#1F2937',
                marginBottom: 22,
              }}
            >
              {summaryDisplay}
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 32,
                paddingTop: 10,
                textAlign: 'center',
                fontSize: 12,
              }}
            >
              <div>
                <div style={{ borderBottom: '1px solid #1E293B', height: 26, marginBottom: 5 }} />
                <strong>Kizziah Ishi C. De Guerto</strong>
                <div style={{ color: '#64748B', fontSize: 11 }}>Intern Signature</div>
              </div>
              <div>
                <div style={{ borderBottom: '1px solid #1E293B', height: 26, marginBottom: 5 }} />
                <strong>Authorized Supervisor</strong>
                <div style={{ color: '#64748B', fontSize: 11 }}>Alpha Premier Group</div>
              </div>
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONTS.mono,
                fontSize: 11.5,
                fontWeight: 700,
                color: '#065F46',
                backgroundColor: '#ECFDF5',
                padding: '7px 10px',
                borderRadius: 7,
                textAlign: 'center',
              }}
            >
              Exported: 104-ISHI-Weekly Summary.docx / .pdf
            </div>
          </div>
        </div>
      </HeroPopOutCard>

      <DomCursor
        steps={steps}
        visible={
          (frame < CUES.s8.heroConvertPopEnter || frame >= CUES.s8.heroConvertPopExit) &&
          frame < CUES.s8.heroDocPreviewEnter
        }
        initialPos={[960, 560]}
      />
    </StageBackdrop>
  );
};
