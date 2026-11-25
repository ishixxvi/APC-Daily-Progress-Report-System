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
  storageService,
  STORAGE_KEYS,
  DEFAULT_EMPLOYEE_NUMBERS,
  exportModuleBackup,
  serializeModuleBackup,
  downloadModuleBackupJson,
  parseModuleBackupJson,
  restoreModuleBackup,
  clearModuleStorage,
  type DprModuleBackup,
  type DprModuleBackupData,
} from './services/storage';
export type {
  TaskRecord,
  TaskStatus,
  MonthSummary,
  InternTurnoverDocument,
  TurnoverRow,
  TurnoverSubDetail,
} from './types';
