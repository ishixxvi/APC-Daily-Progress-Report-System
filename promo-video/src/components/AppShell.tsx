import React from 'react';
import {
  Calendar,
  CheckSquare,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Download,
  GraduationCap,
  Plus,
  Search,
  Square,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { staticFile, useCurrentFrame } from 'remotion';
import {
  COLORS,
  FONTS,
  GOLD_BTN_GRADIENT,
  GOLD_GRADIENT,
  GOLD_HAIRLINE_GRADIENT,
} from '../theme';
import { DemoTaskItem } from '../data/demoData';

export interface AppHeaderProps {
  selectedYear?: number;
  dateLabel?: React.ReactNode;
  highlightButton?: 'year' | 'calendar' | 'download' | 'school' | 'turnover' | null;
  calendarContent?: React.ReactNode;
  yearDropdownContent?: React.ReactNode;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  selectedYear = 2026,
  dateLabel,
  highlightButton = null,
  calendarContent,
  yearDropdownContent,
}) => {
  const frame = useCurrentFrame();
  const focusPulse = 1.0075 + Math.sin(frame * 0.12) * 0.0075;

  return (
    <header
      style={{
        position: 'relative',
        zIndex: 30,
        backgroundColor: COLORS.cardBg,
        borderBottom: `1px solid ${COLORS.border}`,
        boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
      }}
    >
      <div style={{ height: 3, width: '100%', background: GOLD_HAIRLINE_GRADIENT }} />

      <div
        style={{
          backgroundColor: COLORS.headerBand,
          borderBottom: `1px solid ${COLORS.innerBorder}`,
          padding: '10px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              overflow: 'hidden',
              border: '1px solid rgba(229, 184, 92, 0.7)',
              boxShadow: '0 2px 12px rgba(229, 184, 92, 0.22)',
              backgroundColor: '#1A1B1E',
              flexShrink: 0,
            }}
          >
            <img
              src={staticFile('daily.png')}
              alt="APG Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div
            style={{
              fontFamily: FONTS.tech,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span style={{ color: COLORS.gold }}>APG</span>
            <span style={{ color: '#FFFFFF' }}>DAILY PROGRESS REPORT</span>
          </div>
        </div>

        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            color: COLORS.textMuted,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 999,
              backgroundColor: '#10B981',
              display: 'inline-block',
            }}
          />
          <span>ALPHA PREMIER GROUP OF COMPANIES</span>
        </div>
      </div>

      <div
        style={{
          backgroundColor: COLORS.cardBg,
          padding: '10px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <div
              data-target="year-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: COLORS.surfaceBg,
                border:
                  highlightButton === 'year'
                    ? `2px solid ${COLORS.gold}`
                    : '1px solid rgba(229, 184, 92, 0.45)',
                boxShadow:
                  highlightButton === 'year'
                    ? '0 0 0 4px rgba(229, 184, 92, 0.25), 0 0 18px rgba(229, 184, 92, 0.35)'
                    : 'none',
                transform: highlightButton === 'year' ? `scale(${focusPulse})` : 'none',
                borderRadius: 999,
                padding: '6px 13px',
                fontSize: 12,
              }}
            >
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: COLORS.textMuted,
                }}
              >
                Year:
              </span>
              <span style={{ fontFamily: FONTS.mono, fontWeight: 700, color: '#F4F4F6' }}>
                {selectedYear}
              </span>
              <ChevronDown size={13} color={COLORS.textMuted} />
            </div>
            {yearDropdownContent}
          </div>

          <div style={{ position: 'relative' }}>
            <div
              data-target="calendar-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                backgroundColor: COLORS.surfaceBg,
                border:
                  highlightButton === 'calendar'
                    ? `2px solid ${COLORS.gold}`
                    : '1px solid rgba(229, 184, 92, 0.45)',
                boxShadow:
                  highlightButton === 'calendar'
                    ? '0 0 0 4px rgba(229, 184, 92, 0.25), 0 0 18px rgba(229, 184, 92, 0.35)'
                    : 'none',
                transform: highlightButton === 'calendar' ? `scale(${focusPulse})` : 'none',
                borderRadius: 999,
                padding: '6px 14px',
                fontSize: 12,
              }}
            >
              <Calendar size={14} color={COLORS.gold} />
              <span style={{ fontFamily: FONTS.display, fontWeight: 700, color: '#F4F4F6' }}>
                {dateLabel || (
                  <>
                    November 27 <span style={{ color: COLORS.gold }}>(Friday)</span>
                  </>
                )}
              </span>
              <ChevronDown size={14} color={COLORS.textMuted} />
            </div>
            {calendarContent}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            data-target="download-report-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 999,
              background: GOLD_BTN_GRADIENT,
              color: '#09090B',
              fontSize: 12,
              fontWeight: 700,
              boxShadow:
                highlightButton === 'download'
                  ? '0 0 0 4px rgba(229, 184, 92, 0.38), 0 4px 18px rgba(229, 184, 92, 0.45)'
                  : '0 2px 12px rgba(229, 184, 92, 0.28)',
              transform: highlightButton === 'download' ? `scale(${focusPulse})` : 'none',
            }}
          >
            <Download size={14} strokeWidth={2.3} color="#09090B" />
            <span>Download Report</span>
          </div>

          <div
            data-target="school-report-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 999,
              backgroundColor: COLORS.surfaceBg,
              border:
                highlightButton === 'school'
                  ? `2px solid ${COLORS.gold}`
                  : '1px solid rgba(229, 184, 92, 0.5)',
              color: COLORS.gold,
              fontSize: 12,
              fontWeight: 700,
              boxShadow:
                highlightButton === 'school'
                  ? '0 0 0 4px rgba(229, 184, 92, 0.28), 0 0 18px rgba(229, 184, 92, 0.35)'
                  : 'none',
              transform: highlightButton === 'school' ? `scale(${focusPulse})` : 'none',
            }}
          >
            <GraduationCap size={14} color={COLORS.gold} />
            <span>Weekly School Report</span>
          </div>

          <div
            data-target="turnover-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 999,
              backgroundColor: COLORS.surfaceBg,
              border:
                highlightButton === 'turnover'
                  ? `2px solid ${COLORS.gold}`
                  : '1px solid rgba(229, 184, 92, 0.5)',
              color: COLORS.gold,
              fontSize: 12,
              fontWeight: 700,
              boxShadow:
                highlightButton === 'turnover'
                  ? '0 0 0 4px rgba(229, 184, 92, 0.28), 0 0 18px rgba(229, 184, 92, 0.35)'
                  : 'none',
              transform: highlightButton === 'turnover' ? `scale(${focusPulse})` : 'none',
            }}
          >
            <ClipboardCheck size={14} color={COLORS.gold} />
            <span>Intern Turnover</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export interface AppBentoCardsProps {
  monthLabel?: string;
  listingsTotal?: number;
  inquiriesTotal?: number;
  topListerLabel?: string;
  topInquirerLabel?: string;
  activeInternCount?: number;
  internInputValue?: string;
  selectedToAddCount?: number;
  highlightCard?: 'listings' | 'inquiries' | 'both-kpi' | 'add' | 'manage' | null;
  pulseLeaderboard?: boolean;
  internDropdownContent?: React.ReactNode;
  isInternInputFocused?: boolean;
}

