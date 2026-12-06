import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Calendar, ChevronDown, Download, FileText, X } from 'lucide-react';
import { COLORS, FONTS, GOLD_BTN_GRADIENT, GOLD_GRADIENT } from '../theme';
import { CUES } from '../timeline';
import { BASE_TABLE_TASKS } from '../data/demoData';
import { AppBentoCards, AppHeader, AppTaskTable } from '../components/AppShell';
import {
  BrowserWindow,
  computeCamera,
  CursorTargetStep,
  DomCursor,
  KineticSectionStinger,
  StageBackdrop,
} from '../components/Stage';

export const Scene07DownloadReport: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const modalOpenFrame = CUES.s7.openModal;
  const modalPop = spring({
    frame: Math.max(0, frame - modalOpenFrame),
    fps,
    config: { damping: 18, stiffness: 125 },
  });

  const camera = computeCamera(frame, fps, [
    { frame: 0, scale: 1.05, x: 0, y: 0, rotateX: 1.8, rotateY: -1.8 },
    { frame: CUES.s7.clickDownloadBtn - 25, scale: 1.36, x: -300, y: 320, rotateX: 1.2, rotateY: 0.4 },
    { frame: CUES.s7.openModal, scale: 1.20, x: 0, y: -10, rotateX: 1.4, rotateY: -1.2 },
    { frame: CUES.s7.openWeekPopover - 10, scale: 1.24, x: -20, y: -25, rotateX: 1.0, rotateY: -0.4 },
    { frame: CUES.s7.zoomPreviewBox - 10, scale: 1.28, x: 0, y: -45, rotateX: 1.0, rotateY: -0.4 },
  ]);

  const showWeekPopover =
    frame >= CUES.s7.openWeekPopover && frame < CUES.s7.closeWeekPopover;
  const weekPopoverAge = Math.max(0, frame - CUES.s7.openWeekPopover);

  const scope: 'daily' | 'weekly' | 'monthly' =
    frame < CUES.s7.clickWeeklyTab
      ? 'daily'
      : frame < CUES.s7.clickMonthlyTab
      ? 'weekly'
      : frame >= CUES.s7.openWeekPopover && frame < CUES.s7.closeWeekPopover
      ? 'weekly'
      : 'monthly';

  const pdfDownloaded = frame >= CUES.s7.clickDownloadPdf + 12;

  const periodIncluded =
    scope === 'daily'
      ? 'November 27, 2026'
      : scope === 'weekly'
      ? 'November 23–27, 2026'
      : 'November 2–30, 2026';

  const weeklyRoll = spring({
    frame: Math.max(0, frame - CUES.s7.clickWeeklyTab),
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const monthlyRoll = spring({
    frame: Math.max(0, frame - CUES.s7.clickMonthlyTab),
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const totalTasksCount =
    scope === 'daily'
      ? 38
      : scope === 'weekly'
      ? Math.round(interpolate(weeklyRoll, [0, 1], [38, 186]))
      : Math.round(interpolate(monthlyRoll, [0, 1], [186, 742]));

  const exportFileName =
    scope === 'daily'
      ? 'APG-Daily_Progress_Report-2026-11-27.pdf'
      : scope === 'weekly'
      ? 'APG-Weekly_Progress_Report-Nov_2026_Week4.pdf'
      : 'APG-Monthly_Progress_Report-Nov_2026.pdf';

  const steps: CursorTargetStep[] = [
    { frame: CUES.s7.clickDownloadBtn, target: 'download-report-btn', click: true },
    { frame: CUES.s7.clickDailyTab, target: 'dl-scope-daily', click: true },
    { frame: CUES.s7.clickWeeklyTab, target: 'dl-scope-weekly', click: true },
    { frame: CUES.s7.clickMonthlyTab, target: 'dl-scope-monthly', click: true },
    { frame: CUES.s7.openWeekPopover, target: 'dl-period-trigger', click: true },
    { frame: CUES.s7.clickWeekRow, target: 'dl-week4-day', click: true },
    { frame: CUES.s7.zoomPreviewBox, target: 'dl-preview-box', hoverGlow: true },
    { frame: CUES.s7.clickDownloadPdf, target: 'dl-submit-pdf', click: true },
  ];

  return (
    <StageBackdrop>
      <BrowserWindow camera={camera}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
          <AppHeader selectedYear={2026} highlightButton="download" />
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
              }}
            >
              <div
                style={{
                  width: 530,
                  transform: `scale(${interpolate(modalPop, [0, 1], [0.92, 1])})`,
                  opacity: modalPop,
                  borderRadius: 18,
                  border: '1.5px solid rgba(229, 184, 92, 0.55)',
                  backgroundColor: COLORS.surfaceBg,
                  padding: 3,
                  boxShadow: '0 26px 70px rgba(0,0,0,0.88)',
                }}
              >
                <div
                  style={{
                    borderRadius: 14,
                    backgroundColor: COLORS.cardBg,
                    overflow: 'visible',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      height: 3,
                      borderTopLeftRadius: 14,
                      borderTopRightRadius: 14,
                      background: 'linear-gradient(90deg, #8F6B13, #E5B85C, #8F6B13)',
                    }}
                  />
                  <div
                    style={{
                      padding: '13px 20px',
                      backgroundColor: COLORS.headerBar,
                      borderBottom: '1px solid rgba(229, 184, 92, 0.45)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          background: GOLD_GRADIENT,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Download size={14} color="#09090B" strokeWidth={2.4} />
                      </div>
                      <span
                        style={{
                          fontFamily: FONTS.tech,
                          fontSize: 12,
                          fontWeight: 700,
                          letterSpacing: '0.09em',
                          color: COLORS.gold,
                          textTransform: 'uppercase',
                        }}
                      >
                        DOWNLOAD PROGRESS REPORT
                      </span>
                    </div>
                    <X size={16} color={COLORS.textMuted} />
                  </div>

                  <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                      <div
                        style={{
                          fontFamily: FONTS.tech,
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          color: COLORS.textMuted,
                          marginBottom: 6,
                        }}
                      >
                        Select Report Coverage
                      </div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: 6,
                          padding: 4,
                          borderRadius: 12,
                          backgroundColor: COLORS.surfaceBg,
                          border: `1px solid ${COLORS.border}`,
                        }}
                      >
                        {[
                          { key: 'daily', label: 'Selected Day' },
                          { key: 'weekly', label: 'Weekly' },
                          { key: 'monthly', label: 'Monthly' },
                        ].map((opt) => {
                          const isActive = scope === opt.key;
                          return (
                            <div
                              key={opt.key}
                              data-target={`dl-scope-${opt.key}`}
                              style={{
                                padding: '8px 10px',
                                borderRadius: 8,
                                textAlign: 'center',
                                fontSize: 12,
                                fontWeight: 700,
                                backgroundColor: isActive ? COLORS.gold : 'transparent',
                                color: isActive ? '#09090B' : COLORS.textMuted,
                              }}
                            >
                              {opt.label}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '4fr 8fr',
                        gap: 10,
                        position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          backgroundColor: COLORS.surfaceBg,
                          border: `1px solid ${COLORS.border}`,
                          borderRadius: 12,
                          padding: '8px 12px',
                        }}
                      >
                        <div
                          style={{
                            fontFamily: FONTS.tech,
                            fontSize: 10,
                            fontWeight: 700,
                            color: COLORS.textMuted,
                            textTransform: 'uppercase',
                            marginBottom: 4,
                          }}
                        >
                          Year
                        </div>
                        <div
                          style={{
                            backgroundColor: COLORS.cardBg,
                            border: `1px solid ${COLORS.border}`,
                            borderRadius: 8,
                            padding: '6px 10px',
                            fontFamily: FONTS.mono,
                            fontWeight: 700,
                            fontSize: 12,
                          }}
                        >
                          2026
                        </div>
                      </div>

                      <div
                        style={{
                          backgroundColor: COLORS.surfaceBg,
                          border: `1px solid ${COLORS.border}`,
                          borderRadius: 12,
                          padding: '8px 12px',
                          position: 'relative',
                        }}
                      >
                        <div
                          style={{
                            fontFamily: FONTS.tech,
                            fontSize: 10,
                            fontWeight: 700,
                            color: COLORS.textMuted,
                            textTransform: 'uppercase',
                            marginBottom: 4,
                          }}
                        >
                          {scope === 'daily'
                            ? 'Date (Mon–Fri)'
                            : scope === 'weekly'
                            ? 'Office Week (Mon–Fri)'
                            : 'Month'}
                        </div>
                        <div
                          data-target="dl-period-trigger"
                          style={{
                            backgroundColor: COLORS.cardBg,
                            border: showWeekPopover
                              ? `1.5px solid ${COLORS.gold}`
                              : `1px solid ${COLORS.border}`,
                            borderRadius: 8,
                            padding: '6px 10px',
                            fontSize: 12,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <Calendar size={14} color={COLORS.gold} />
                            <span>
                              {scope === 'daily'
                                ? 'November 27, 2026 (Friday)'
                                : scope === 'weekly'
                                ? 'Nov 23–27, 2026'
                                : 'November'}
                            </span>
                          </div>
                          <ChevronDown size={14} color={COLORS.textMuted} />
                        </div>

                        {showWeekPopover && (
                          <div
                            style={{
                              position: 'absolute',
                              right: 0,
                              top: '100%',
                              marginTop: 8,
                              zIndex: 75,
                              width: 315,
                              borderRadius: 14,
                              border: '1.5px solid rgba(229, 184, 92, 0.55)',
                              backgroundColor: COLORS.cardBg,
                              boxShadow: '0 20px 50px rgba(0,0,0,0.9)',
                              padding: 12,
                            }}
                          >
                            <div
                              style={{
                                fontFamily: FONTS.tech,
                                fontSize: 11,
                                fontWeight: 700,
                                textAlign: 'center',
                                color: '#F4F4F6',
                                paddingBottom: 8,
                                marginBottom: 8,
                                borderBottom: `1px solid ${COLORS.border}`,
                              }}
                            >
                              NOVEMBER 2026 — OFFICE WEEK
                            </div>
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(7, 1fr)',
                                gap: 4,
                              }}
                            >
                              {Array.from({ length: 30 }, (_, i) => i + 1).map((d, idx) => {
                                const isInSelectedWeek = d >= 23 && d <= 27;
                                const dPop = spring({
                                  frame: Math.max(0, weekPopoverAge - Math.floor(idx / 3)),
                                  fps,
                                  config: { damping: 16, stiffness: 150 },
                                });
                                return (
                                  <div
                                    key={d}
                                    data-target={d === 25 ? 'dl-week4-day' : undefined}
                                    style={{
                                      opacity: dPop,
                                      transform: `scale(${interpolate(dPop, [0, 1], [0.84, 1])})`,
                                      height: 26,
                                      borderRadius: 6,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontFamily: FONTS.mono,
                                      fontSize: 11,
                                      fontWeight: isInSelectedWeek ? 800 : 500,
                                      background: isInSelectedWeek ? GOLD_BTN_GRADIENT : 'transparent',
                                      color: isInSelectedWeek ? '#09090B' : '#A1A1AA',
                                    }}
                                  >
                                    {d}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      data-target="dl-preview-box"
                      style={{
                        position: 'relative',
                        overflow: 'hidden',
                        backgroundColor: COLORS.surfaceBg,
                        border:
                          frame >= CUES.s7.zoomPreviewBox - 15
                            ? `1.5px solid ${COLORS.gold}`
                            : '1px solid rgba(229, 184, 92, 0.35)',
                        borderRadius: 12,
                        padding: 14,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 9,
                        fontSize: 12,
                        boxShadow:
                          frame >= CUES.s7.zoomPreviewBox - 15 && frame < CUES.s7.clickDownloadPdf
                            ? '0 0 22px rgba(229, 184, 92, 0.25)'
                            : 'none',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: COLORS.textMuted }}>Period Included:</span>
                        <span style={{ fontWeight: 700, color: COLORS.gold }}>{periodIncluded}</span>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          paddingTop: 8,
                          borderTop: `1px solid ${COLORS.border}`,
                        }}
                      >
                        <span style={{ color: COLORS.textMuted }}>Total Tasks:</span>
                        <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 13 }}>
                          {totalTasksCount}
                        </span>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 10,
                          paddingTop: 8,
                          borderTop: `1px solid ${COLORS.border}`,
                        }}
                      >
                        <span style={{ color: COLORS.textMuted }}>File Name:</span>
                        <span
                          style={{
                            fontFamily: FONTS.mono,
                            fontWeight: 700,
                            fontSize: 11,
                            color: '#E4E4E7',
                          }}
                        >
                          {exportFileName}
                        </span>
                      </div>
                    </div>

                    {pdfDownloaded && (
                      <div
                        style={{
                          backgroundColor: COLORS.emeraldBg,
                          border: `1px solid ${COLORS.emeraldBorder}`,
                          color: COLORS.emeraldText,
                          borderRadius: 10,
                          padding: '8px 12px',
                          textAlign: 'center',
                          fontWeight: 700,
                          fontSize: 12,
                        }}
                      >
                        ✓ Downloaded {exportFileName}
                      </div>
                    )}

                    <div
                      data-target="dl-submit-pdf"
                      style={{
                        position: 'relative',
                        overflow: 'hidden',
                        padding: '11px 16px',
                        borderRadius: 12,
                        background: GOLD_GRADIENT,
                        color: '#09090B',
                        fontWeight: 700,
                        fontSize: 13,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        boxShadow: '0 4px 16px rgba(229, 184, 92, 0.3)',
                      }}
                    >
                      <FileText size={16} strokeWidth={2.3} />
                      <span>Download PDF Report</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </BrowserWindow>

      <KineticSectionStinger step="07" title="Progress Report PDFs" />
      <DomCursor steps={steps} initialPos={[960, 560]} />
    </StageBackdrop>
  );
};
