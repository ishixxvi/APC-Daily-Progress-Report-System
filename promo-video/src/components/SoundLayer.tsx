import React from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import { CUES, SCENES, TOTAL_FRAMES } from '../timeline';

function uniqueClampedFrames(raw: number[]): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const val of raw) {
    const f = Math.max(0, Math.min(TOTAL_FRAMES - 36, Math.round(val)));
    if (!seen.has(f)) {
      seen.add(f);
      out.push(f);
    }
  }
  out.sort((a, b) => a - b);
  return out;
}

function burst(start: number, count: number, step: number): number[] {
  const arr: number[] = [];
  for (let i = 0; i < count; i++) {
    arr.push(start + i * step);
  }
  return arr;
}

const CLICK_FRAMES = uniqueClampedFrames([
  SCENES.hook.from + CUES.s1.contextMenuOpen,
  SCENES.hook.from + CUES.s1.mergeClick,

  SCENES.calendar.from + CUES.s2.clickYear,
  SCENES.calendar.from + CUES.s2.select2025,
  SCENES.calendar.from + CUES.s2.select2026,
  SCENES.calendar.from + CUES.s2.select2027,
  SCENES.calendar.from + CUES.s2.clickCalendar,
  SCENES.calendar.from + CUES.s2.clickNextMonth,
  SCENES.calendar.from + CUES.s2.clickTodayBtn,
  SCENES.calendar.from + CUES.s2.clickAllDays,

  SCENES.attendance.from + CUES.s4.clickInput,
  SCENES.attendance.from + CUES.s4.checkIshi,
  SCENES.attendance.from + CUES.s4.clickSelectAll,
  SCENES.attendance.from + CUES.s4.clickAddToday,

  SCENES.taskLogging.from + CUES.s5.clickAddTask,
  SCENES.taskLogging.from + CUES.s5.clickSubmitTask,
  SCENES.taskLogging.from + CUES.s5.clickInlineEdit,
  SCENES.taskLogging.from + CUES.s5.pressEnterSave,
  SCENES.taskLogging.from + CUES.s5.clickChecklistBtn,
  SCENES.taskLogging.from + CUES.s5.typeChecklistItem,
  SCENES.taskLogging.from + CUES.s5.directClickComplete1,
  SCENES.taskLogging.from + CUES.s5.directClickInProgress,
  SCENES.taskLogging.from + CUES.s5.directClickComplete2,
  SCENES.taskLogging.from + CUES.s5.clickSearchBar,
  SCENES.taskLogging.from + CUES.s5.clearSearch,
  SCENES.taskLogging.from + CUES.s5.clickRemoveX,
  SCENES.taskLogging.from + CUES.s5.clickCancelRemove,

  SCENES.manageInterns.from + CUES.s6.clickManageBtn,
  SCENES.manageInterns.from + CUES.s6.typeFullName,
  SCENES.manageInterns.from + CUES.s6.typeRole,
  SCENES.manageInterns.from + CUES.s6.clickAddInternBtn,
  SCENES.manageInterns.from + CUES.s6.highlightInlineEdit,
  SCENES.manageInterns.from + CUES.s6.clickArchiveBtn,
  SCENES.manageInterns.from + CUES.s6.confirmArchiveClick,
  SCENES.manageInterns.from + CUES.s6.clickArchivedTab,
  SCENES.manageInterns.from + CUES.s6.backToActiveTab,

  SCENES.downloadReport.from + CUES.s7.clickDownloadBtn,
  SCENES.downloadReport.from + CUES.s7.clickDailyTab,
  SCENES.downloadReport.from + CUES.s7.clickWeeklyTab,
  SCENES.downloadReport.from + CUES.s7.clickMonthlyTab,
  SCENES.downloadReport.from + CUES.s7.openWeekPopover,
  SCENES.downloadReport.from + CUES.s7.clickWeekRow,
  SCENES.downloadReport.from + CUES.s7.clickDownloadPdf,

  SCENES.weeklySchoolReport.from + CUES.s8.clickSchoolBtn,
  SCENES.weeklySchoolReport.from + CUES.s8.clickInternBox,
  SCENES.weeklySchoolReport.from + CUES.s8.selectIshi,
  SCENES.weeklySchoolReport.from + CUES.s8.clickStartDate,
  SCENES.weeklySchoolReport.from + CUES.s8.closeDatePicker,
  SCENES.weeklySchoolReport.from + CUES.s8.clickConvertBtn,
  SCENES.weeklySchoolReport.from + CUES.s8.clickResetBtn,
  SCENES.weeklySchoolReport.from + CUES.s8.clickWeeklyTab,
  SCENES.weeklySchoolReport.from + CUES.s8.clickInlineBox,
  SCENES.weeklySchoolReport.from + CUES.s8.clickDownloadBtns,

  SCENES.internTurnover.from + CUES.s9.clickTurnoverBtn,
  SCENES.internTurnover.from + CUES.s9.selectIshi,
  SCENES.internTurnover.from + CUES.s9.clickJobBox,
  SCENES.internTurnover.from + CUES.s9.applyBoldCtrlB,
  SCENES.internTurnover.from + CUES.s9.clickAddTaskRow,
  SCENES.internTurnover.from + CUES.s9.focusTurnoverCol,
  SCENES.internTurnover.from + CUES.s9.clickSaveTurnover,
  SCENES.internTurnover.from + CUES.s9.clickDownloadBtn,
]);

