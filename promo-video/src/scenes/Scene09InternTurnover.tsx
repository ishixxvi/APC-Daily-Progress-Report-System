import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  Bold,
  Check,
  ChevronDown,
  ClipboardCheck,
  Download,
  FileText,
  Filter,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { COLORS, FONTS, GOLD_BTN_GRADIENT, GOLD_GRADIENT } from '../theme';
import { CUES } from '../timeline';
import { BASE_TABLE_TASKS, ISHI_TURNOVER_ROWS, TurnoverDemoRow } from '../data/demoData';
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

export const Scene09InternTurnover: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const modalOpenFrame = CUES.s9.openModal;
  const modalAge = Math.max(0, frame - modalOpenFrame);
  const modalPop = spring({
    frame: modalAge,
    fps,
    config: { damping: 18, stiffness: 125 },
  });

  const camera = computeCamera(frame, fps, [
    { frame: 0, scale: 1.05, x: 0, y: 0, rotateX: 1.8, rotateY: -1.8 },
    { frame: CUES.s9.clickTurnoverBtn - 25, scale: 1.36, x: -640, y: 320, rotateX: 1.2, rotateY: 0.4 },
    { frame: CUES.s9.openModal, scale: 1.04, x: 0, y: 0, rotateX: 1.4, rotateY: -1.4 },
    { frame: CUES.s9.scanBanner - 10, scale: 1.18, x: -120, y: 150, rotateX: 1.0, rotateY: 0.4 },
    { frame: CUES.s9.showTwoColumns - 10, scale: 1.06, x: 0, y: -10, rotateX: 1.2, rotateY: -0.8 },
    { frame: CUES.s9.focusJobTasks - 15, scale: 1.18, x: 140, y: -10, rotateX: 1.0, rotateY: -0.6 },
    { frame: CUES.s9.clickAddTaskRow - 15, scale: 1.18, x: 140, y: -140, rotateX: 1.0, rotateY: -0.6 },
    { frame: CUES.s9.focusTurnoverCol - 15, scale: 1.18, x: -160, y: -10, rotateX: 1.0, rotateY: 0.6 },
    { frame: CUES.s9.clickSaveTurnover - 20, scale: 1.18, x: -160, y: -220, rotateX: 1.1, rotateY: 0.4 },
    { frame: CUES.s9.heroDocPreviewEnter, scale: 1.02, x: 0, y: 0, rotateX: 1.4, rotateY: -1.4 },
  ]);

  const isBoldDemoActive = frame >= CUES.s9.applyBoldCtrlB;
  const hasAddedExtraRow = frame >= CUES.s9.clickAddTaskRow;
  const recipientSchedule = [
    { start: CUES.s9.typeRecipients + 4, end: CUES.s9.typeRecipients + 32 },
    { start: CUES.s9.typeRecipients + 36, end: CUES.s9.typeRecipients + 68 },
    { start: CUES.s9.typeRecipients + 72, end: CUES.s9.typeRecipients + 100 },
    { start: CUES.s9.typeRecipients + 104, end: CUES.s9.typeRecipients + 124 },
  ];
  const caretOn = frame % 16 < 9;
  const isSaved = frame >= CUES.s9.clickSaveTurnover;
  const highlightScanBanner =
    frame >= CUES.s9.scanBanner && frame < CUES.s9.showTwoColumns;

  const scannedCount =
    frame < CUES.s9.scanBanner
      ? 148
      : Math.round(
        interpolate(frame, [CUES.s9.scanBanner, CUES.s9.filterQuotas + 45], [0, 148], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      );
  const showFilterStrip =
    frame >= CUES.s9.filterQuotas && frame < CUES.s9.showTwoColumns + 40;
  const filterStrikeP = interpolate(
    frame,
    [CUES.s9.filterQuotas + 25, CUES.s9.filterQuotas + 85],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const extraRow: TurnoverDemoRow = {
    id: 'tr-4',
    jobTask: 'Daily Progress Report Handoff: Orientation on weekly report compilation tools.',
    boldPrefix: 'Daily Progress Report Handoff:',
    restText: ' Orientation on weekly report compilation tools.',
    turnoverTo: frame >= recipientSchedule[3].start ? 'DEIGN' : '',
  };

  const rows: TurnoverDemoRow[] = hasAddedExtraRow
    ? [...ISHI_TURNOVER_ROWS, extraRow]
    : ISHI_TURNOVER_ROWS;

  const steps: CursorTargetStep[] = [
    { frame: CUES.s9.clickTurnoverBtn, target: 'turnover-btn', click: true },
    { frame: CUES.s9.selectIshi, target: 'tr-intern-trigger', click: true },
    { frame: CUES.s9.scanBanner + 20, target: 'tr-scan-banner', hoverGlow: true },
    { frame: CUES.s9.focusJobTasks, target: 'tr-job-0', hoverGlow: true },
    { frame: CUES.s9.focusJobTasks + 70, target: 'tr-job-1', hoverGlow: true },
    { frame: CUES.s9.focusJobTasks + 135, target: 'tr-job-2', hoverGlow: true },
    { frame: CUES.s9.clickJobBox, target: 'tr-job-0', click: true, hoverGlow: false },
    { frame: CUES.s9.pressEnterLink + 6, target: 'tr-job-0-link', click: true, hoverGlow: false },
    { frame: CUES.s9.applyBoldCtrlB, target: 'tr-job-0-bold', click: true, hoverGlow: true },
    { frame: CUES.s9.clickAddTaskRow, target: 'tr-add-row-btn', click: true },
    { frame: CUES.s9.typeRecipients, target: 'tr-to-0', click: true },
    { frame: CUES.s9.clickSaveTurnover, target: 'tr-save-btn', click: true },
    { frame: CUES.s9.clickDownloadBtn, target: 'tr-download-pdf', click: true },
  ];

  return (
    <StageBackdrop>
      <BrowserWindow camera={camera}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
          <AppHeader selectedYear={2026} highlightButton="turnover" />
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
                  height: 815,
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
                        <ClipboardCheck size={14} color="#09090B" strokeWidth={2.3} />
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
                        INTERN TURNOVER DOCUMENT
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
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: COLORS.surfaceBg,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 12,
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'space-between',
                          gap: 12,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
                          <div style={{ width: 255 }}>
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
                              data-target="tr-intern-trigger"
                              style={{
                                height: 30,
                                borderRadius: 7,
                                border: `1px solid ${COLORS.border}`,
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
                          </div>

                          <div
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
                            }}
                          >
                            <RotateCcw size={13} strokeWidth={2.3} />
                            <span>Re-compile from Logs</span>
                          </div>
                        </div>

                        <div
                          data-target="tr-scan-banner"
                          style={{
                            position: 'relative',
                            overflow: 'hidden',
                            fontSize: 11,
                            color: highlightScanBanner ? COLORS.goldLight : COLORS.textMuted,
                            fontVariantNumeric: 'tabular-nums',
                            padding: '5px 10px 7px',
                            borderRadius: 7,
                            backgroundColor: highlightScanBanner
                              ? 'rgba(229, 184, 92, 0.16)'
                              : 'transparent',
                            border: highlightScanBanner
                              ? '1.5px solid rgba(229, 184, 92, 0.65)'
                              : '1px solid transparent',
                          }}
                        >
                          <strong style={{ color: '#FFFFFF' }}>Aug 2026 – Nov 2026</strong> •{' '}
                          <strong style={{ color: COLORS.gold }}>{scannedCount}</strong> logs scanned •{' '}
                          {isSaved ? (
                            <strong style={{ color: COLORS.emeraldText }}>Saved Nov 30, 2026</strong>
                          ) : (
                            <span>Auto-compiled (routine quotas filtered)</span>
                          )}
                          {highlightScanBanner && (
                            <div
                              style={{
                                position: 'absolute',
                                left: 0,
                                right: 0,
                                bottom: 0,
                                height: 2.5,
                                backgroundColor: 'rgba(229, 184, 92, 0.18)',
                              }}
                            >
                              <div
                                style={{
                                  width: `${Math.min(100, (scannedCount / 148) * 100)}%`,
                                  height: '100%',
                                  backgroundColor: COLORS.gold,
                                }}
                              />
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
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontFamily: FONTS.tech, fontSize: 9.5, color: COLORS.textMuted }}>
                            FULL NAME:
                          </span>
                          <span
                            style={{
                              fontFamily: FONTS.display,
                              fontWeight: 700,
                              color: '#FFFFFF',
                              fontSize: 12.5,
                            }}
                          >
                            Kizziah Ishi C. De Guerto
                          </span>
                          <span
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
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontFamily: FONTS.tech, fontSize: 9.5, color: COLORS.textMuted }}>
                            EMP. NO.:
                          </span>
                          <span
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
                      </div>
                    </div>

                    {showFilterStrip && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '6px 12px',
                          borderRadius: 10,
                          backgroundColor: '#14161D',
                          border: '1px solid rgba(229, 184, 92, 0.45)',
                          fontSize: 11,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: COLORS.gold }}>
                          <Filter size={13} />
                          <span style={{ fontFamily: FONTS.tech, fontWeight: 700 }}>
                            AUTO-FILTERING ROUTINE NOISE:
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {[
                            'Look for listings & inquiries',
                            'Daily office errands',
                            'Routine stand-up meetings',
                          ].map((label) => (
                            <span
                              key={label}
                              style={{
                                padding: '2px 9px',
                                borderRadius: 999,
                                backgroundColor: 'rgba(244, 63, 94, 0.14)',
                                border: '1px solid rgba(244, 63, 94, 0.4)',
                                color: '#FDA4AF',
                                textDecoration: filterStrikeP > 0.3 ? 'line-through' : 'none',
                                opacity: interpolate(filterStrikeP, [0.3, 1], [1, 0.48], {
                                  extrapolateLeft: 'clamp',
                                  extrapolateRight: 'clamp',
                                }),
                              }}
                            >
                              {label}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div
                      style={{
                        flex: 1,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 12,
                        backgroundColor: '#101114',
                        padding: 14,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <table
                        style={{
                          width: '100%',
                          borderCollapse: 'collapse',
                          tableLayout: 'fixed',
                          border: `1px solid ${COLORS.border}`,
                          backgroundColor: COLORS.cardBg,
                        }}
                      >
                        <thead>
                          <tr>
                            <th
                              style={{
                                width: '58%',
                                padding: '9px 14px',
                                backgroundColor: COLORS.headerBar,
                                border: `1px solid ${COLORS.border}`,
                                fontFamily: FONTS.tech,
                                fontSize: 11,
                                fontWeight: 700,
                                color: COLORS.gold,
                                letterSpacing: '0.09em',
                                textAlign: 'center',
                              }}
                            >
                              JOB TASKS
                            </th>
                            <th
                              style={{
                                width: '42%',
                                padding: '9px 14px',
                                backgroundColor: COLORS.headerBar,
                                border: `1px solid ${COLORS.border}`,
                                fontFamily: FONTS.tech,
                                fontSize: 11,
                                fontWeight: 700,
                                color: COLORS.gold,
                                letterSpacing: '0.09em',
                                textAlign: 'center',
                              }}
                            >
                              TURNOVER
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((row, idx) => {
                            const rPop = spring({
                              frame: Math.max(0, modalAge - 10 - idx * 5),
                              fps,
                              config: { damping: 16, stiffness: 140 },
                            });
                            return (
                              <tr key={row.id} style={{ verticalAlign: 'top', opacity: rPop }}>
                                <td
                                  data-target={`tr-job-${idx}`}
                                  style={{
                                    border:
                                      idx === 0 &&
                                        frame >= CUES.s9.clickJobBox &&
                                        frame < CUES.s9.clickAddTaskRow
                                        ? `1.5px solid ${COLORS.gold}`
                                        : `1px solid ${COLORS.border}`,
                                    padding: '13px 16px',
                                    fontSize: 12.5,
                                    lineHeight: 1.55,
                                    color: '#F4F4F6',
                                    textAlign: 'justify',
                                    position: 'relative',
                                  }}
                                >
                                  {idx === 0 && isBoldDemoActive && (
                                    <div
                                      data-target="tr-bold-badge"
                                      style={{
                                        position: 'absolute',
                                        top: -10,
                                        right: 8,
                                        width: 24,
                                        height: 24,
                                        borderRadius: 6,
                                        backgroundColor: COLORS.gold,
                                        color: '#09090B',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                                      }}
                                    >
                                      <Bold size={12} strokeWidth={2.5} />
                                    </div>
                                  )}
                                  <div>
                                    <strong
                                      data-target={idx === 0 ? 'tr-job-0-bold' : undefined}
                                      style={{
                                        fontWeight: isBoldDemoActive ? 800 : 500,
                                        color: isBoldDemoActive ? '#FFFFFF' : '#F4F4F6',
                                        backgroundColor:
                                          idx === 0 &&
                                            frame >= CUES.s9.applyBoldCtrlB - 20 &&
                                            frame <= CUES.s9.applyBoldCtrlB + 25
                                            ? 'rgba(229, 184, 92, 0.24)'
                                            : 'transparent',
                                        borderRadius: 4,
                                        padding:
                                          idx === 0 &&
                                            frame >= CUES.s9.applyBoldCtrlB - 20 &&
                                            frame <= CUES.s9.applyBoldCtrlB + 25
                                            ? '0 3px'
                                            : 0,
                                      }}
                                    >
                                      {row.boldPrefix}
                                    </strong>
                                    <span>{row.restText}</span>
                                  </div>
                                  {row.extraLines &&
                                    frame >= CUES.s9.pressEnterLink &&
                                    row.extraLines.map((line, lIdx) => {
                                      const typeAge = Math.max(0, frame - CUES.s9.pressEnterLink);
                                      const charCount =
                                        frame < CUES.s9.pressEnterLink + 55
                                          ? Math.min(
                                            line.length,
                                            Math.max(1, Math.floor((typeAge / 55) * line.length) + 1)
                                          )
                                          : line.length;
                                      const showLinkCaret =
                                        frame >= CUES.s9.pressEnterLink &&
                                        frame < CUES.s9.applyBoldCtrlB - 10;
                                      return (
                                        <div
                                          key={line}
                                          data-target={
                                            idx === 0 && lIdx === 0 ? 'tr-job-0-link' : undefined
                                          }
                                          style={{
                                            marginTop: 6,
                                            color: COLORS.goldLight,
                                            fontSize: 11.5,
                                            fontFamily: FONTS.mono,
                                            display: 'inline-block',
                                            padding: '2px 6px',
                                            borderRadius: 5,
                                            backgroundColor: showLinkCaret
                                              ? 'rgba(229, 184, 92, 0.14)'
                                              : 'transparent',
                                            border: showLinkCaret
                                              ? '1px solid rgba(229, 184, 92, 0.45)'
                                              : '1px solid transparent',
                                          }}
                                        >
                                          {line.slice(0, charCount)}
                                          {showLinkCaret && (
                                            <span style={{ color: COLORS.gold, fontWeight: 800 }}>
                                              |
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })}
                                </td>
                                <td
                                  data-target={idx === 0 ? 'tr-to-0' : undefined}
                                  style={{
                                    border:
                                      (recipientSchedule[idx] &&
                                        frame >= recipientSchedule[idx].start &&
                                        frame < recipientSchedule[idx].end + 4) ||
                                      (frame >= CUES.s9.focusTurnoverCol &&
                                        frame < CUES.s9.clickSaveTurnover)
                                        ? `1.5px solid ${COLORS.gold}`
                                        : `1px solid ${COLORS.border}`,
                                    padding: '13px 16px',
                                    verticalAlign: 'middle',
                                    textAlign: 'center',
                                    position: 'relative',
                                  }}
                                >
                                  {(() => {
                                    const win = recipientSchedule[idx] || { start: CUES.s9.typeRecipients, end: CUES.s9.typeRecipients + 24 };
                                    const targetText = idx === 3 ? 'DEIGN' : row.turnoverTo;
                                    const isActiveRowTyping = frame >= win.start && frame < win.end + 4;
                                    const typedLen =
                                      frame < win.start
                                        ? 0
                                        : frame < win.end
                                        ? Math.min(
                                            targetText.length,
                                            Math.floor(((frame - win.start) / Math.max(1, win.end - win.start)) * targetText.length) + 1
                                          )
                                        : targetText.length;
                                    const displayVal = targetText.slice(0, typedLen);
                                    return (
                                      <span
                                        style={{
                                          fontSize: 13.5,
                                          fontWeight: 700,
                                          color: displayVal ? '#FFFFFF' : COLORS.textDim,
                                        }}
                                      >
                                        {displayVal || 'Enter name...'}
                                        {isActiveRowTyping && caretOn && (
                                          <span style={{ color: COLORS.gold, fontWeight: 800, marginLeft: 1 }}>
                                            |
                                          </span>
                                        )}
                                      </span>
                                    );
                                  })()}
                                  <Trash2
                                    size={13}
                                    color={COLORS.textDim}
                                    style={{ position: 'absolute', top: 8, right: 8 }}
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div
                          data-target="tr-add-row-btn"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '6px 12px',
                            borderRadius: 8,
                            border: '1px dashed rgba(229, 184, 92, 0.55)',
                            backgroundColor: COLORS.surfaceBg,
                            color: COLORS.gold,
                            fontSize: 11.5,
                            fontWeight: 700,
                          }}
                        >
                          <Plus size={13} strokeWidth={2.4} />
                          <span>Add Task Row</span>
                        </div>
                        <span style={{ fontSize: 11, color: COLORS.textMuted }}>
                          Press Enter inside a task to add links or notes · Ctrl+B to bold selected text
                        </span>
                      </div>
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
                        <strong style={{ color: '#FFFFFF' }}>ISHI</strong> • Aug 2026 – Nov 2026 •{' '}
                        {rows.length} major tasks compiled
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div
                          data-target="tr-save-btn"
                          style={{
                            padding: '7px 14px',
                            borderRadius: 8,
                            backgroundColor: isSaved ? COLORS.emeraldBg : COLORS.surfaceBg,
                            border: isSaved
                              ? `1px solid ${COLORS.emeraldBorder}`
                              : '1px solid rgba(229, 184, 92, 0.5)',
                            color: isSaved ? COLORS.emeraldText : COLORS.gold,
                            fontSize: 12,
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          {isSaved ? <Check size={14} strokeWidth={2.5} /> : <Save size={14} />}
                          <span>{isSaved ? 'Saved' : 'Save Turnover'}</span>
                        </div>
                        <div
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
                          data-target="tr-download-pdf"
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

      <KineticSectionStinger step="09" title="Intern Turnover Document" />

      <HeroPopOutCard
        title="Formal Handover Document (.docx & .pdf)"
        badge="104-ISHI-TURNOVER"
        enterFrame={CUES.s9.heroDocPreviewEnter}
        exitFrame={2095}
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
          <div style={{ padding: '22px 24px' }}>
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <div style={{ fontSize: 18, fontWeight: 800 }}>Kizziah Ishi C. De Guerto</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#9A7B16' }}>
                IT / Marketing Associate · APG-2026-104
              </div>
            </div>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 12,
                border: '1px solid #94A3B8',
              }}
            >
              <thead>
                <tr style={{ backgroundColor: '#F3F4F6' }}>
                  <th style={{ padding: 8, border: '1px solid #94A3B8', width: '66%' }}>
                    JOB TASKS
                  </th>
                  <th style={{ padding: 8, border: '1px solid #94A3B8', width: '34%' }}>
                    TURNOVER
                  </th>
                </tr>
              </thead>
              <tbody>
                {ISHI_TURNOVER_ROWS.map((r) => (
                  <tr key={r.id}>
                    <td style={{ padding: 8, border: '1px solid #94A3B8', lineHeight: 1.48 }}>
                      <strong>{r.boldPrefix}</strong> {r.restText}
                    </td>
                    <td
                      style={{
                        padding: 8,
                        border: '1px solid #94A3B8',
                        textAlign: 'center',
                        fontWeight: 700,
                      }}
                    >
                      {r.turnoverTo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
              Exported: 104-ISHI-Turnover.docx / .pdf
            </div>
          </div>
        </div>
      </HeroPopOutCard>

      <DomCursor steps={steps} initialPos={[960, 560]} />
    </StageBackdrop>
  );
};
