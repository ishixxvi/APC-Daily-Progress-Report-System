import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { CUES } from '../timeline';
import { BASE_TABLE_TASKS, DemoTaskItem } from '../data/demoData';
import { AppBentoCards, AppHeader, AppTaskTable } from '../components/AppShell';
import {
  BrowserWindow,
  computeCamera,
  CursorTargetStep,
  DomCursor,
  KineticSectionStinger,
  StageBackdrop,
} from '../components/Stage';

export const Scene05TaskLogging: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camera = computeCamera(frame, fps, [
    { frame: 0, scale: 1.08, x: 0, y: -115, rotateX: 0, rotateY: 0 },
    { frame: CUES.s5.clickAddTask - 20, scale: 1.16, x: 90, y: -95, rotateX: 0, rotateY: 0 },
    { frame: CUES.s5.clickChecklistBtn - 20, scale: 1.16, x: 90, y: -108, rotateX: 0, rotateY: 0 },
    { frame: CUES.s5.clickTimeCell - 20, scale: 1.28, x: -245, y: -85, rotateX: 0, rotateY: 0 },
    { frame: CUES.s5.focusStatusCol - 15, scale: 1.15, x: 0, y: -100, rotateX: 0, rotateY: 0 },
    { frame: CUES.s5.clickSearchBar - 20, scale: 1.10, x: 0, y: 10, rotateX: 0, rotateY: 0 },
    { frame: CUES.s5.highlightDelGuard - 20, scale: 1.14, x: 0, y: -95, rotateX: 0, rotateY: 0 },
    { frame: CUES.s5.clickRemoveX - 25, scale: 1.24, x: 265, y: -95, rotateX: 0, rotateY: 0 },
    { frame: CUES.s5.showRemoveModal, scale: 1.06, x: 0, y: 0, rotateX: 0, rotateY: 0 },
  ]);

  const scrollY = interpolate(
    frame,
    [180, 215, 2985, 3010, 3485, 3510, 3815, 3835],
    [0, 155, 155, 0, 0, 155, 155, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const typedFull = 'Updated APG Main Website UI layouts & banner spacing';
  const typedLen =
    frame >= CUES.s5.typeTaskStart && frame < CUES.s5.clickSubmitTask
      ? Math.min(
        typedFull.length,
        Math.floor(
          ((frame - CUES.s5.typeTaskStart) /
            Math.max(1, CUES.s5.typeTaskEnd - CUES.s5.typeTaskStart)) *
          typedFull.length
        )
      )
      : 0;
  const newTaskTyped =
    frame >= CUES.s5.typeTaskStart && frame < CUES.s5.clickSubmitTask
      ? typedFull.slice(0, typedLen)
      : '';
  const hasAddedUiTask = frame >= CUES.s5.clickSubmitTask;
  const isEditingInline = frame >= CUES.s5.clickInlineEdit && frame < CUES.s5.pressEnterSave;
  const inlineBasePrefix = 'Updated APG Main Website UI layouts & ';
  const inlineOldSuffix = 'banner spacing';
  const inlineNewSuffix = 'responsive cards';
  const inlineEditedText = (() => {
    if (frame < CUES.s5.clickInlineEdit + 8) {
      return `${inlineBasePrefix}${inlineOldSuffix}`;
    }
    if (frame < CUES.s5.clickInlineEdit + 30) {
      const delCount = Math.min(
        inlineOldSuffix.length,
        Math.floor(((frame - (CUES.s5.clickInlineEdit + 8)) / 22) * inlineOldSuffix.length)
      );
      return `${inlineBasePrefix}${inlineOldSuffix.slice(0, inlineOldSuffix.length - delCount)}`;
    }
    if (frame < CUES.s5.pressEnterSave - 12) {
      const addCount = Math.min(
        inlineNewSuffix.length,
        Math.floor(((frame - (CUES.s5.clickInlineEdit + 30)) / Math.max(1, CUES.s5.pressEnterSave - 12 - (CUES.s5.clickInlineEdit + 30))) * inlineNewSuffix.length)
      );
      return `${inlineBasePrefix}${inlineNewSuffix.slice(0, addCount)}`;
    }
    return `${inlineBasePrefix}${inlineNewSuffix}`;
  })();
  const finalUiTaskTitle =
    frame >= CUES.s5.pressEnterSave
      ? 'Updated APG Main Website UI layouts & responsive cards'
      : 'Updated APG Main Website UI layouts & banner spacing';

  const check1Text = 'Upload property photos to Google Drive';
  const showChecklist1 = frame >= CUES.s5.clickChecklistBtn;
  const check1Len =
    frame < CUES.s5.clickChecklistBtn + 24
      ? 0
      : frame < CUES.s5.typeChecklistItem
      ? Math.min(
          check1Text.length,
          Math.floor(((frame - (CUES.s5.clickChecklistBtn + 24)) / 106) * check1Text.length)
        )
      : check1Text.length;
  const showBlankChecklistLine =
    frame >= CUES.s5.typeChecklistItem && frame < CUES.s5.pasteSplitTrigger;
  const isPastingMultiLine = frame >= 1470 && frame < CUES.s5.pasteSplitTrigger;
  const hasMultiPaste = frame >= CUES.s5.pasteSplitTrigger;

  const time1Full = '8:00 AM - 5:00 PM';
  const time1Start = CUES.s5.clickTimeCell + 4;
  const time1Len =
    frame < time1Start
      ? 0
      : frame < CUES.s5.typeTimeDone
      ? Math.min(
          time1Full.length,
          Math.floor(((frame - time1Start) / Math.max(1, CUES.s5.typeTimeDone - time1Start)) * time1Full.length) + 1
        )
      : time1Full.length;
  const ishiTime1 = time1Full.slice(0, time1Len);

  const time2Full = '1:00 PM - 5:00 PM';
  const time2Start = CUES.s5.typeTimeDone + 14;
  const time2End = CUES.s5.typeTimeDone + 64;
  const time2Len =
    frame < time2Start
      ? 0
      : frame < time2End
      ? Math.min(
          time2Full.length,
          Math.floor(((frame - time2Start) / Math.max(1, time2End - time2Start)) * time2Full.length) + 1
        )
      : time2Full.length;
  const ishiTime2 = time2Full.slice(0, time2Len);

  const editingTimeId: string | null =
    frame >= CUES.s5.clickTimeCell && frame < CUES.s5.typeTimeDone + 6
      ? 'ishi-1'
      : frame >= CUES.s5.typeTimeDone + 8 && frame < time2End + 8
      ? 'ishi-2'
      : null;
  const listRoll1 = spring({
    frame: Math.max(0, frame - CUES.s5.clickListingsPlus1),
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const listRoll2 = spring({
    frame: Math.max(0, frame - CUES.s5.clickListingsPlus2),
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const inqRoll1 = spring({
    frame: Math.max(0, frame - CUES.s5.clickInquiriesPlus1),
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const inqRoll2 = spring({
    frame: Math.max(0, frame - CUES.s5.clickInquiriesPlus2),
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const ishiListings = Math.round(listRoll1 * 3 + listRoll2 * 3);
  const ishiInquiries = Math.round(inqRoll1 * 2 + inqRoll2 * 2);

  const isTaskCompleted =
    (frame >= CUES.s5.directClickComplete1 && frame < CUES.s5.directClickInProgress) ||
    frame >= CUES.s5.directClickComplete2;

  const isStatusMenuOpen =
    (frame >= CUES.s5.directClickComplete1 - 35 && frame < CUES.s5.directClickComplete1 + 4) ||
    (frame >= CUES.s5.directClickInProgress - 35 && frame < CUES.s5.directClickInProgress + 4) ||
    (frame >= CUES.s5.directClickComplete2 - 30 && frame < CUES.s5.directClickComplete2 + 4);

  const highlightedStatusOption: 'In progress' | 'Blocked' | 'Completed' | null =
    frame >= CUES.s5.directClickInProgress - 35 && frame < CUES.s5.directClickComplete2 - 35
      ? 'In progress'
      : isStatusMenuOpen
        ? 'Completed'
        : null;

  const cascadeCheckCount = isTaskCompleted
    ? interpolate(
      frame -
      (frame >= CUES.s5.directClickComplete2
        ? CUES.s5.directClickComplete2
        : CUES.s5.directClickComplete1),
      [0, 32],
      [0, 4],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    )
    : 0;

  const searchChars =
    frame >= CUES.s5.clickSearchBar + 10 && frame < CUES.s5.clearSearch
      ? Math.min(4, Math.floor((frame - (CUES.s5.clickSearchBar + 10)) / 12) + 1)
      : 0;
  const searchBarText = searchChars > 0 ? 'ISHI'.slice(0, searchChars) : '';
  const isSearchFocused =
    frame >= CUES.s5.clickSearchBar && frame < CUES.s5.typeSearchDone;
  const highlightFooter = frame >= CUES.s5.highlightFooter && frame < CUES.s5.clearSearch;
  const highlightDelGuard =
    frame >= CUES.s5.highlightDelGuard && frame < CUES.s5.clickRemoveX;
  const highlightRemoveX =
    frame >= CUES.s5.clickRemoveX - 15 && frame < CUES.s5.showRemoveModal;
  const showRemoveModal =
    frame >= CUES.s5.showRemoveModal && frame < CUES.s5.clickCancelRemove;

  const ishiChecklist: string[] = [];
  if (showChecklist1) {
    const done0 = isTaskCompleted && cascadeCheckCount >= 0.5;
    const isTypingFirst = frame < CUES.s5.typeChecklistItem;
    const text0 = check1Text.slice(0, check1Len);
    ishiChecklist.push(`${done0 ? '[x] ' : ''}${text0}${isTypingFirst ? '|' : ''}`);
  }
  if (showBlankChecklistLine) {
    ishiChecklist.push(
      isPastingMultiLine
        ? 'Design social media graphics ↵ Post property across Facebook groups ↵ Send listing links to client|'
        : '|'
    );
  }
  if (hasMultiPaste) {
    const done1 = isTaskCompleted && cascadeCheckCount >= 1.5;
    const done2 = isTaskCompleted && cascadeCheckCount >= 2.5;
    const done3 = isTaskCompleted && cascadeCheckCount >= 3.5;
    ishiChecklist.push(`${done1 ? '[x] ' : ''}Design social media graphics`);
    ishiChecklist.push(`${done2 ? '[x] ' : ''}Post property across Facebook groups`);
    ishiChecklist.push(`${done3 ? '[x] ' : ''}Send listing links to client`);
  }

  const ishiTasks: DemoTaskItem[] = [
    {
      id: 'ishi-1',
      person: 'ISHI',
      task: 'Look for listings and inquiries',
      time: ishiTime1,
      listingsCount: ishiListings,
      inquiriesCount: ishiInquiries,
      isListingRow: true,
      status: ishiListings >= 6 ? 'Completed' : 'In progress',
    },
  ];

  if (hasAddedUiTask) {
    ishiTasks.push({
      id: 'ishi-2',
      person: 'ISHI',
      task: finalUiTaskTitle,
      details: ishiChecklist,
      time: ishiTime2,
      status: isTaskCompleted ? 'Completed' : 'In progress',
    });
  }

  const baseForTable = searchBarText
    ? BASE_TABLE_TASKS.filter((t) =>
        `${t.person} ${t.task} ${(t.details || []).join(' ')}`
          .toUpperCase()
          .includes(searchBarText)
      )
    : BASE_TABLE_TASKS;
  const allTasks = [...baseForTable, ...ishiTasks];

  const steps: CursorTargetStep[] = [
    { frame: CUES.s5.clickAddTask, target: 'add-task-ISHI', click: true },
    { frame: CUES.s5.clickSubmitTask, target: 'add-task-submit-ISHI', click: true },
    { frame: CUES.s5.clickInlineEdit, target: 'task-ishi-2', click: true },
    { frame: 710, target: 'task-ishi-2', click: false, hoverGlow: true },
    { frame: 850, target: 'checklist-btn-ishi-2', click: false, hoverGlow: true },
    { frame: CUES.s5.clickChecklistBtn, target: 'checklist-btn-ishi-2', click: true },
    { frame: CUES.s5.typeChecklistItem + 15, target: 'checklist-item-ishi-2-1', click: false, hoverGlow: true },
    { frame: 1470, target: 'checklist-item-ishi-2-1', click: true, hoverGlow: true },
    { frame: CUES.s5.pasteSplitTrigger + 15, target: 'checklist-area-ishi-2', click: false, hoverGlow: true },
    { frame: CUES.s5.clickTimeCell, target: 'time-ishi-1', click: true },
    { frame: CUES.s5.typeTimeDone + 10, target: 'time-ishi-2', click: true },
    { frame: CUES.s5.clickListingsPlus1, target: 'listings-plus-ishi-1', click: true },
    { frame: CUES.s5.clickListingsPlus2, target: 'listings-plus-ishi-1', click: true },
    { frame: CUES.s5.clickInquiriesPlus1, target: 'inquiries-plus-ishi-1', click: true },
    { frame: CUES.s5.clickInquiriesPlus2, target: 'inquiries-plus-ishi-1', click: true },
    { frame: CUES.s5.focusStatusCol, target: 'status-ishi-2', click: false },
    { frame: CUES.s5.directClickComplete1, target: 'status-ishi-2', click: true },
    { frame: CUES.s5.directClickInProgress, target: 'status-ishi-2', click: true },
    { frame: CUES.s5.directClickComplete2, target: 'status-ishi-2', click: true },
    { frame: CUES.s5.clickSearchBar, target: 'search-bar', click: true },
    { frame: CUES.s5.highlightFooter + 15, target: 'footer-tasks', click: false, hoverGlow: true },
    { frame: CUES.s5.highlightFooter + 95, target: 'footer-listings', click: false, hoverGlow: true },
    { frame: CUES.s5.highlightFooter + 175, target: 'footer-inquiries', click: false, hoverGlow: true },
    { frame: CUES.s5.highlightDelGuard + 15, target: 'del-guard-ishi-1', click: false },
    { frame: CUES.s5.clickRemoveX, target: 'person-remove-ISHI', click: true },
    { frame: CUES.s5.clickCancelRemove, target: 'modal-cancel-btn', click: true },
  ];

  return (
    <StageBackdrop>
      <BrowserWindow camera={camera}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
          <AppHeader selectedYear={2026} />
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            <div
              style={{
                transform: `translateY(-${scrollY}px)`,
                padding: '14px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <AppBentoCards
                listingsTotal={142 + ishiListings}
                inquiriesTotal={86 + ishiInquiries}
                topListerLabel={ishiListings >= 6 ? 'ISHI (28)' : 'DEIGN (24)'}
                topInquirerLabel={ishiInquiries >= 4 ? 'ISHI (19)' : 'DEIGN (16)'}
              />
              <AppTaskTable
                tasks={allTasks}
                searchQuery={searchBarText}
                editingTaskId={isEditingInline ? 'ishi-2' : null}
                editingTaskText={inlineEditedText}
                showChecklistBtnForId={
                  frame >= 740 && frame < CUES.s5.clickChecklistBtn + 12
                    ? 'ishi-2'
                    : null
                }
                highlightFooter={highlightFooter}
                highlightDelAbsenceId={highlightDelGuard ? 'ishi-1' : null}
                highlightPersonRemove={highlightRemoveX ? 'ISHI' : null}
                highlightRowStatus={
                  frame >= CUES.s5.focusStatusCol && frame < CUES.s5.clickSearchBar ? 'ishi-2' : null
                }
                openStatusMenuForId={isStatusMenuOpen ? 'ishi-2' : null}
                highlightedStatusOption={highlightedStatusOption}
                highlightInternGroup="ISHI"
                newTaskTypingByPerson={newTaskTyped ? { ISHI: newTaskTyped } : {}}
                isSearchFocused={isSearchFocused}
                editingTimeId={editingTimeId}
                focusedAddTaskPerson={
                  frame >= CUES.s5.clickAddTask && frame < CUES.s5.clickSubmitTask ? 'ISHI' : null
                }
              />
            </div>
          </div>

          {showRemoveModal && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 75,
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 24,
              }}
            >
              <div
                style={{
                  width: 450,
                  borderRadius: 18,
                  border: '1.5px solid rgba(229, 184, 92, 0.65)',
                  backgroundColor: COLORS.surfaceBg,
                  padding: 3,
                  boxShadow: '0 26px 68px rgba(0,0,0,0.88)',
                }}
              >
                <div
                  style={{
                    borderRadius: 14,
                    backgroundColor: COLORS.cardBg,
                    border: `1px solid ${COLORS.innerBorder}`,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: 3,
                      background: 'linear-gradient(90deg, #8F6B13, #E5B85C, #8F6B13)',
                    }}
                  />
                  <div style={{ padding: '20px 22px' }}>
                    <div
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 18,
                        fontWeight: 700,
                        color: '#FFFFFF',
                        marginBottom: 10,
                      }}
                    >
                      Remove Intern?
                    </div>
                    <div
                      style={{
                        fontSize: 13.5,
                        color: COLORS.textSecondary,
                        lineHeight: 1.5,
                        marginBottom: 18,
                      }}
                    >
                      Are you sure you want to remove{' '}
                      <strong style={{ color: COLORS.gold }}>ISHI</strong> from the list? All tasks
                      will be deleted.
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                      <div
                        data-target="modal-cancel-btn"
                        style={{
                          padding: '7px 18px',
                          borderRadius: 9,
                          backgroundColor: COLORS.surfaceBg,
                          border: '1.5px solid rgba(229, 184, 92, 0.6)',
                          boxShadow: '0 0 0 3px rgba(229, 184, 92, 0.22)',
                          color: '#F4F4F6',
                          fontSize: 12.5,
                          fontWeight: 600,
                        }}
                      >
                        Cancel
                      </div>
                      <div
                        style={{
                          padding: '7px 18px',
                          borderRadius: 9,
                          backgroundColor: '#E11D48',
                          color: '#FFFFFF',
                          fontSize: 12.5,
                          fontWeight: 700,
                        }}
                      >
                        Remove
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </BrowserWindow>

      <KineticSectionStinger step="05" title="Tasks, Checklists & Safeguards" />

      <DomCursor steps={steps} initialPos={[780, 740]} />
    </StageBackdrop>
  );
};
