/**
 * Plug-and-play module entry point for mounting the Alpha Premier Group
 * Daily Progress Report inside a centralized internal portal shell/router.
 *
 * Example usage inside a parent portal route:
 *   import { DailyProgressApp } from './modules/daily-progress/module';
 *   <Route path="/daily-progress/*" element={<DailyProgressApp />} />
 */
export { DailyProgressApp, DEFAULT_INTERNS, type DailyProgressAppProps } from './App';
export {
  APBACKUP_ACTIVE_INTERNS,
  APBACKUP_COMPLETED_INTERNS,
  LEGACY_DPR_INTERNS,
  DEFAULT_INTERN_DIRECTORY,
  HISTORICAL_NAME_TO_EMP_NO,
  getFirstName,
  getHistoricalAliasesForEmpNo,
  findInternByEmployeeNo,
  findInternByDisplayName,
  findInternProfile,
  formatInternApgId,
  parseInternApgId,
} from './data/internDirectory';
export {
  storageService,
  STORAGE_KEYS,
  DEFAULT_EMPLOYEE_NUMBERS,
  registerDatabaseAdapter,
  scheduleDebouncedWrite,
  flushPendingWrites,
  queryTasksByMonth,
  queryTasksByDate,
  queryTasksByDateRange,
  queryTasksByInternHistory,
  queryTasksByInternDateRange,
  getAvailableTaskYears,
  upsertTaskRow,
  patchTaskRow,
  incrementTaskCountAtomic,
  deleteTaskRow,
  batchUpsertTaskRows,
  batchDeleteTaskRows,
  loadInternDirectory,
  saveInternDirectory,
  loadInternSchoolReportEdits,
  saveInternSchoolReportEditAtomic,
  saveInternTurnoverAtomic,
  exportModuleBackup,
  serializeModuleBackup,
  downloadModuleBackupJson,
  parseModuleBackupJson,
  restoreModuleBackup,
  clearModuleStorage,
  type DprDatabaseAdapter,
  type DprModuleBackup,
  type DprModuleBackupData,
} from './services/storage';
export type {
  InternProfile,
  InternStatus,
  TaskRecord,
  TaskStatus,
  MonthSummary,
  InternTurnoverDocument,
  TurnoverRow,
  TurnoverSubDetail,
} from './types';