export const AppBentoCards: React.FC<AppBentoCardsProps> = ({
  monthLabel = 'November 2026',
  listingsTotal = 142,
  inquiriesTotal = 86,
  topListerLabel = 'DEIGN (24)',
  topInquirerLabel = 'DEIGN (16)',
  activeInternCount = 12,
  internInputValue = '',
  selectedToAddCount = 0,
  highlightCard = null,
  pulseLeaderboard = false,
  internDropdownContent,
  isInternInputFocused = false,
}) => {
  const frame = useCurrentFrame();
  const caretOn = frame % 16 < 9;
  const cardBreath = 1.0075 + Math.sin(frame * 0.12) * 0.0075;
  const listingsLit = highlightCard === 'listings' || highlightCard === 'both-kpi';
  const inquiriesLit = highlightCard === 'inquiries' || highlightCard === 'both-kpi';

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '3fr 3fr 6fr',
        gap: 12,
        alignItems: 'stretch',
      }}
    >
      <div
        data-target="kpi-listings-card"
        style={{
          borderRadius: 14,
          border: listingsLit
            ? `2px solid ${COLORS.gold}`
            : '1px solid rgba(229, 184, 92, 0.55)',
          backgroundColor: COLORS.surfaceBg,
          padding: 2,
          boxShadow: listingsLit
            ? '0 0 0 4px rgba(229, 184, 92, 0.25), 0 0 24px rgba(229, 184, 92, 0.3)'
            : '0 8px 24px rgba(0,0,0,0.45)',
          transform: listingsLit ? `scale(${cardBreath})` : 'none',
          display: 'flex',
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            flex: 1,
            borderRadius: 12,
            backgroundColor: COLORS.cardBg,
            border: `1px solid ${COLORS.innerBorder}`,
            padding: '10px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 6,
                    height: 14,
                    borderRadius: 999,
                    background: 'linear-gradient(180deg, #E5B85C 0%, #A67B13 100%)',
                    display: 'inline-block',
                  }}
                />
                <span
                  style={{
                    fontFamily: FONTS.tech,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#F4F4F6',
                  }}
                >
                  Total Listings
                </span>
              </div>
              <div style={{ fontSize: 11, color: COLORS.textMuted, paddingLeft: 12, marginTop: 2 }}>
                {monthLabel}
              </div>
            </div>
            <div
              style={{
                minWidth: 50,
                height: 38,
                padding: '0 10px',
                borderRadius: 10,
                backgroundColor: COLORS.surfaceBg,
                border: '1px solid rgba(229, 184, 92, 0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONTS.display,
                fontSize: 21,
                fontWeight: 700,
                color: COLORS.gold,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {listingsTotal}
            </div>
          </div>

          <div
            data-target="kpi-top-lister"
            style={{
              paddingTop: 7,
              borderTop: `1px solid ${COLORS.border}`,
              paddingLeft: 12,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: pulseLeaderboard ? '#FFFFFF' : COLORS.textMuted,
              backgroundColor: pulseLeaderboard ? 'rgba(229, 184, 92, 0.16)' : 'transparent',
              borderRadius: 6,
              paddingBottom: pulseLeaderboard ? 3 : 0,
            }}
          >
            TOP LISTER: <strong style={{ color: COLORS.gold, fontWeight: 800 }}>{topListerLabel}</strong>
          </div>
        </div>
      </div>

      <div
        data-target="kpi-inquiries-card"
        style={{
          borderRadius: 14,
          border: inquiriesLit
            ? `2px solid ${COLORS.gold}`
            : '1px solid rgba(229, 184, 92, 0.55)',
          backgroundColor: COLORS.surfaceBg,
          padding: 2,
          boxShadow: inquiriesLit
            ? '0 0 0 4px rgba(229, 184, 92, 0.25), 0 0 24px rgba(229, 184, 92, 0.3)'
            : '0 8px 24px rgba(0,0,0,0.45)',
          transform: inquiriesLit ? `scale(${cardBreath})` : 'none',
          display: 'flex',
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            flex: 1,
            borderRadius: 12,
            backgroundColor: COLORS.cardBg,
            border: `1px solid ${COLORS.innerBorder}`,
            padding: '10px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 6,
                    height: 14,
                    borderRadius: 999,
                    background: 'linear-gradient(180deg, #E5B85C 0%, #A67B13 100%)',
                    display: 'inline-block',
                  }}
                />
                <span
                  style={{
                    fontFamily: FONTS.tech,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#F4F4F6',
                  }}
                >
                  Total Inquiries
                </span>
              </div>
              <div style={{ fontSize: 11, color: COLORS.textMuted, paddingLeft: 12, marginTop: 2 }}>
                {monthLabel}
              </div>
            </div>
            <div
              style={{
                minWidth: 50,
                height: 38,
                padding: '0 10px',
                borderRadius: 10,
                backgroundColor: COLORS.surfaceBg,
                border: '1px solid rgba(229, 184, 92, 0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONTS.display,
                fontSize: 21,
                fontWeight: 700,
                color: COLORS.gold,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {inquiriesTotal}
            </div>
          </div>

          <div
            data-target="kpi-top-inquirer"
            style={{
              paddingTop: 7,
              borderTop: `1px solid ${COLORS.border}`,
              paddingLeft: 12,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: pulseLeaderboard ? '#FFFFFF' : COLORS.textMuted,
              backgroundColor: pulseLeaderboard ? 'rgba(229, 184, 92, 0.16)' : 'transparent',
              borderRadius: 6,
              paddingBottom: pulseLeaderboard ? 3 : 0,
            }}
          >
            TOP INQUIRER:{' '}
            <strong style={{ color: COLORS.gold, fontWeight: 800 }}>{topInquirerLabel}</strong>
          </div>
        </div>
      </div>

      <div
        data-target="add-intern-card"
        style={{
          borderRadius: 14,
          border:
            highlightCard === 'add'
              ? `2px solid ${COLORS.gold}`
              : '1px solid rgba(229, 184, 92, 0.55)',
          backgroundColor: COLORS.surfaceBg,
          padding: 2,
          boxShadow:
            highlightCard === 'add'
              ? '0 0 0 4px rgba(229, 184, 92, 0.25), 0 0 24px rgba(229, 184, 92, 0.28)'
              : '0 8px 24px rgba(0,0,0,0.45)',
          display: 'flex',
          position: 'relative',
          zIndex: 25,
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'visible',
            flex: 1,
            borderRadius: 12,
            backgroundColor: COLORS.cardBg,
            border: `1px solid ${COLORS.innerBorder}`,
            padding: '10px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                fontFamily: FONTS.tech,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#F4F4F6',
              }}
            >
              <Users size={14} color={COLORS.gold} />
              <span>Add Intern (Present in Office)</span>
            </div>

            <div
              data-target="manage-interns-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '3px 10px',
                borderRadius: 999,
                backgroundColor: COLORS.surfaceBg,
                border:
                  highlightCard === 'manage'
                    ? `2px solid ${COLORS.gold}`
                    : '1px solid rgba(229, 184, 92, 0.55)',
                color: COLORS.gold,
                fontSize: 11,
                fontWeight: 600,
                boxShadow:
                  highlightCard === 'manage' ? '0 0 0 4px rgba(229, 184, 92, 0.28)' : 'none',
                transform: highlightCard === 'manage' ? `scale(${cardBreath})` : 'none',
              }}
            >
              <UserPlus size={12} color={COLORS.gold} />
              <span>Manage Interns ({activeInternCount})</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <div
                data-target="add-intern-input"
                style={{
                  height: 32,
                  borderRadius: 999,
                  backgroundColor: COLORS.surfaceBg,
                  border: internDropdownContent || isInternInputFocused
                    ? `1.5px solid ${COLORS.gold}`
                    : `1px solid ${COLORS.controlBorder}`,
                  boxShadow: isInternInputFocused ? '0 0 0 3px rgba(229, 184, 92, 0.18)' : 'none',
                  padding: '0 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 12,
                }}
              >
                <span
                  style={{
                    color: internInputValue ? '#F4F4F6' : COLORS.textDim,
                    fontWeight: internInputValue ? 600 : 400,
                    textTransform: internInputValue ? 'uppercase' : 'none',
                  }}
                >
                  {internInputValue ||
                    (selectedToAddCount > 0
                      ? `${selectedToAddCount} intern${selectedToAddCount > 1 ? 's' : ''} selected (search or click Add)`
                      : 'Select interns or type name...')}
                  {isInternInputFocused && caretOn && (
                    <span style={{ color: COLORS.gold, fontWeight: 800, marginLeft: 1 }}>|</span>
                  )}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {selectedToAddCount > 0 && (
                    <span
                      style={{
                        padding: '1px 7px',
                        borderRadius: 999,
                        backgroundColor: 'rgba(229, 184, 92, 0.2)',
                        border: '1px solid rgba(229, 184, 92, 0.45)',
                        color: COLORS.gold,
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {selectedToAddCount}
                    </span>
                  )}
                  <ChevronDown size={14} color={COLORS.textMuted} />
                </div>
              </div>
              {internDropdownContent}
            </div>

            <div
              data-target="add-today-btn"
              style={{
                height: 32,
                padding: '0 15px',
                borderRadius: 999,
                background:
                  selectedToAddCount > 0 || internInputValue ? GOLD_BTN_GRADIENT : '#232429',
                color: selectedToAddCount > 0 || internInputValue ? '#09090B' : COLORS.textDim,
                fontSize: 12,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                whiteSpace: 'nowrap',
              }}
            >
              <Plus size={14} strokeWidth={2.3} />
              <span>
                {selectedToAddCount > 0
                  ? `Add ${selectedToAddCount} to Today's List`
                  : "Add to Today's List"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface AppTaskTableProps {
  tasks: DemoTaskItem[];
  viewingLabel?: string;
  searchQuery?: string;
  showAllDaysDivider?: boolean;
  editingTaskId?: string | null;
  editingTaskText?: string;
  showChecklistBtnForId?: string | null;
  highlightFooter?: boolean;
  highlightDelAbsenceId?: string | null;
  highlightPersonRemove?: string | null;
  highlightRowStatus?: string | null;
  openStatusMenuForId?: string | null;
  highlightedStatusOption?: 'In progress' | 'Blocked' | 'Completed' | null;
  highlightInternGroup?: string | null;
  newTaskTypingByPerson?: Record<string, string>;
  isSearchFocused?: boolean;
  editingTimeId?: string | null;
  focusedAddTaskPerson?: string | null;
}

export const AppTaskTable: React.FC<AppTaskTableProps> = ({
  tasks,
  viewingLabel = 'November 27, 2026 (Friday)',
  searchQuery = '',
  showAllDaysDivider = false,
  editingTaskId = null,
  editingTaskText = '',
  showChecklistBtnForId = null,
  highlightFooter = false,
  highlightDelAbsenceId = null,
  highlightPersonRemove = null,
  highlightRowStatus = null,
  openStatusMenuForId = null,
  highlightedStatusOption = null,
  highlightInternGroup = null,
  newTaskTypingByPerson = {},
  isSearchFocused = false,
  editingTimeId = null,
  focusedAddTaskPerson = null,
}) => {
  const frame = useCurrentFrame();
  const tableCaretOn = frame % 16 < 9;
  const groups: { person: string; items: DemoTaskItem[] }[] = [];
  for (const t of tasks) {
    let g = groups.find((x) => x.person === t.person);
    if (!g) {
      g = { person: t.person, items: [] };
      groups.push(g);
    }
    g.items.push(t);
  }

  const totalListings = tasks.reduce((a, b) => a + (b.listingsCount || 0), 0);
  const totalInquiries = tasks.reduce((a, b) => a + (b.inquiriesCount || 0), 0);

  return (
    <section
      style={{
        borderRadius: 18,
        border: '1px solid rgba(229, 184, 92, 0.55)',
        backgroundColor: COLORS.surfaceBg,
        padding: 3,
        boxShadow: '0 12px 36px rgba(0,0,0,0.5)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          borderRadius: 14,
          backgroundColor: COLORS.cardBg,
          border: `1px solid ${COLORS.innerBorder}`,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            padding: '8px 16px',
            backgroundColor: COLORS.cardBg,
            borderBottom: `1px solid ${COLORS.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: COLORS.textMuted }}>Viewing:</span>
            <span
              style={{
                fontFamily: FONTS.display,
                fontWeight: 700,
                color: COLORS.gold,
                backgroundColor: COLORS.surfaceBg,
                border: '1px solid rgba(229, 184, 92, 0.55)',
                padding: '3px 10px',
                borderRadius: 8,
                fontSize: 12,
              }}
            >
              {viewingLabel}
            </span>
          </div>

          <div
            data-target="search-bar"
            style={{
              width: 280,
              height: 28,
              borderRadius: 999,
              border: searchQuery || isSearchFocused ? `2px solid ${COLORS.gold}` : `1px solid ${COLORS.controlBorder}`,
              boxShadow: searchQuery || isSearchFocused ? '0 0 0 3px rgba(229, 184, 92, 0.22)' : 'none',
              backgroundColor: COLORS.surfaceBg,
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <Search size={13} color={COLORS.gold} />
              <span style={{ color: searchQuery ? '#F4F4F6' : COLORS.textDim }}>
                {isSearchFocused && !searchQuery && tableCaretOn && (
                  <span style={{ color: COLORS.gold, fontWeight: 800 }}>|</span>
                )}
                {searchQuery || 'Search name or task...'}
                {isSearchFocused && searchQuery && tableCaretOn && (
                  <span style={{ color: COLORS.gold, fontWeight: 800, marginLeft: 1 }}>|</span>
                )}
              </span>
            </div>
            {searchQuery && <X size={13} color={COLORS.textMuted} />}
          </div>
        </div>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: 12,
          }}
        >
          <thead>
            <tr
              style={{
                backgroundColor: COLORS.headerBar,
                color: COLORS.gold,
                fontFamily: FONTS.tech,
                fontWeight: 700,
                fontSize: 10,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                borderBottom: '2px solid rgba(229, 184, 92, 0.8)',
              }}
            >
              <th
                style={{
                  padding: '12px 14px',
                  width: 145,
                  textAlign: 'center',
                  borderRight: `1px solid ${COLORS.border}`,
                }}
              >
                Intern Name
              </th>
              <th
                style={{
                  padding: '12px 16px',
                  textAlign: 'center',
                  borderRight: `1px solid ${COLORS.border}`,
                }}
              >
                Task Description
              </th>
              <th
                style={{
                  padding: '12px 12px',
                  width: 175,
                  textAlign: 'center',
                  borderRight: `1px solid ${COLORS.border}`,
                }}
              >
                Time
              </th>
              <th
                style={{
                  padding: '12px 8px',
                  width: 96,
                  textAlign: 'center',
                  borderRight: `1px solid ${COLORS.border}`,
                }}
              >
                Listings
              </th>
              <th
                style={{
                  padding: '12px 8px',
                  width: 96,
                  textAlign: 'center',
                  borderRight: `1px solid ${COLORS.border}`,
                }}
              >
                Inquiries
              </th>
              <th
                style={{
                  padding: '12px 10px',
                  width: 132,
                  textAlign: 'center',
                  borderRight: `1px solid ${COLORS.border}`,
                }}
              >
                Status
              </th>
              <th style={{ padding: '12px 8px', width: 46, textAlign: 'center' }}>Del</th>
            </tr>
          </thead>

          <tbody>
            {showAllDaysDivider && (
              <tr style={{ backgroundColor: COLORS.surfaceBg }}>
                <td
                  data-target="all-days-divider"
                  colSpan={7}
                  style={{
                    padding: '8px 16px',
                    fontFamily: FONTS.tech,
                    fontSize: 11,
                    fontWeight: 700,
                    color: COLORS.gold,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    borderTop: '1px solid rgba(229, 184, 92, 0.65)',
                    borderBottom: '1px solid rgba(229, 184, 92, 0.65)',
                    boxShadow: `inset 4px 0 0 ${COLORS.gold}`,
                  }}
                >
                  November 27, 2026 <span style={{ color: COLORS.gold, margin: '0 6px' }}>·</span>{' '}
                  <span style={{ color: '#E4E4E7' }}>Friday</span>
                </td>
              </tr>
            )}

            {groups.map((group) => {
              const totalGroupRows = group.items.length + 1;
              const typingText = newTaskTypingByPerson[group.person] || '';
              const isGroupHighlighted = highlightInternGroup === group.person;
              return (
                <React.Fragment key={group.person}>
                  {group.items.map((t, idx) => {
                    const isListing = Boolean(t.isListingRow);
                    const isDefaultListing = t.task.toLowerCase().includes('look for listing');
                    const statusStyle =
                      t.status === 'Completed'
                        ? {
                            bg: COLORS.emeraldBg,
                            text: COLORS.emeraldText,
                            border: COLORS.emeraldBorder,
                          }
                        : t.status === 'Blocked'
                        ? { bg: COLORS.roseBg, text: COLORS.roseText, border: COLORS.roseBorder }
                        : {
                            bg: 'rgba(229, 184, 92, 0.16)',
                            text: COLORS.gold,
                            border: 'rgba(229, 184, 92, 0.5)',
                          };

                    return (
                      <tr
                        key={t.id}
                        style={{
                          backgroundColor: isGroupHighlighted ? '#191A20' : COLORS.cardBg,
                          borderBottom: `1px solid ${COLORS.rowBorder}`,
                          verticalAlign: 'top',
                        }}
                      >
                        {idx === 0 && (
                          <td
                            rowSpan={totalGroupRows}
                            style={{
                              position: 'relative',
                              padding: '14px 12px',
                              backgroundColor: isGroupHighlighted ? '#21222A' : COLORS.cardAltBg,
                              boxShadow: isGroupHighlighted
                                ? `inset 5px 0 0 ${COLORS.gold}, inset 0 0 22px rgba(229, 184, 92, 0.12)`
                                : `inset 4px 0 0 ${COLORS.gold}`,
                              borderRight: `1px solid ${COLORS.border}`,
                              borderBottom: '2px solid rgba(229, 184, 92, 0.65)',
                              verticalAlign: 'middle',
                              textAlign: 'center',
                              fontWeight: 700,
                              color: '#F4F4F6',
                              letterSpacing: '0.06em',
                            }}
                          >
                            <div
                              data-target={`person-remove-${group.person}`}
                              style={{
                                position: 'absolute',
                                top: 6,
                                right: 6,
                                padding: 3,
                                borderRadius: 6,
                                backgroundColor:
                                  highlightPersonRemove === group.person
                                    ? 'rgba(136, 19, 55, 0.72)'
                                    : 'transparent',
                                border:
                                  highlightPersonRemove === group.person
                                    ? '1px solid rgba(244, 63, 94, 0.75)'
                                    : '1px solid transparent',
                              }}
                            >
                              <X
                                size={13}
                                color={
                                  highlightPersonRemove === group.person
                                    ? '#FDA4AF'
                                    : COLORS.textDim
                                }
                              />
                            </div>
                            <span>{group.person}</span>
                          </td>
                        )}

                        <td
                          style={{
                            padding: '10px 16px',
                            borderRight: `1px solid ${COLORS.border}`,
                          }}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <div
                              data-target={`task-${t.id}`}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 8,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, flex: 1 }}>
                                <span style={{ color: COLORS.gold, fontWeight: 700 }}>•</span>
                                {editingTaskId === t.id ? (
                                  <div
                                    style={{
                                      flex: 1,
                                      padding: '2px 8px',
                                      borderRadius: 6,
                                      border: `1.5px solid ${COLORS.gold}`,
                                      backgroundColor: COLORS.surfaceBg,
                                      color: '#FFFFFF',
                                      fontWeight: 500,
                                    }}
                                  >
                                    {editingTaskText}
                                    {tableCaretOn && (
                                      <span style={{ color: COLORS.gold, fontWeight: 800, marginLeft: 1 }}>
                                        |
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span
                                    style={{
                                      color: '#F4F4F6',
                                      fontWeight: 500,
                                      lineHeight: 1.45,
                                    }}
                                  >
                                    {t.task}
                                  </span>
                                )}
                              </div>

                              {showChecklistBtnForId === t.id && (
                                <div
                                  data-target={`checklist-btn-${t.id}`}
                                  style={{
                                    padding: '2px 7px',
                                    borderRadius: 6,
                                    backgroundColor: COLORS.surfaceBg,
                                    border: `1px solid rgba(229, 184, 92, 0.65)`,
                                    color: COLORS.gold,
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  + ☐
                                </div>
                              )}
                            </div>

                            {t.details && t.details.length > 0 && (
                              <div
                                data-target={`checklist-area-${t.id}`}
                                style={{
                                  paddingLeft: 18,
                                  marginTop: 4,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 5,
                                }}
                              >
                                {t.details.map((d, dIdx) => {
                                  const isDone = d.startsWith('[x] ') || d.startsWith('[X] ');
                                  const withoutCheck = d.replace(/^\[[xX]\]\s*/, '');
                                  const hasCaret = withoutCheck.endsWith('|');
                                  const clean = hasCaret
                                    ? withoutCheck.slice(0, -1)
                                    : withoutCheck;
                                  return (
                                    <div
                                      key={dIdx}
                                      data-target={`checklist-item-${t.id}-${dIdx}`}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        padding: hasCaret ? '3px 8px' : '1px 4px',
                                        borderRadius: 6,
                                        backgroundColor: hasCaret
                                          ? 'rgba(229, 184, 92, 0.14)'
                                          : 'transparent',
                                        border: hasCaret
                                          ? '1px solid rgba(229, 184, 92, 0.5)'
                                          : '1px solid transparent',
                                      }}
                                    >
                                      {isDone ? (
                                        <CheckSquare size={15} color="#34D399" />
                                      ) : (
                                        <Square
                                          size={15}
                                          color={hasCaret ? COLORS.gold : '#C4C4CC'}
                                        />
                                      )}
                                      <span
                                        style={{
                                          fontSize: 12.5,
                                          fontWeight: hasCaret ? 600 : 400,
                                          color: isDone
                                            ? COLORS.textDim
                                            : hasCaret
                                            ? '#FFFFFF'
                                            : '#ECECF0',
                                          textDecoration: isDone ? 'line-through' : 'none',
                                        }}
                                      >
                                        {clean}
                                        {hasCaret && (
                                          <span
                                            style={{
                                              color: COLORS.gold,
                                              fontWeight: 800,
                                              marginLeft: 1,
                                            }}
                                          >
                                            |
                                          </span>
                                        )}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </td>

                        <td
                          data-target={`time-${t.id}`}
                          style={{
                            padding: '10px 12px',
                            borderRight: `1px solid ${COLORS.border}`,
                            verticalAlign: 'middle',
                            fontFamily: FONTS.mono,
                            fontSize: 11.5,
                            color: editingTimeId === t.id || t.time ? '#E4E4E7' : COLORS.textDim,
                          }}
                        >
                          {editingTimeId === t.id ? (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '3px 7px',
                                borderRadius: 6,
                                border: `1.5px solid ${COLORS.gold}`,
                                backgroundColor: COLORS.surfaceBg,
                                boxShadow: '0 0 0 2px rgba(229, 184, 92, 0.2)',
                                color: '#FFFFFF',
                                minWidth: 110,
                                minHeight: 22,
                              }}
                            >
                              {t.time}
                              {tableCaretOn && (
                                <span style={{ color: COLORS.gold, fontWeight: 800, marginLeft: 1 }}>
                                  |
                                </span>
                              )}
                            </span>
                          ) : t.time ? (
                            <span>{t.time}</span>
                          ) : (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <Clock size={12} color={COLORS.textDim} />
                              <span style={{ fontFamily: FONTS.sans }}>Set time</span>
                            </span>
                          )}
                        </td>

                        {isListing ? (
                          <>
                            <td
                              style={{
                                padding: '10px 8px',
                                borderRight: `1px solid ${COLORS.border}`,
                                verticalAlign: 'middle',
                                textAlign: 'center',
                              }}
                            >
                              <div
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  border: `1px solid ${COLORS.controlBorder}`,
                                  borderRadius: 8,
                                  backgroundColor: COLORS.cardAltBg,
                                  overflow: 'hidden',
                                }}
                              >
                                <span
                                  style={{
                                    width: 22,
                                    height: 22,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: COLORS.surfaceBg,
                                    color: COLORS.textSecondary,
                                    fontWeight: 700,
                                  }}
                                >
                                  −
                                </span>
                                <span
                                  style={{
                                    width: 32,
                                    textAlign: 'center',
                                    fontFamily: FONTS.mono,
                                    fontWeight: 700,
                                    color: '#F4F4F6',
                                    borderLeft: `1px solid ${COLORS.controlBorder}`,
                                    borderRight: `1px solid ${COLORS.controlBorder}`,
                                    padding: '2px 0',
                                  }}
                                >
                                  {t.listingsCount ?? 0}
                                </span>
                                <span
                                  data-target={`listings-plus-${t.id}`}
                                  style={{
                                    width: 22,
                                    height: 22,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: GOLD_BTN_GRADIENT,
                                    color: '#09090B',
                                    fontWeight: 800,
                                  }}
                                >
                                  +
                                </span>
                              </div>
                            </td>

                            <td
                              style={{
                                padding: '10px 8px',
                                borderRight: `1px solid ${COLORS.border}`,
                                verticalAlign: 'middle',
                                textAlign: 'center',
                              }}
                            >
                              <div
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  border: `1px solid ${COLORS.controlBorder}`,
                                  borderRadius: 8,
                                  backgroundColor: COLORS.cardAltBg,
                                  overflow: 'hidden',
                                }}
                              >
                                <span
                                  style={{
                                    width: 22,
                                    height: 22,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: COLORS.surfaceBg,
                                    color: COLORS.textSecondary,
                                    fontWeight: 700,
                                  }}
                                >
                                  −
                                </span>
                                <span
                                  style={{
                                    width: 32,
                                    textAlign: 'center',
                                    fontFamily: FONTS.mono,
                                    fontWeight: 700,
                                    color: '#F4F4F6',
                                    borderLeft: `1px solid ${COLORS.controlBorder}`,
                                    borderRight: `1px solid ${COLORS.controlBorder}`,
                                    padding: '2px 0',
                                  }}
                                >
                                  {t.inquiriesCount ?? 0}
                                </span>
                                <span
                                  data-target={`inquiries-plus-${t.id}`}
                                  style={{
                                    width: 22,
                                    height: 22,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: GOLD_BTN_GRADIENT,
                                    color: '#09090B',
                                    fontWeight: 800,
                                  }}
                                >
                                  +
                                </span>
                              </div>
                            </td>
                          </>
                        ) : idx === 1 ? (
                          <td
                            colSpan={2}
                            rowSpan={group.items.length}
                            style={{
                              borderRight: `1px solid ${COLORS.border}`,
                              borderBottom: '2px solid rgba(229, 184, 92, 0.65)',
                              backgroundColor: COLORS.cardBg,
                            }}
                          />
                        ) : null}

                        <td
                          style={{
                            position: 'relative',
                            padding: '10px 8px',
                            borderRight: `1px solid ${COLORS.border}`,
                            verticalAlign: 'middle',
                            textAlign: 'center',
                          }}
                        >
                          <span
                            data-target={`status-${t.id}`}
                            style={{
                              display: 'inline-block',
                              fontSize: 11,
                              fontWeight: 600,
                              padding: '4px 12px',
                              borderRadius: 999,
                              backgroundColor: statusStyle.bg,
                              color: statusStyle.text,
                              border: `1px solid ${statusStyle.border}`,
                              boxShadow:
                                highlightRowStatus === t.id
                                  ? '0 0 0 4px rgba(229, 184, 92, 0.35)'
                                  : 'none',
                            }}
                          >
                            {t.status}
                          </span>
                          {openStatusMenuForId === t.id && (
                            <div
                              style={{
                                position: 'absolute',
                                right: 8,
                                bottom: '78%',
                                zIndex: 55,
                                width: 126,
                                borderRadius: 10,
                                backgroundColor: COLORS.cardBg,
                                border: '1.5px solid rgba(229, 184, 92, 0.65)',
                                boxShadow: '0 14px 34px rgba(0,0,0,0.85)',
                                padding: 4,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 3,
                                textAlign: 'left',
                              }}
                            >
                              {(['In progress', 'Blocked', 'Completed'] as const).map((opt) => {
                                const isOptActive = highlightedStatusOption === opt;
                                return (
                                  <div
                                    key={opt}
                                    data-target={`status-opt-${t.id}-${opt.replace(/\s+/g, '-')}`}
                                    style={{
                                      padding: '4px 9px',
                                      borderRadius: 6,
                                      fontSize: 11,
                                      fontWeight: isOptActive ? 700 : 500,
                                      backgroundColor: isOptActive
                                        ? opt === 'Completed'
                                          ? COLORS.emeraldBg
                                          : 'rgba(229, 184, 92, 0.22)'
                                        : 'transparent',
                                      color: isOptActive
                                        ? opt === 'Completed'
                                          ? COLORS.emeraldText
                                          : COLORS.goldLight
                                        : '#E4E4E7',
                                      border: isOptActive
                                        ? `1px solid ${
                                            opt === 'Completed'
                                              ? COLORS.emeraldBorder
                                              : 'rgba(229, 184, 92, 0.55)'
                                          }`
                                        : '1px solid transparent',
                                    }}
                                  >
                                    {opt}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </td>

                        <td
                          data-target={`del-guard-${t.id}`}
                          style={{
                            padding: '10px 8px',
                            verticalAlign: 'middle',
                            textAlign: 'center',
                          }}
                        >
                          {!isDefaultListing ? (
                            <Trash2 size={14} color={COLORS.textDim} />
                          ) : highlightDelAbsenceId === t.id ? (
                            <span
                              style={{
                                display: 'inline-block',
                                width: 22,
                                height: 22,
                                borderRadius: 6,
                                border: '1.5px dashed rgba(229, 184, 92, 0.85)',
                                backgroundColor: 'rgba(229, 184, 92, 0.12)',
                              }}
                            />
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}

                  <tr
                    style={{
                      backgroundColor: COLORS.cardBg,
                      borderBottom: '2px solid rgba(229, 184, 92, 0.65)',
                    }}
                  >
                    <td
                      data-target={`add-task-${group.person}`}
                      style={{
                        padding: '8px 16px',
                        borderRight: `1px solid ${COLORS.border}`,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                          <span style={{ color: COLORS.gold, fontWeight: 700 }}>•</span>
                          <span
                            style={{
                              fontSize: 12,
                              color: typingText ? '#F4F4F6' : COLORS.textDim,
                              fontWeight: typingText ? 500 : 400,
                            }}
                          >
                            {typingText ? (
                              <>
                                {typingText}
                                {focusedAddTaskPerson === group.person && tableCaretOn && (
                                  <span style={{ color: COLORS.gold, fontWeight: 800, marginLeft: 1 }}>
                                    |
                                  </span>
                                )}
                              </>
                            ) : (
                              <>
                                {focusedAddTaskPerson === group.person && tableCaretOn && (
                                  <span style={{ color: COLORS.gold, fontWeight: 800, marginRight: 2 }}>
                                    |
                                  </span>
                                )}
                                Add Task...
                              </>
                            )}
                          </span>
                        </div>
                        {typingText && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                            <span
                              style={{
                                padding: '2px 7px',
                                borderRadius: 6,
                                backgroundColor: COLORS.surfaceBg,
                                border: `1px solid ${COLORS.border}`,
                                fontSize: 10,
                                color: '#E4E4E7',
                              }}
                            >
                              + ☐
                            </span>
                            <span
                              data-target={`add-task-submit-${group.person}`}
                              style={{
                                padding: '3px 9px',
                                borderRadius: 6,
                                background: GOLD_GRADIENT,
                                color: '#09090B',
                                fontSize: 11,
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                              }}
                            >
                              <Plus size={11} strokeWidth={2.5} />
                              Add
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{ borderRight: `1px solid ${COLORS.border}` }} />
                    {group.items[group.items.length - 1]?.isListingRow && (
                      <td colSpan={2} style={{ borderRight: `1px solid ${COLORS.border}` }} />
                    )}
                    <td style={{ borderRight: `1px solid ${COLORS.border}` }} />
                    <td />
                  </tr>
                </React.Fragment>
              );
            })}
            {showAllDaysDivider && (
              <>
                <tr style={{ backgroundColor: COLORS.surfaceBg }}>
                  <td
                    colSpan={7}
                    style={{
                      padding: '8px 16px',
                      fontFamily: FONTS.tech,
                      fontSize: 11,
                      fontWeight: 700,
                      color: COLORS.gold,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      borderTop: '1px solid rgba(229, 184, 92, 0.65)',
                      borderBottom: '1px solid rgba(229, 184, 92, 0.65)',
                      boxShadow: `inset 4px 0 0 ${COLORS.gold}`,
                    }}
                  >
                    November 26, 2026 <span style={{ color: COLORS.gold, margin: '0 6px' }}>·</span>{' '}
                    <span style={{ color: '#E4E4E7' }}>Thursday</span>
                  </td>
                </tr>
                <tr style={{ backgroundColor: COLORS.cardBg, borderBottom: `1px solid ${COLORS.rowBorder}` }}>
                  <td
                    style={{
                      padding: '10px 12px',
                      backgroundColor: COLORS.cardAltBg,
                      boxShadow: `inset 4px 0 0 ${COLORS.gold}`,
                      borderRight: `1px solid ${COLORS.border}`,
                      textAlign: 'center',
                      fontWeight: 700,
                      color: '#F4F4F6',
                    }}
                  >
                    ISHI
                  </td>
                  <td style={{ padding: '10px 16px', borderRight: `1px solid ${COLORS.border}`, color: '#F4F4F6' }}>
                    • Look for listings and inquiries · Revised 88Prime website portfolio cards
                  </td>
                  <td style={{ padding: '10px 12px', borderRight: `1px solid ${COLORS.border}`, fontFamily: FONTS.mono, fontSize: 11.5, color: '#E4E4E7' }}>
                    8:30 AM - 5:00 PM
                  </td>
                  <td style={{ padding: '10px 8px', borderRight: `1px solid ${COLORS.border}`, textAlign: 'center', fontFamily: FONTS.mono, color: COLORS.gold, fontWeight: 700 }}>
                    5
                  </td>
                  <td style={{ padding: '10px 8px', borderRight: `1px solid ${COLORS.border}`, textAlign: 'center', fontFamily: FONTS.mono, color: COLORS.gold, fontWeight: 700 }}>
                    4
                  </td>
                  <td style={{ padding: '10px 8px', borderRight: `1px solid ${COLORS.border}`, textAlign: 'center' }}>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 999, backgroundColor: COLORS.emeraldBg, color: COLORS.emeraldText, border: `1px solid ${COLORS.emeraldBorder}` }}>
                      Completed
                    </span>
                  </td>
                  <td />
                </tr>
              </>
            )}
          </tbody>
        </table>

        <div
          data-target="table-footer"
          style={{
            position: 'relative',
            overflow: 'hidden',
            backgroundColor: highlightFooter ? 'rgba(229, 184, 92, 0.16)' : COLORS.headerBar,
            padding: '10px 18px',
            borderTop: '2px solid rgba(229, 184, 92, 0.85)',
            boxShadow: highlightFooter ? 'inset 0 0 0 2px rgba(229, 184, 92, 0.65)' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: FONTS.mono,
            fontSize: 12,
            color: COLORS.textSecondary,
          }}
        >
          <div data-target="footer-tasks">
            Total: <strong style={{ color: '#FFFFFF' }}>{tasks.length}</strong> tasks ({groups.length}{' '}
            {groups.length === 1 ? 'intern' : 'interns'})
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span data-target="footer-listings">
              Listings: <strong style={{ color: COLORS.gold }}>{totalListings}</strong>
            </span>
            <span style={{ color: '#52525B' }}>|</span>
            <span data-target="footer-inquiries">
              Inquiries: <strong style={{ color: COLORS.gold }}>{totalInquiries}</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
