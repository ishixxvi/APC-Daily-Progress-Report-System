import React from 'react';
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AlertTriangle,
  Clock,
  FileSpreadsheet,
  FileText,
  Merge,
  MousePointer2,
  PlusSquare,
  Users,
} from 'lucide-react';
import { COLORS, FONTS, GOLD_GRADIENT } from '../theme';
import { CUES } from '../timeline';
import { SpecularSweep, StageBackdrop } from '../components/Stage';

export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const collapseProgress = spring({
    frame: Math.max(0, frame - CUES.s1.chaosFadeStart),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const chaosOpacity = interpolate(
    frame,
    [CUES.s1.chaosFadeStart, CUES.s1.chaosFadeEnd],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const isRevealPhase = frame >= CUES.s1.logoReveal;

  const revealScale = spring({
    frame: Math.max(0, frame - CUES.s1.logoReveal),
    fps,
    config: { damping: 16, stiffness: 125 },
  });

  const docScale =
    interpolate(frame, [0, CUES.s1.chaosFadeStart], [0.985, 1.045], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) * interpolate(collapseProgress, [0, 1], [1, 0.84]);

  const showManyTabsHighlight = frame >= CUES.s1.tabsPacked && frame < CUES.s1.typingLag;
  const showTypingLag = frame >= CUES.s1.typingLag;
  const showContextMenu = frame >= CUES.s1.contextMenuOpen && frame < CUES.s1.fridayRewrite + 45;
  const isMergedDemo = frame >= CUES.s1.mergeClick;
  const showFridayBanner = frame >= CUES.s1.fridayRewrite;

  const rawLagText = 'Uploading commercial lease warehouse photos to Google Drive...';
  const charCount =
    frame < CUES.s1.typingLag
      ? 14 + Math.floor(frame / 18) * 3
      : 26 + Math.floor((frame - CUES.s1.typingLag) / 14) * 5;
  const displayedLagText = rawLagText.slice(0, Math.min(rawLagText.length, charCount));
  const cursorBlink = Math.floor(frame / 9) % 2 === 0;
  const statusFlicker = Math.floor(frame / 14) % 3;

  const guideWaypoints = [
    { f: 0, x: 1320, y: 185 },
    { f: 85, x: 1525, y: 185 },
    { f: 185, x: 325, y: 310 },
    { f: 280, x: 325, y: 585 },
    { f: 340, x: 890, y: 405 },
    { f: 405, x: 785, y: 485 },
    { f: 465, x: 895, y: 465 },
    { f: 565, x: 960, y: 745 },
  ];
  let guideX = guideWaypoints[0].x;
  let guideY = guideWaypoints[0].y;
  for (let i = 0; i < guideWaypoints.length - 1; i++) {
    const a = guideWaypoints[i];
    const b = guideWaypoints[i + 1];
    if (frame >= a.f && frame <= b.f) {
      const p = interpolate(frame, [a.f, b.f], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const smoothP = p * p * (3 - 2 * p);
      guideX = interpolate(smoothP, [0, 1], [a.x, b.x]);
      guideY = interpolate(smoothP, [0, 1], [a.y, b.y]);
      break;
    } else if (frame > b.f) {
      guideX = b.x;
      guideY = b.y;
    }
  }

  const docTabs = [
    { label: 'Nov 27, 2026 (Today)', active: true, badge: '24 editing' },
    { label: 'Nov 26, 2026 (Thu)', active: false },
    { label: 'Nov 25, 2026 (Wed)', active: false },
    { label: 'Nov 24, 2026 (Tue)', active: false },
    { label: 'Nov 23, 2026 (Mon)', active: false },
    { label: 'Oct 2026 · 22 daily tabs', active: false, group: true },
    { label: 'Sep 2026 · 21 daily tabs', active: false, group: true },
    { label: 'Aug 2026 · 21 daily tabs', active: false, group: true },
    { label: 'Jul 2026 · 23 daily tabs', active: false, group: true },
    { label: 'Jun 2026 · 20 daily tabs', active: false, group: true },
    { label: 'May 2026 · 21 daily tabs', active: false, group: true },
    { label: 'Apr 2026 · Archive', active: false, group: true },
  ];

  const avatars = [
    { initials: 'IS', color: '#E5B85C' },
    { initials: 'DG', color: '#3B82F6' },
    { initials: 'LR', color: '#EC4899' },
    { initials: 'NR', color: '#10B981' },
    { initials: 'MG', color: '#F97316' },
    { initials: 'RN', color: '#8B5CF6' },
  ];

  const docRows = [
    {
      intern: 'DEIGN',
      cursorColor: '#3B82F6',
      task: 'Look for listings and inquiries (24 / 16)',
      time: '8:30 AM - 5:00 PM',
      status: statusFlicker === 0 ? 'Syncing...' : 'Completed',
    },
    {
      intern: 'ISHI',
      cursorColor: '#E5B85C',
      task: displayedLagText,
      time: '8:00 AM - 5:00 PM',
      status: showTypingLag || statusFlicker === 1 ? 'Lagging...' : 'Typing...',
      isLagging: true,
    },
    {
      intern: 'LORRAINE',
      cursorColor: '#EC4899',
      task: 'Posting listings in Metro Manila property groups',
      time: '8:30 AM - 12:00 PM',
      status: statusFlicker === 2 ? 'Lagging...' : 'Typing...',
    },
    {
      intern: 'NARCISO',
      cursorColor: '#10B981',
      task: isMergedDemo
        ? '[MERGED CELL ERROR] Client inquiries follow-up sheet'
        : 'Updating spreadsheet inquiries & drive links',
      time: isMergedDemo ? '—' : '9:00 AM - 4:30 PM',
      status: statusFlicker === 0 ? 'Editing...' : 'In progress',
      merged: isMergedDemo,
    },
    {
      intern: 'MARGAUX',
      cursorColor: '#F97316',
      task: 'Preparing social media pubmats for commercial...',
      time: '1:00 PM - 5:00 PM',
      status: statusFlicker === 1 ? 'Saving...' : 'Typing...',
    },
    {
      intern: 'RAINEER',
      cursorColor: '#8B5CF6',
      task: 'Assisting client site viewing schedule & photos',
      time: '8:30 AM - 5:00 PM',
      status: 'Lagging...',
    },
  ];

  const pillItems = [
    { label: 'Daily Attendance', delay: CUES.s1.pillAttendance },
    { label: 'Task Tracking', delay: CUES.s1.pillTasks },
    { label: 'Monthly Listing Goals', delay: CUES.s1.pillGoals },
    { label: 'Weekly School Reports', delay: CUES.s1.pillSchool },
    { label: 'Intern Turnover Docs', delay: CUES.s1.pillTurnover },
  ];

  const menuPop = spring({
    frame: Math.max(0, frame - CUES.s1.contextMenuOpen),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  return (
    <StageBackdrop>
      {!isRevealPhase && chaosOpacity > 0.005 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: chaosOpacity,
            }}
          >
            <div
              style={{
                width: 1540,
                height: 850,
                transform: `scale(${docScale})`,
                borderRadius: 18,
              border: '1.5px solid rgba(244, 63, 94, 0.5)',
              backgroundColor: '#F8FAFC',
              color: '#1E293B',
              boxShadow: '0 32px 88px rgba(0, 0, 0, 0.72)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
            }}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderBottom: '1px solid #E2E8F0',
                padding: '12px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 8,
                    backgroundColor: '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                  }}
                >
                  <FileText size={19} />
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}>
                    APG Daily Progress Report - 2026 (Shared)
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748B', display: 'flex', gap: 14 }}>
                    <span>File</span>
                    <span>Edit</span>
                    <span>View</span>
                    <span>Insert</span>
                    <span>Format</span>
                    <span>Tools</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '6px 12px',
                    borderRadius: 999,
                    backgroundColor: showTypingLag || statusFlicker === 1 ? '#FEF2F2' : '#FFFBEB',
                    border: showTypingLag || statusFlicker === 1 ? '1px solid #FCA5A5' : '1px solid #FDE68A',
                    color: showTypingLag || statusFlicker === 1 ? '#B91C1C' : '#92400E',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {showTypingLag ? <AlertTriangle size={14} /> : <Clock size={14} />}
                  <span>
                    {showTypingLag
                      ? 'Saving... High traffic — typing lag!'
                      : '24 interns editing · syncing slowly...'}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {avatars.map((a, i) => {
                    const pulse = 1 + Math.sin(frame * 0.14 + i * 0.9) * 0.09;
                    return (
                      <div
                        key={a.initials}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 999,
                          backgroundColor: a.color,
                          border: '2px solid #FFFFFF',
                          marginLeft: i === 0 ? 0 : -8,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 10.5,
                          fontWeight: 800,
                          color: '#0F172A',
                          transform: `scale(${pulse})`,
                        }}
                      >
                        {a.initials}
                      </div>
                    );
                  })}
                  <div
                    style={{
                      marginLeft: 8,
                      padding: '4px 10px',
                      borderRadius: 999,
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #93C5FD',
                      color: '#1D4ED8',
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <Users size={13} />
                    <span>24 editors active</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
              <div
                style={{
                  width: 270,
                  backgroundColor: '#F1F5F9',
                  borderRight: showManyTabsHighlight
                    ? '2px solid #DC2626'
                    : '1px solid #CBD5E1',
                  padding: '12px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '4px 6px',
                    fontSize: 11.5,
                    fontWeight: 800,
                    color: '#334155',
                    textTransform: 'uppercase',
                  }}
                >
                  <span>Document Tabs</span>
                  <span
                    style={{
                      padding: '2px 7px',
                      borderRadius: 999,
                      backgroundColor: showManyTabsHighlight ? '#DC2626' : '#E2E8F0',
                      color: showManyTabsHighlight ? '#FFFFFF' : '#475569',
                      fontSize: 10.5,
                    }}
                  >
                    148 tabs
                  </span>
                </div>

                {docTabs.map((tab, tIdx) => {
                  const tabEnter = spring({
                    frame: Math.max(0, frame - tIdx * 2),
                    fps,
                    config: { damping: 16, stiffness: 150 },
                  });
                  return (
                    <div
                      key={tab.label}
                      style={{
                        opacity: tabEnter,
                        transform: `translateY(${interpolate(tabEnter, [0, 1], [10, 0])}px)`,
                        padding: '7px 10px',
                        borderRadius: 8,
                        backgroundColor: tab.active
                          ? '#DBEAFE'
                          : tab.group && showManyTabsHighlight
                          ? '#FEE2E2'
                          : '#FFFFFF',
                        border: tab.active
                          ? '1px solid #3B82F6'
                          : tab.group && showManyTabsHighlight
                          ? '1px solid #FCA5A5'
                          : '1px solid #E2E8F0',
                        fontSize: 12,
                        fontWeight: tab.active ? 700 : 500,
                        color: tab.active ? '#1E3A8A' : '#475569',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>{tab.label}</span>
                      {tab.badge && (
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: '#DC2626',
                            backgroundColor: '#FEE2E2',
                            padding: '1px 6px',
                            borderRadius: 999,
                          }}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  flex: 1,
                  padding: '22px 28px',
                  backgroundColor: '#E2E8F0',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    backgroundColor: '#FFFFFF',
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    padding: '22px 26px',
                    boxShadow: '0 6px 22px rgba(15, 23, 42, 0.08)',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 14,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 19, fontWeight: 800, color: '#0F172A' }}>
                        NOVEMBER 27, 2026 (FRIDAY) — DAILY PROGRESS LOGS
                      </div>
                      <div style={{ fontSize: 12.5, color: '#64748B' }}>
                        Tab 148 of 148 · Manual Google Docs Table (24 interns editing simultaneously)
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 11px',
                        borderRadius: 8,
                        backgroundColor: '#FEF2F2',
                        border: '1px solid #FECACA',
                        color: '#B91C1C',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      <FileSpreadsheet size={14} />
                      <span>Manual Table Formatting Required</span>
                    </div>
                  </div>

                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: 13.5,
                      border: '1px solid #94A3B8',
                    }}
                  >
                    <thead>
                      <tr style={{ backgroundColor: '#F1F5F9', color: '#0F172A' }}>
                        <th style={{ padding: '10px 12px', border: '1px solid #94A3B8', width: 150 }}>
                          INTERN NAME
                        </th>
                        <th style={{ padding: '10px 14px', border: '1px solid #94A3B8' }}>
                          TASKS & DELIVERABLES
                        </th>
                        <th style={{ padding: '10px 12px', border: '1px solid #94A3B8', width: 175 }}>
                          TIME
                        </th>
                        <th style={{ padding: '10px 12px', border: '1px solid #94A3B8', width: 130 }}>
                          STATUS
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {docRows.map((row, rIdx) => {
                        const liveTagOffset = Math.sin(frame * 0.08 + rIdx * 1.4) * 6;
                        return (
                          <tr
                            key={row.intern}
                            style={{
                              backgroundColor: row.merged
                                ? '#FEF2F2'
                                : row.isLagging
                                ? '#FFFBEB'
                                : '#FFFFFF',
                            }}
                          >
                            <td
                              style={{
                                padding: '13px 12px',
                                border: '1px solid #94A3B8',
                                fontWeight: 700,
                                position: 'relative',
                              }}
                            >
                              <span>{row.intern}</span>
                              <span
                                style={{
                                  position: 'absolute',
                                  top: 3,
                                  right: 5,
                                  transform: `translateX(${liveTagOffset}px)`,
                                  fontSize: 9.5,
                                  fontWeight: 700,
                                  padding: '1px 5px',
                                  borderRadius: 4,
                                  backgroundColor: row.cursorColor,
                                  color: '#FFFFFF',
                                }}
                              >
                                {row.intern}
                              </span>
                            </td>
                            <td
                              colSpan={row.merged ? 2 : 1}
                              style={{
                                padding: '13px 14px',
                                border: row.merged ? '2px dashed #DC2626' : '1px solid #94A3B8',
                                position: 'relative',
                                color: row.merged ? '#B91C1C' : '#1E293B',
                                fontWeight: row.merged ? 700 : 400,
                              }}
                            >
                              <span>{row.task}</span>
                              {(row.isLagging || rIdx === 2) && (
                                <span
                                  style={{
                                    display: 'inline-block',
                                    width: 2.5,
                                    height: 16,
                                    backgroundColor: row.cursorColor,
                                    marginLeft: 3,
                                    verticalAlign: 'middle',
                                    opacity: cursorBlink ? 1 : 0,
                                  }}
                                />
                              )}
                            </td>
                            {!row.merged && (
                              <td
                                style={{
                                  padding: '13px 12px',
                                  border: '1px solid #94A3B8',
                                  fontFamily: FONTS.mono,
                                  fontSize: 12,
                                }}
                              >
                                {row.time}
                              </td>
                            )}
                            <td
                              style={{
                                padding: '13px 12px',
                                border: '1px solid #94A3B8',
                                fontSize: 12,
                                fontWeight: 600,
                                color: row.status.includes('...') ? '#B91C1C' : '#334155',
                              }}
                            >
                              {row.status}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {showContextMenu && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 515,
                        top: 255,
                        width: 245,
                        borderRadius: 10,
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        boxShadow: '0 20px 48px rgba(15, 23, 42, 0.28)',
                        padding: 6,
                        transform: `scale(${menuPop})`,
                        zIndex: 30,
                      }}
                    >
                      <div
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 9,
                          fontSize: 13,
                          fontWeight: 600,
                          color: !isMergedDemo ? '#1D4ED8' : '#334155',
                          backgroundColor: !isMergedDemo ? '#EFF6FF' : 'transparent',
                        }}
                      >
                        <PlusSquare size={15} />
                        <span>Insert row below</span>
                      </div>
                      <div
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 9,
                          fontSize: 13,
                          fontWeight: 700,
                          color: isMergedDemo ? '#FFFFFF' : '#334155',
                          backgroundColor: isMergedDemo ? '#DC2626' : 'transparent',
                        }}
                      >
                        <Merge size={15} />
                        <span>Merge cells</span>
                      </div>
                      <div
                        style={{
                          padding: '8px 12px',
                          fontSize: 12.5,
                          color: '#64748B',
                          borderTop: '1px solid #E2E8F0',
                          marginTop: 4,
                        }}
                      >
                        Distribute columns · Format table
                      </div>
                    </div>
                  )}

                  {showFridayBanner && (
                    <div
                      style={{
                        position: 'relative',
                        overflow: 'hidden',
                        marginTop: 22,
                        padding: '14px 20px',
                        borderRadius: 12,
                        backgroundColor: '#18181B',
                        border: `1.5px solid ${COLORS.gold}`,
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxShadow: '0 16px 38px rgba(0,0,0,0.32)',
                      }}
                    >
                      <div style={{ fontSize: 15, fontWeight: 700 }}>
                        Friday 4:55 PM — Hours lost rewriting scattered Google Doc tables into{' '}
                        <span style={{ color: COLORS.gold }}>
                          Weekly School Reports & Handover Sheets
                        </span>
                      </div>
                      <span
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#FCA5A5',
                        }}
                      >
                        MANUAL REWORK
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: guideX,
              top: guideY,
              zIndex: 55,
              pointerEvents: 'none',
            }}
          >
            <MousePointer2
              size={28}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={2}
              style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.55))' }}
            />
          </div>
        </div>
      )}

      {isRevealPhase && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: revealScale,
            transform: `scale(${interpolate(frame, [CUES.s1.logoReveal, 1355], [0.97, 1.03], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })})`,
          }}
        >
          <div
            style={{
              width: 126,
              height: 126,
              borderRadius: 28,
              overflow: 'hidden',
              border: '2px solid rgba(229, 184, 92, 0.85)',
              boxShadow:
                '0 22px 60px rgba(229, 184, 92, 0.28), 0 0 0 6px rgba(229, 184, 92, 0.12)',
              backgroundColor: '#141416',
              marginBottom: 28,
              position: 'relative',
            }}
          >
            <img
              src={staticFile('daily.png')}
              alt="APG Daily Progress Report"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <SpecularSweep period={90} strength={0.32} />
          </div>

          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              fontFamily: FONTS.tech,
              fontSize: 52,
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              marginBottom: 16,
              padding: '2px 8px',
            }}
          >
              <span style={{ color: COLORS.gold }}>APG</span>
              <span style={{ color: '#FFFFFF' }}>DAILY PROGRESS REPORT</span>
            </div>

          <div
            style={{
              width: interpolate(revealScale, [0, 1], [0, 420]),
              height: 3,
              background: GOLD_GRADIENT,
              borderRadius: 999,
              marginBottom: 22,
            }}
          />

          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 28,
              fontWeight: 500,
              color: '#D4D4D8',
              marginBottom: 38,
            }}
          >
            One fast, structured workspace for every intern.
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            {pillItems.map((item) => {
              const p = spring({
                frame: Math.max(0, frame - item.delay),
                fps,
                config: { damping: 16, stiffness: 155 },
              });
              const isLit = frame >= item.delay && frame < item.delay + 50;
              return (
                <div
                  key={item.label}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px)`,
                    padding: '10px 20px',
                    borderRadius: 999,
                    backgroundColor: isLit ? 'rgba(229, 184, 92, 0.22)' : COLORS.surfaceBg,
                    border: isLit
                      ? `1.5px solid ${COLORS.gold}`
                      : '1px solid rgba(229, 184, 92, 0.5)',
                    color: isLit ? '#FFFFFF' : COLORS.goldLight,
                    fontFamily: FONTS.sans,
                    fontSize: 15,
                    fontWeight: 600,
                    boxShadow: isLit
                      ? '0 0 22px rgba(229, 184, 92, 0.32)'
                      : '0 10px 26px rgba(0,0,0,0.45)',
                  }}
                >
                  {item.label}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </StageBackdrop>
  );
};
