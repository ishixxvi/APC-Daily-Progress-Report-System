import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Check, Plus, Search, Trash2, X, Users } from 'lucide-react';
import { COLORS, FONTS, GOLD_GRADIENT } from '../theme';
import { CUES } from '../timeline';
import { ACTIVE_INTERNS, ARCHIVED_INTERNS, BASE_TABLE_TASKS } from '../data/demoData';
import { AppBentoCards, AppHeader, AppTaskTable } from '../components/AppShell';
import {
  BrowserWindow,
  computeCamera,
  CursorTargetStep,
  DomCursor,
  KineticSectionStinger,
  StageBackdrop,
} from '../components/Stage';

export const Scene06ManageInterns: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const modalOpenFrame = CUES.s6.openModal;
  const modalAge = Math.max(0, frame - modalOpenFrame);
  const modalPop = spring({
    frame: modalAge,
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const camera = computeCamera(frame, fps, [
    { frame: 0, scale: 1.05, x: 0, y: 0, rotateX: 1.8, rotateY: -1.8 },
    { frame: CUES.s6.clickManageBtn - 25, scale: 1.32, x: -580, y: 280, rotateX: 1.2, rotateY: 0.4 },
    { frame: CUES.s6.openModal, scale: 1.04, x: 0, y: 0, rotateX: 1.4, rotateY: -1.4 },
    { frame: CUES.s6.focusAddForm - 15, scale: 1.24, x: 0, y: 195, rotateX: 1.0, rotateY: -0.6 },
    { frame: CUES.s6.clickAddInternBtn + 45, scale: 1.10, x: 0, y: 20, rotateX: 1.2, rotateY: -1.0 },
    { frame: CUES.s6.highlightInlineEdit - 15, scale: 1.22, x: -120, y: -40, rotateX: 1.0, rotateY: -0.4 },
    { frame: CUES.s6.clickArchiveBtn - 15, scale: 1.24, x: -240, y: -180, rotateX: 1.0, rotateY: 0.4 },
    { frame: CUES.s6.confirmArchiveModal, scale: 1.08, x: 0, y: 0, rotateX: 1.2, rotateY: -0.8 },
    { frame: CUES.s6.clickArchivedTab - 10, scale: 1.12, x: 0, y: 30, rotateX: 1.1, rotateY: -0.6 },
    { frame: CUES.s6.backToActiveTab - 10, scale: 1.12, x: 0, y: 15, rotateX: 1.1, rotateY: -0.6 },
  ]);

  const newNameFull = 'Gabriel Miguel Santos';
  const newRoleFull = 'Marketing Associate';

  const typeNameDuration = Math.max(1, CUES.s6.typeRole - CUES.s6.typeFullName);
  const typedNameLen =
    frame >= CUES.s6.typeFullName && frame < CUES.s6.typeRole
      ? Math.min(
        newNameFull.length,
        Math.floor(((frame - CUES.s6.typeFullName) / typeNameDuration) * newNameFull.length)
      )
      : frame >= CUES.s6.typeRole && frame < CUES.s6.clickAddInternBtn
        ? newNameFull.length
        : 0;

  const typeRoleDuration = Math.max(1, CUES.s6.clickAddInternBtn - CUES.s6.typeRole);
  const typedRoleLen =
    frame >= CUES.s6.typeRole && frame < CUES.s6.clickAddInternBtn
      ? Math.min(
        newRoleFull.length,
        Math.floor(((frame - CUES.s6.typeRole) / typeRoleDuration) * newRoleFull.length)
      )
      : 0;

  const isGabrielAdded = frame >= CUES.s6.clickAddInternBtn;
  const isEditingRow =
    frame >= CUES.s6.highlightInlineEdit && frame < CUES.s6.clickArchiveBtn - 20;
  const isTypingIshiRole =
    frame >= CUES.s6.highlightInlineEdit && frame < CUES.s6.highlightInlineEdit + 58;
  const seniorPrefix = 'Senior ';
  const seniorPrefixLen =
    frame < CUES.s6.highlightInlineEdit + 6
      ? 0
      : frame < CUES.s6.highlightInlineEdit + 42
      ? Math.min(
          seniorPrefix.length,
          Math.floor(((frame - (CUES.s6.highlightInlineEdit + 6)) / 36) * seniorPrefix.length) + 1
        )
      : seniorPrefix.length;
  const caretOn = frame % 16 < 9;
  const showArchiveConfirm =
    frame >= CUES.s6.confirmArchiveModal && frame < CUES.s6.confirmArchiveClick;
  const isArchivedMoved = frame >= CUES.s6.confirmArchiveClick;
  const activeTab: 'Active' | 'Archived' =
    frame >= CUES.s6.clickArchivedTab && frame < CUES.s6.backToActiveTab ? 'Archived' : 'Active';
  const archivedAge = Math.max(0, frame - CUES.s6.clickArchivedTab);

  const visibleActiveBase = [
    ACTIVE_INTERNS[0],
    ACTIVE_INTERNS[1],
    ACTIVE_INTERNS[2],
    ACTIVE_INTERNS[3],
    ACTIVE_INTERNS[6],
  ];

  const displayedActive = [
    ...(isGabrielAdded
      ? [
        {
          employee_no: '124',
          user_id: 'APG-2026-124',
          full_name: 'Gabriel Miguel Santos',
          display_name: 'GABRIEL',
          role: 'Marketing Associate',
          status: 'Active' as const,
          isCustomZeroLog: true,
        },
      ]
      : []),
    ...visibleActiveBase
      .filter((p) => !(isArchivedMoved && p.display_name === 'FREDERIK'))
      .map((p) => ({
        ...p,
        role:
          isEditingRow && p.display_name === 'ISHI'
            ? `${seniorPrefix.slice(0, seniorPrefixLen)}${p.role}`
            : p.role,
        isCustomZeroLog: false,
      })),
  ];

  const displayedArchived = [
    ...(isArchivedMoved
      ? [
        {
          employee_no: '112',
          user_id: 'APG-2026-112',
          full_name: 'John Frederick Ruiz',
          display_name: 'FREDERIK',
          role: 'Marketing Associate',
          status: 'Archived' as const,
        },
      ]
      : []),
    ...ARCHIVED_INTERNS,
  ];

  const isHoveringFrederikArchive =
    frame >= CUES.s6.clickArchiveBtn - 28 && frame < CUES.s6.confirmArchiveModal;

  const steps: CursorTargetStep[] = [
    { frame: CUES.s6.clickManageBtn, target: 'manage-interns-btn', click: true },
    { frame: CUES.s6.focusAutoId, target: 'manage-auto-id', hoverGlow: true },
    { frame: CUES.s6.typeFullName, target: 'manage-fullname-input', click: true },
    { frame: CUES.s6.typeRole, target: 'manage-role-input', click: true },
    { frame: CUES.s6.clickAddInternBtn, target: 'manage-add-btn', click: true },
    { frame: CUES.s6.highlightInlineEdit, target: 'manage-role-ISHI', click: true },
    { frame: CUES.s6.clickArchiveBtn, target: 'manage-archive-FREDERIK', click: true, hoverGlow: true },
    { frame: CUES.s6.confirmArchiveClick, target: 'manage-confirm-archive', click: true },
    { frame: CUES.s6.clickArchivedTab, target: 'tab-archived', click: true },
    { frame: CUES.s6.backToActiveTab, target: 'tab-active', click: true },
    { frame: CUES.s6.highlightZeroLogDel, target: 'manage-delete-zero-log', hoverGlow: true },
  ];

  return (
    <StageBackdrop>
      <BrowserWindow camera={camera}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
          <AppHeader selectedYear={2026} />
          <div style={{ padding: '14px 28px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <AppBentoCards highlightCard="manage" />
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
                padding: 24,
              }}
            >
              <div
                style={{
                  width: 1060,
                  maxHeight: 790,
                  transform: `scale(${interpolate(modalPop, [0, 1], [0.94, 1])})`,
                  opacity: modalPop,
                  borderRadius: 18,
                  border: '1.5px solid rgba(229, 184, 92, 0.55)',
                  backgroundColor: COLORS.surfaceBg,
                  padding: 3,
                  boxShadow: '0 28px 72px rgba(0,0,0,0.88)',
                  display: 'flex',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    borderRadius: 14,
                    backgroundColor: COLORS.cardBg,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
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
                      padding: '12px 20px',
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
                        <Users size={15} color="#09090B" strokeWidth={2.3} />
                      </div>
                      <span
                        style={{
                          fontFamily: FONTS.tech,
                          fontSize: 13,
                          fontWeight: 700,
                          letterSpacing: '0.09em',
                          color: COLORS.gold,
                          textTransform: 'uppercase',
                        }}
                      >
                        MANAGE INTERNS
                      </span>
                    </div>
                    <X size={16} color={COLORS.textMuted} />
                  </div>

                  <div
                    style={{
                      padding: '14px 20px 10px',
                      borderBottom: `1px solid ${COLORS.border}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: COLORS.surfaceBg,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 10,
                        padding: '8px 12px',
                        fontSize: 11.5,
                        color: COLORS.textSecondary,
                      }}
                    >
                      Click any field below to edit an intern&apos;s details. Once an intern is{' '}
                      <strong style={{ color: COLORS.gold }}>Archived</strong>, they cannot be
                      returned to <strong style={{ color: '#FFFFFF' }}>Active</strong>, but all
                      their past records stay saved.
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '148px 1.2fr 1.2fr 140px',
                        gap: 8,
                        alignItems: 'center',
                        backgroundColor: COLORS.surfaceBg,
                        border:
                          frame >= CUES.s6.focusAddForm && frame < CUES.s6.clickAddInternBtn + 20
                            ? '1.5px solid rgba(229, 184, 92, 0.7)'
                            : `1px solid ${COLORS.border}`,
                        padding: 8,
                        borderRadius: 12,
                      }}
                    >
                      <div
                        data-target="manage-auto-id"
                        style={{
                          padding: '6px 8px',
                          borderRadius: 8,
                          border:
                            frame >= CUES.s6.focusAutoId && frame < CUES.s6.typeFullName
                              ? `1.5px solid ${COLORS.gold}`
                              : '1px solid rgba(229, 184, 92, 0.5)',
                          backgroundColor: COLORS.cardBg,
                          fontFamily: FONTS.mono,
                          fontSize: 12,
                          fontWeight: 700,
                          textAlign: 'center',
                          boxShadow:
                            frame >= CUES.s6.focusAutoId && frame < CUES.s6.typeFullName
                              ? '0 0 14px rgba(229, 184, 92, 0.35)'
                              : 'none',
                        }}
                      >
                        <span style={{ color: COLORS.textDim }}>APG-</span>
                        <span style={{ color: '#F4F4F6' }}>2026-</span>
                        <span style={{ color: COLORS.gold }}>124</span>
                      </div>
                      <div
                        data-target="manage-fullname-input"
                        style={{
                          padding: '6px 10px',
                          borderRadius: 8,
                          border:
                            frame >= CUES.s6.typeFullName && frame < CUES.s6.typeRole
                              ? `1.5px solid ${COLORS.gold}`
                              : `1px solid ${COLORS.border}`,
                          backgroundColor: COLORS.cardBg,
                          fontSize: 12,
                          color: typedNameLen > 0 ? '#F4F4F6' : COLORS.textDim,
                        }}
                      >
                        {typedNameLen > 0
                          ? newNameFull.slice(0, typedNameLen)
                          : 'Full Name (e.g. Kizziah Ishi C. De Guerto)'}
                        {frame >= CUES.s6.typeFullName && frame < CUES.s6.typeRole && caretOn && (
                          <span style={{ color: COLORS.gold, fontWeight: 800, marginLeft: 1 }}>
                            |
                          </span>
                        )}
                      </div>
                      <div
                        data-target="manage-role-input"
                        style={{
                          padding: '6px 10px',
                          borderRadius: 8,
                          border:
                            frame >= CUES.s6.typeRole && frame < CUES.s6.clickAddInternBtn
                              ? `1.5px solid ${COLORS.gold}`
                              : `1px solid ${COLORS.border}`,
                          backgroundColor: COLORS.cardBg,
                          fontSize: 12,
                          color: typedRoleLen > 0 ? '#F4F4F6' : COLORS.textDim,
                        }}
                      >
                        {typedRoleLen > 0
                          ? newRoleFull.slice(0, typedRoleLen)
                          : 'Role / Position'}
                        {frame >= CUES.s6.typeRole && frame < CUES.s6.clickAddInternBtn && caretOn && (
                          <span style={{ color: COLORS.gold, fontWeight: 800, marginLeft: 1 }}>
                            |
                          </span>
                        )}
                      </div>
                      <div
                        data-target="manage-add-btn"
                        style={{
                          padding: '6px 12px',
                          borderRadius: 8,
                          background: GOLD_GRADIENT,
                          color: '#09090B',
                          fontSize: 12,
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 5,
                        }}
                      >
                        <Plus size={14} strokeWidth={2.4} />
                        <span>Add Intern</span>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div
                        style={{
                          display: 'inline-flex',
                          padding: 4,
                          borderRadius: 11,
                          backgroundColor: COLORS.surfaceBg,
                          border: `1px solid ${COLORS.border}`,
                          gap: 4,
                        }}
                      >
                        <div
                          data-target="tab-active"
                          style={{
                            padding: '5px 14px',
                            borderRadius: 8,
                            backgroundColor: activeTab === 'Active' ? COLORS.gold : 'transparent',
                            color: activeTab === 'Active' ? '#09090B' : COLORS.textMuted,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          Active Interns ({isArchivedMoved ? 11 : 12})
                        </div>
                        <div
                          data-target="tab-archived"
                          style={{
                            padding: '5px 14px',
                            borderRadius: 8,
                            backgroundColor: activeTab === 'Archived' ? COLORS.gold : 'transparent',
                            color: activeTab === 'Archived' ? '#09090B' : COLORS.textMuted,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          Archived Interns ({isArchivedMoved ? 4 : 3})
                        </div>
                      </div>

                      <div
                        style={{
                          width: 260,
                          padding: '6px 12px',
                          borderRadius: 10,
                          backgroundColor: COLORS.surfaceBg,
                          border: `1px solid ${COLORS.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: 12,
                          color: COLORS.textDim,
                        }}
                      >
                        <Search size={13} color={COLORS.gold} />
                        <span>Search Emp. No., name, or role...</span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '12px 20px',
                      backgroundColor: '#101114',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                      flex: 1,
                    }}
                  >
                    {activeTab === 'Active'
                      ? displayedActive.map((p, rIdx) => {
                        const isFrederikRowHover =
                          p.display_name === 'FREDERIK' && isHoveringFrederikArchive;
                        const isGabrielHighlight =
                          p.isCustomZeroLog &&
                          frame >= CUES.s6.clickAddInternBtn &&
                          frame < CUES.s6.clickAddInternBtn + 95;
                        const rowPop = spring({
                          frame: p.isCustomZeroLog
                            ? Math.max(0, frame - CUES.s6.clickAddInternBtn)
                            : Math.max(0, modalAge - 6 - rIdx * 3),
                          fps,
                          config: { damping: 16, stiffness: 140 },
                        });
                        return (
                          <div
                            key={p.employee_no}
                            style={{
                              position: 'relative',
                              overflow: 'hidden',
                              opacity: rowPop,
                              transform: `translateY(${interpolate(rowPop, [0, 1], [10, 0])}px)`,
                              display: 'grid',
                              gridTemplateColumns: '148px 1.2fr 1.2fr 140px',
                              gap: 8,
                              alignItems: 'center',
                              padding: '7px 10px',
                              borderRadius: 12,
                              backgroundColor: COLORS.cardAltBg,
                              border:
                                isGabrielHighlight || isFrederikRowHover
                                  ? '1.5px solid rgba(229, 184, 92, 0.78)'
                                  : `1px solid ${COLORS.border}`,
                              fontSize: 12,
                            }}
                          >
                            <div
                              style={{
                                padding: '5px 8px',
                                borderRadius: 8,
                                backgroundColor: COLORS.cardBg,
                                border: '1px solid rgba(229, 184, 92, 0.45)',
                                fontFamily: FONTS.mono,
                                fontWeight: 700,
                                color: COLORS.gold,
                                textAlign: 'center',
                              }}
                            >
                              {p.user_id}
                            </div>
                            <div
                              style={{
                                padding: '5px 10px',
                                borderRadius: 8,
                                backgroundColor: COLORS.cardBg,
                                border: `1px solid ${COLORS.border}`,
                                color: '#F4F4F6',
                                fontWeight: 500,
                              }}
                            >
                              {p.full_name}
                            </div>
                            <div
                              data-target={`manage-role-${p.display_name}`}
                              style={{
                                padding: '5px 10px',
                                borderRadius: 8,
                                backgroundColor: COLORS.cardBg,
                                border:
                                  isEditingRow && p.display_name === 'ISHI'
                                    ? `1.5px solid ${COLORS.gold}`
                                    : `1px solid ${COLORS.border}`,
                                color: '#E4E4E7',
                              }}
                            >
                              {isEditingRow && p.display_name === 'ISHI' ? (
                                <>
                                  <span>{seniorPrefix.slice(0, seniorPrefixLen)}</span>
                                  {isTypingIshiRole && caretOn && (
                                    <span style={{ color: COLORS.gold, fontWeight: 800 }}>|</span>
                                  )}
                                  <span>IT / Marketing Associate</span>
                                </>
                              ) : (
                                p.role
                              )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <div
                                data-target={`manage-archive-${p.display_name}`}
                                style={{
                                  flex: 1,
                                  padding: '5px 10px',
                                  borderRadius: 8,
                                  border: isFrederikRowHover
                                    ? `2px solid ${COLORS.gold}`
                                    : '1px solid rgba(229, 184, 92, 0.45)',
                                  backgroundColor: isFrederikRowHover
                                    ? 'rgba(229, 184, 92, 0.28)'
                                    : 'rgba(229, 184, 92, 0.14)',
                                  boxShadow: isFrederikRowHover
                                    ? '0 0 18px rgba(229, 184, 92, 0.55)'
                                    : 'none',
                                  color: isFrederikRowHover ? '#FFFFFF' : COLORS.gold,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 5,
                                }}
                              >
                                <Check size={12} strokeWidth={2.5} />
                                <span>Archive</span>
                              </div>
                              {p.isCustomZeroLog && (
                                <div
                                  data-target="manage-delete-zero-log"
                                  style={{
                                    padding: '6px 7px',
                                    borderRadius: 8,
                                    border:
                                      frame >= CUES.s6.highlightZeroLogDel - 25
                                        ? '1.5px solid #FB7185'
                                        : '1px solid rgba(244, 63, 94, 0.45)',
                                    backgroundColor:
                                      frame >= CUES.s6.highlightZeroLogDel - 25
                                        ? 'rgba(225, 29, 72, 0.45)'
                                        : 'rgba(136, 19, 55, 0.5)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow:
                                      frame >= CUES.s6.highlightZeroLogDel - 25
                                        ? '0 0 18px rgba(251, 113, 133, 0.45)'
                                        : 'none',
                                  }}
                                >
                                  <Trash2 size={13} color="#FDA4AF" />
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                      : displayedArchived.map((p, aIdx) => {
                        const rowPop = spring({
                          frame: Math.max(0, archivedAge - aIdx * 3),
                          fps,
                          config: { damping: 16, stiffness: 140 },
                        });
                        return (
                          <div
                            key={p.employee_no}
                            style={{
                              position: 'relative',
                              overflow: 'hidden',
                              opacity: rowPop,
                              transform: `translateY(${interpolate(rowPop, [0, 1], [10, 0])}px)`,
                              display: 'grid',
                              gridTemplateColumns: '148px 1.2fr 1.2fr 140px',
                              gap: 8,
                              alignItems: 'center',
                              padding: '7px 10px',
                              borderRadius: 12,
                              backgroundColor: '#141518',
                              border:
                                p.display_name === 'FREDERIK'
                                  ? '1.5px solid rgba(229, 184, 92, 0.65)'
                                  : '1px solid #26272E',
                              fontSize: 12,
                              color: COLORS.textMuted,
                            }}
                          >
                            <div
                              style={{
                                padding: '5px 8px',
                                borderRadius: 8,
                                backgroundColor: COLORS.cardBg,
                                border: `1px solid ${COLORS.border}`,
                                fontFamily: FONTS.mono,
                                fontWeight: 700,
                                textAlign: 'center',
                              }}
                            >
                              {p.user_id}
                            </div>
                            <div
                              style={{
                                padding: '5px 10px',
                                borderRadius: 8,
                                backgroundColor: COLORS.cardBg,
                                border: `1px solid ${COLORS.border}`,
                              }}
                            >
                              {p.full_name}
                            </div>
                            <div
                              style={{
                                padding: '5px 10px',
                                borderRadius: 8,
                                backgroundColor: COLORS.cardBg,
                                border: `1px solid ${COLORS.border}`,
                              }}
                            >
                              {p.role}
                            </div>
                            <div
                              style={{
                                padding: '5px 10px',
                                borderRadius: 8,
                                border: `1px solid ${COLORS.border}`,
                                backgroundColor: COLORS.surfaceBg,
                                color: COLORS.textMuted,
                                fontSize: 11,
                                fontWeight: 700,
                                textAlign: 'center',
                              }}
                            >
                              Archived
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  {showArchiveConfirm && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        zIndex: 70,
                        backgroundColor: 'rgba(0, 0, 0, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <div
                        style={{
                          width: 440,
                          borderRadius: 16,
                          border: '1.5px solid rgba(229, 184, 92, 0.6)',
                          backgroundColor: COLORS.cardBg,
                          boxShadow: '0 24px 60px rgba(0,0,0,0.88)',
                          overflow: 'hidden',
                        }}
                      >
                        <div style={{ height: 3, background: GOLD_GRADIENT }} />
                        <div style={{ padding: 20 }}>
                          <div
                            style={{
                              fontFamily: FONTS.display,
                              fontSize: 16,
                              fontWeight: 700,
                              color: '#FFFFFF',
                              marginBottom: 8,
                            }}
                          >
                            Are you sure you want to archive John Frederick Ruiz?
                          </div>
                          <div
                            style={{
                              fontSize: 12.5,
                              color: COLORS.textSecondary,
                              lineHeight: 1.5,
                              marginBottom: 16,
                            }}
                          >
                            Once marked as <strong style={{ color: COLORS.gold }}>Archived</strong>,
                            they cannot be moved back to{' '}
                            <strong style={{ color: '#FFFFFF' }}>Active</strong>. All of their past
                            daily logs and records will remain saved.
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            <div
                              style={{
                                padding: '6px 14px',
                                borderRadius: 8,
                                backgroundColor: COLORS.surfaceBg,
                                border: `1px solid ${COLORS.border}`,
                                fontSize: 12,
                                fontWeight: 600,
                              }}
                            >
                              Cancel
                            </div>
                            <div
                              data-target="manage-confirm-archive"
                              style={{
                                padding: '6px 16px',
                                borderRadius: 8,
                                background: GOLD_GRADIENT,
                                color: '#09090B',
                                fontSize: 12,
                                fontWeight: 700,
                              }}
                            >
                              Archive
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </BrowserWindow>

      <KineticSectionStinger step="06" title="Manage Interns & Archiving" />
      <DomCursor steps={steps} initialPos={[980, 620]} />
    </StageBackdrop>
  );
};
