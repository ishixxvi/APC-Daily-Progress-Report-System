import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Check } from 'lucide-react';
import { COLORS } from '../theme';
import { CUES } from '../timeline';
import { ACTIVE_INTERNS, BASE_TABLE_TASKS } from '../data/demoData';
import { AppBentoCards, AppHeader, AppTaskTable } from '../components/AppShell';
import {
  BrowserWindow,
  computeCamera,
  CursorTargetStep,
  DomCursor,
  KineticSectionStinger,
  StageBackdrop,
} from '../components/Stage';

export const Scene04Attendance: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camera = computeCamera(frame, fps, [
    { frame: 0, scale: 1.06, x: 0, y: 0, rotateX: 1.8, rotateY: -1.6 },
    { frame: CUES.s4.focusAddCard, scale: 1.24, x: -410, y: 155, rotateX: 1.0, rotateY: -0.4 },
    { frame: CUES.s4.panToIshiRow, scale: 1.12, x: 0, y: -230, rotateX: 1.4, rotateY: -1.4 },
  ]);

  const isDropdownOpen = frame >= CUES.s4.clickInput && frame < CUES.s4.clickAddToday;
  const dropdownAge = Math.max(0, frame - CUES.s4.clickInput);
  const typedChars =
    frame >= CUES.s4.typeIshi && frame < CUES.s4.clickSelectAll
      ? Math.min(4, Math.floor((frame - CUES.s4.typeIshi) / 9) + 1)
      : 0;
  const searchVal =
    frame >= CUES.s4.typeIshi && frame < CUES.s4.clickSelectAll
      ? 'ISHI'.slice(0, typedChars)
      : '';
  const isInternInputFocused =
    frame >= CUES.s4.clickInput && frame < CUES.s4.checkIshi;
  const isIshiChecked = frame >= CUES.s4.checkIshi && frame < CUES.s4.clickAddToday;
  const isSelectAllLit = frame >= CUES.s4.clickSelectAll && frame < CUES.s4.highlightDuplicate;
  const isDupLit = frame >= CUES.s4.highlightDuplicate && frame < CUES.s4.clickAddToday;
  const isIshiAdded = frame >= CUES.s4.clickAddToday;

  const alreadyPresent = new Set(['DEIGN', 'LORRAINE', 'NARCISO']);

  const displayedRoster =
    searchVal && frame < CUES.s4.clickSelectAll
      ? ACTIVE_INTERNS.filter((p) => p.display_name.includes(searchVal))
      : ACTIVE_INTERNS.slice(0, 8);

  const steps: CursorTargetStep[] = [
    { frame: CUES.s4.focusAddCard + 10, target: 'add-intern-card', click: false },
    { frame: CUES.s4.clickInput, target: 'add-intern-input', click: true },
    { frame: CUES.s4.checkIshi, target: 'intern-check-ISHI', click: true },
    { frame: CUES.s4.clickSelectAll, target: 'select-all-btn', click: true },
    { frame: CUES.s4.highlightDuplicate, target: 'intern-present-DEIGN', click: false },
    { frame: CUES.s4.clickAddToday, target: 'add-today-btn', click: true },
    { frame: CUES.s4.panToIshiRow + 15, target: 'task-ishi-added-default', click: false },
  ];

  const dropdownEl = isDropdownOpen ? (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: '100%',
        marginTop: 8,
        zIndex: 70,
        borderRadius: 16,
        border: '1.5px solid rgba(229, 184, 92, 0.72)',
        backgroundColor: '#121318',
        boxShadow: '0 24px 58px rgba(0,0,0,0.92)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '8px 14px',
          backgroundColor: '#1A1B1F',
          borderBottom: `1px solid ${COLORS.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 11,
        }}
      >
        <span style={{ fontWeight: 600, color: COLORS.textSecondary }}>
          Active Interns (9 available)
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            data-target="select-all-btn"
            style={{
              fontWeight: 700,
              color: isSelectAllLit ? '#09090B' : COLORS.gold,
              backgroundColor: isSelectAllLit ? COLORS.gold : 'transparent',
              padding: '2px 7px',
              borderRadius: 6,
            }}
          >
            Select All
          </span>
          <span style={{ color: '#52525B' }}>|</span>
          <span style={{ color: COLORS.textMuted, fontWeight: 600 }}>Clear</span>
        </div>
      </div>

      <div
        style={{
          padding: 10,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 8,
        }}
      >
        {displayedRoster.map((intern, rIdx) => {
          const isPresent = alreadyPresent.has(intern.display_name);
          const isChecked =
            intern.display_name === 'ISHI'
              ? isIshiChecked
              : !isPresent && isSelectAllLit;

          const itemPop = spring({
            frame: Math.max(0, dropdownAge - rIdx * 2),
            fps,
            config: { damping: 16, stiffness: 140 },
          });

          if (isPresent) {
            const litDup = isDupLit && intern.display_name === 'DEIGN';
            return (
              <div
                key={intern.employee_no}
                data-target={`intern-present-${intern.display_name}`}
                style={{
                  opacity: itemPop,
                  transform: `translateY(${interpolate(itemPop, [0, 1], [8, 0])}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 10px',
                  borderRadius: 9,
                  border: litDup ? '1.5px solid rgba(229, 184, 92, 0.7)' : '1px solid #26272E',
                  backgroundColor: '#18191D',
                  color: '#52525B',
                  fontSize: 11.5,
                }}
              >
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 4,
                    backgroundColor: '#232429',
                    border: '1px solid #2E3036',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Check size={10} color="#71717A" strokeWidth={3} />
                </span>
                <span style={{ fontWeight: 500 }}>{intern.display_name}</span>
              </div>
            );
          }

          return (
            <div
              key={intern.employee_no}
              data-target={`intern-check-${intern.display_name}`}
              style={{
                opacity: itemPop,
                transform: `translateY(${interpolate(itemPop, [0, 1], [8, 0])}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 10px',
                borderRadius: 9,
                border: isChecked ? `1px solid ${COLORS.gold}` : `1px solid ${COLORS.border}`,
                backgroundColor: isChecked ? 'rgba(229, 184, 92, 0.18)' : COLORS.surfaceBg,
                color: isChecked ? COLORS.goldLight : '#E4E4E7',
                fontSize: 11.5,
                fontWeight: isChecked ? 700 : 500,
              }}
            >
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  backgroundColor: isChecked ? COLORS.gold : COLORS.cardBg,
                  border: isChecked ? `1px solid ${COLORS.gold}` : '1px solid #52525B',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {isChecked && <Check size={10} color="#09090B" strokeWidth={3} />}
              </span>
              <span>{intern.display_name}</span>
            </div>
          );
        })}
      </div>
    </div>
  ) : null;

  const tableTasks = isIshiAdded
    ? [
      ...BASE_TABLE_TASKS,
      {
        id: 'ishi-added-default',
        person: 'ISHI',
        task: 'Look for listings and inquiries',
        time: '',
        listingsCount: 0,
        inquiriesCount: 0,
        isListingRow: true,
        status: 'In progress' as const,
      },
    ]
    : BASE_TABLE_TASKS;

  return (
    <StageBackdrop>
      <BrowserWindow camera={camera}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <AppHeader selectedYear={2026} />
          <div style={{ padding: '16px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <AppBentoCards
              highlightCard="add"
              internInputValue={searchVal}
              selectedToAddCount={isSelectAllLit ? 5 : isIshiChecked ? 1 : 0}
              internDropdownContent={dropdownEl}
              isInternInputFocused={isInternInputFocused}
            />
            <AppTaskTable
              tasks={tableTasks}
              highlightInternGroup={isIshiAdded ? 'ISHI' : null}
            />
          </div>
        </div>
      </BrowserWindow>

      <KineticSectionStinger step="04" title="Daily Office Attendance" />
      <DomCursor steps={steps} initialPos={[960, 420]} />
    </StageBackdrop>
  );
};
