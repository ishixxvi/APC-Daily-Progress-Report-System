import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { COLORS, FONTS, GOLD_BTN_GRADIENT } from '../theme';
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

export const Scene02Calendar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camera = computeCamera(frame, fps, [
    { frame: 0, scale: 0.98, x: 0, y: 0, rotateX: 1.8, rotateY: -2.0 },
    { frame: CUES.s2.todayHighlight - 20, scale: 1.28, x: 460, y: 270, rotateX: 1.2, rotateY: -0.8 },
    { frame: CUES.s2.clickYear - 18, scale: 1.38, x: 560, y: 275, rotateX: 1.0, rotateY: -0.4 },
    { frame: CUES.s2.clickCalendar - 20, scale: 1.32, x: 460, y: 195, rotateX: 1.0, rotateY: -0.6 },
    { frame: CUES.s2.clickAllDays + 20, scale: 1.06, x: 0, y: -15, rotateX: 1.6, rotateY: -1.6 },
  ]);

  const showYearDropdown = frame >= CUES.s2.clickYear && frame < CUES.s2.closeYear;
  const activeYear =
    frame < CUES.s2.select2025
      ? 2026
      : frame < CUES.s2.select2026
      ? 2025
      : frame < CUES.s2.select2027
      ? 2026
      : frame < CUES.s2.closeYear
      ? 2027
      : 2026;

  const showCalendar = frame >= CUES.s2.clickCalendar && frame < CUES.s2.clickAllDays;
  const isAllDays = frame >= CUES.s2.clickAllDays;
  const isDecember =
    frame >= CUES.s2.clickNextMonth && frame < CUES.s2.clickTodayBtn;
  const activeCalendarMonth = isDecember ? 'December 2026' : 'November 2026';

  const loggedDays = new Set([
    2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 16, 17, 18, 19, 20, 23, 24, 25, 26, 27,
  ]);

  const steps: CursorTargetStep[] = [
    { frame: CUES.s2.todayHighlight, target: 'calendar-btn', click: false },
    { frame: CUES.s2.clickYear, target: 'year-btn', click: true },
    { frame: CUES.s2.select2025, target: 'year-2025', click: true },
    { frame: CUES.s2.select2026, target: 'year-2026', click: true },
    { frame: CUES.s2.select2027, target: 'year-2027', click: true },
    { frame: CUES.s2.clickCalendar, target: 'calendar-btn', click: true },
    { frame: CUES.s2.pointToday, target: 'cal-day-27', click: false },
    { frame: CUES.s2.pointLogged, target: 'cal-day-25', click: false },
    { frame: CUES.s2.clickNextMonth, target: 'cal-next-month', click: true },
    { frame: CUES.s2.clickTodayBtn, target: 'cal-today-btn', click: true },
    { frame: CUES.s2.clickAllDays, target: 'cal-all-days-btn', click: true },
    { frame: CUES.s2.clickAllDays + 24, target: 'all-days-divider', click: false, hoverGlow: false },
  ];

  const yearPopover = showYearDropdown ? (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: '100%',
        marginTop: 8,
        zIndex: 60,
        width: 158,
        borderRadius: 14,
        backgroundColor: COLORS.cardBg,
        border: '1.5px solid rgba(229, 184, 92, 0.6)',
        boxShadow: '0 18px 46px rgba(0,0,0,0.82)',
        padding: 6,
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
      }}
    >
      {[2028, 2027, 2026, 2025].map((yr, idx) => {
        const isActive = yr === activeYear;
        const isFuture = yr >= 2027;
        const rowPop = spring({
          frame: Math.max(0, frame - CUES.s2.clickYear - idx * 2),
          fps,
          config: { damping: 16, stiffness: 150 },
        });
        return (
          <div
            key={yr}
            data-target={`year-${yr}`}
            style={{
              opacity: rowPop,
              transform: `translateY(${interpolate(rowPop, [0, 1], [6, 0])}px)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px',
              borderRadius: 9,
              backgroundColor: isActive ? 'rgba(229, 184, 92, 0.22)' : 'transparent',
              border: isActive ? '1px solid rgba(229, 184, 92, 0.6)' : '1px solid transparent',
              fontFamily: FONTS.mono,
              fontSize: 13,
              fontWeight: 700,
              color: isActive ? COLORS.goldLight : '#E4E4E7',
            }}
          >
            <span>{yr}</span>
            {isFuture && (
              <span
                style={{
                  fontSize: 9,
                  fontFamily: FONTS.tech,
                  color: COLORS.gold,
                  backgroundColor: COLORS.surfaceBg,
                  padding: '2px 5px',
                  borderRadius: 5,
                }}
              >
                AUTO
              </span>
            )}
          </div>
        );
      })}
    </div>
  ) : null;

  const leadingBlanks = isDecember ? 2 : 0;
  const totalMonthDays = isDecember ? 31 : 30;
  const calAge = Math.max(0, frame - CUES.s2.clickCalendar);

  const calendarPopover = showCalendar ? (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: '100%',
        marginTop: 8,
        zIndex: 60,
        width: 336,
        borderRadius: 16,
        backgroundColor: COLORS.cardBg,
        border: '1.5px solid rgba(229, 184, 92, 0.6)',
        boxShadow: '0 22px 54px rgba(0,0,0,0.88)',
        padding: 14,
        color: '#F4F4F6',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 10,
          marginBottom: 10,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <div style={{ padding: 4, borderRadius: 6, backgroundColor: COLORS.surfaceBg }}>
          <ChevronLeft size={15} color={COLORS.textMuted} />
        </div>
        <div
          style={{
            fontFamily: FONTS.tech,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          {activeCalendarMonth.split(' ')[0]}{' '}
          <span style={{ color: COLORS.gold, fontFamily: FONTS.mono }}>2026</span>
        </div>
        <div
          data-target="cal-next-month"
          style={{
            padding: 4,
            borderRadius: 6,
            backgroundColor:
              frame >= CUES.s2.clickNextMonth - 12 && frame < CUES.s2.clickNextMonth + 25
                ? 'rgba(229, 184, 92, 0.28)'
                : COLORS.surfaceBg,
          }}
        >
          <ChevronRight size={15} color={COLORS.gold} />
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 4,
          marginBottom: 6,
          textAlign: 'center',
        }}
      >
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d, i) => (
          <div
            key={d}
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: i === 0 || i === 6 ? '#52525B' : COLORS.textMuted,
            }}
          >
            {d}
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 4,
        }}
      >
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <div key={`blank-${i}`} style={{ height: 28 }} />
        ))}
        {Array.from({ length: totalMonthDays }, (_, i) => i + 1).map((dayNum, dIdx) => {
          const colIndex = (leadingBlanks + dayNum - 1) % 7;
          const isToday = !isDecember && dayNum === 27;
          const isLogged = !isDecember && loggedDays.has(dayNum);
          const isWknd = colIndex === 0 || colIndex === 6;
          const dayPop = spring({
            frame: Math.max(0, calAge - Math.floor(dIdx / 2)),
            fps,
            config: { damping: 16, stiffness: 145 },
          });
          return (
            <div
              key={dayNum}
              data-target={`cal-day-${dayNum}`}
              style={{
                position: 'relative',
                overflow: 'hidden',
                opacity: dayPop,
                transform: `scale(${interpolate(dayPop, [0, 1], [0.82, 1])})`,
                height: 28,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONTS.mono,
                fontSize: 11,
                fontWeight: isToday ? 800 : isLogged ? 600 : 400,
                background: isToday
                  ? GOLD_BTN_GRADIENT
                  : isLogged
                  ? 'rgba(229, 184, 92, 0.18)'
                  : 'transparent',
                color: isToday
                  ? '#09090B'
                  : isLogged
                  ? COLORS.goldLight
                  : isWknd
                  ? '#52525B'
                  : '#D4D4D8',
                border:
                  isLogged && !isToday
                    ? '1px solid rgba(229, 184, 92, 0.4)'
                    : '1px solid transparent',
              }}
            >
              {dayNum}
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 10,
          paddingTop: 10,
          borderTop: `1px solid ${COLORS.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div
          data-target="cal-today-btn"
          style={{
            padding: '5px 12px',
            borderRadius: 8,
            backgroundColor:
              frame >= CUES.s2.clickTodayBtn - 12 && frame < CUES.s2.clickTodayBtn + 20
                ? 'rgba(229,184,92,0.32)'
                : COLORS.surfaceBg,
            border: '1px solid rgba(229,184,92,0.55)',
            color: COLORS.gold,
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          Today
        </div>
        <div
          data-target="cal-all-days-btn"
          style={{
            padding: '5px 12px',
            borderRadius: 8,
            backgroundColor:
              frame >= CUES.s2.clickAllDays - 15 && frame < CUES.s2.clickAllDays
                ? COLORS.gold
                : COLORS.surfaceBg,
            border: '1px solid rgba(229,184,92,0.55)',
            color:
              frame >= CUES.s2.clickAllDays - 15 && frame < CUES.s2.clickAllDays
                ? '#09090B'
                : '#F4F4F6',
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          View All Days
        </div>
      </div>
    </div>
  ) : null;

  return (
    <StageBackdrop>
      <BrowserWindow camera={camera}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <AppHeader
            selectedYear={activeYear}
            highlightButton={showYearDropdown ? 'year' : showCalendar ? 'calendar' : null}
            dateLabel={
              isAllDays ? (
                <>
                  November <span style={{ color: COLORS.gold }}>— All Days</span>
                </>
              ) : (
                <>
                  November 27 <span style={{ color: COLORS.gold }}>(Friday)</span>
                </>
              )
            }
            yearDropdownContent={yearPopover}
            calendarContent={calendarPopover}
          />
          <div style={{ padding: '16px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <AppBentoCards />
            <AppTaskTable
              tasks={BASE_TABLE_TASKS}
              viewingLabel={isAllDays ? 'November 2026 · All Days' : 'November 27, 2026 (Friday)'}
              showAllDaysDivider={isAllDays}
            />
          </div>
        </div>
      </BrowserWindow>

      <KineticSectionStinger step="02" title="Smart Calendar & View Options" />
      <DomCursor steps={steps} initialPos={[780, 480]} />
    </StageBackdrop>
  );
};