const TYPE_FRAMES = uniqueClampedFrames([
  ...burst(SCENES.hook.from + CUES.s1.typingLag, 6, 7),
  ...burst(SCENES.attendance.from + CUES.s4.typeIshi, 4, 9),
  ...burst(SCENES.taskLogging.from + CUES.s5.typeTaskStart, 6, 7),
  ...burst(SCENES.taskLogging.from + CUES.s5.clickChecklistBtn + 26, 7, 11),
  ...burst(SCENES.taskLogging.from + CUES.s5.clickTimeCell + 10, 6, 8),
  ...burst(SCENES.taskLogging.from + CUES.s5.clickSearchBar + 12, 4, 8),
  ...burst(SCENES.manageInterns.from + CUES.s6.typeFullName + 6, 5, 7),
  ...burst(SCENES.manageInterns.from + CUES.s6.typeRole + 6, 4, 7),
  ...burst(SCENES.weeklySchoolReport.from + CUES.s8.clickInlineBox + 8, 5, 6),
  ...burst(SCENES.internTurnover.from + CUES.s9.pressEnterLink + 8, 6, 7),
  ...burst(SCENES.internTurnover.from + CUES.s9.typeRecipients + 6, 4, 7),
]);

const WHOOSH_FRAMES = uniqueClampedFrames([
  SCENES.calendar.from,
  SCENES.summary.from,
  SCENES.summary.from + CUES.s3.popOutEnter,
  SCENES.attendance.from,
  SCENES.attendance.from + CUES.s4.panToIshiRow,
  SCENES.taskLogging.from,
  SCENES.manageInterns.from,
  SCENES.manageInterns.from + CUES.s6.openModal,
  SCENES.downloadReport.from,
  SCENES.downloadReport.from + CUES.s7.openModal,
  SCENES.weeklySchoolReport.from,
  SCENES.weeklySchoolReport.from + CUES.s8.openModal,
  SCENES.weeklySchoolReport.from + CUES.s8.heroConvertPopEnter,
  SCENES.weeklySchoolReport.from + CUES.s8.heroDocPreviewEnter,
  SCENES.internTurnover.from,
  SCENES.internTurnover.from + CUES.s9.openModal,
  SCENES.internTurnover.from + CUES.s9.heroDocPreviewEnter,
  SCENES.closing.from,
]);

const CHIME_FRAMES = uniqueClampedFrames([
  SCENES.hook.from + CUES.s1.logoReveal,
  SCENES.summary.from + CUES.s3.tickUpStart + 45,
  SCENES.taskLogging.from + CUES.s5.pasteSplitTrigger,
  SCENES.taskLogging.from + CUES.s5.directClickComplete1 + 12,
  SCENES.taskLogging.from + CUES.s5.directClickComplete2 + 12,
  SCENES.downloadReport.from + CUES.s7.clickDownloadPdf + 12,
  SCENES.weeklySchoolReport.from + CUES.s8.clickConvertBtn + 12,
  SCENES.weeklySchoolReport.from + CUES.s8.clickDownloadBtns + 15,
  SCENES.internTurnover.from + CUES.s9.clickSaveTurnover + 6,
  SCENES.internTurnover.from + CUES.s9.clickDownloadBtn + 12,
  SCENES.closing.from + CUES.s10.logoLockup + 12,
]);

export const SoundLayer: React.FC<{ includeMusic?: boolean }> = ({ includeMusic = true }) => {
  return (
    <>
      {includeMusic && (
        <Audio
          src={staticFile('sfx/bg-upbeat-corporate.wav')}
          loop
          volume={(f) =>
            interpolate(
              f,
              [
                0,
                8,
                60,
                95,
                SCENES.closing.from - 10,
                SCENES.closing.from + 40,
                TOTAL_FRAMES - 45,
                TOTAL_FRAMES,
              ],
              [0, 0.26, 0.26, 0.13, 0.13, 0.24, 0.24, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            )
          }
        />
      )}

      {CLICK_FRAMES.map((f) => (
        <Sequence key={`click-${f}`} from={f} durationInFrames={10}>
          <Audio src={staticFile('sfx/click.wav')} volume={0.42} />
        </Sequence>
      ))}

      {TYPE_FRAMES.map((f) => (
        <Sequence key={`type-${f}`} from={f} durationInFrames={6}>
          <Audio src={staticFile('sfx/type.wav')} volume={0.26} />
        </Sequence>
      ))}

      {WHOOSH_FRAMES.map((f) => (
        <Sequence key={`whoosh-${f}`} from={f} durationInFrames={16}>
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
        </Sequence>
      ))}

      {CHIME_FRAMES.map((f) => (
        <Sequence key={`chime-${f}`} from={f} durationInFrames={32}>
          <Audio src={staticFile('sfx/chime.wav')} volume={0.38} />
        </Sequence>
      ))}
    </>
  );
};