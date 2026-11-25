import { InternTurnoverDocument, TaskRecord, TaskStatus } from '../types';

/**
 * Strictly namespaced localStorage keys for the Alpha Premier Group
 * Daily Progress Report standalone module (`apg_dpr_*`).
 * Prevents collisions with sibling modules (e.g., Alpha Premier Attendance)
 * when mounted inside a centralized company portal on the same origin.
 */
export const STORAGE_KEYS = {
  TASKS: 'apg_dpr_tasks_v1',
  INTERN_ROSTER: 'apg_dpr_intern_roster_v1',
  ARCHIVED_INTERNS: 'apg_dpr_archived_interns_v1',
  EMPLOYEE_NUMBERS: 'apg_dpr_employee_numbers_v1',
  SCHOOL_REPORT_EDITS: 'apg_dpr_school_report_edits_v1',
  INTERN_TURNOVERS: 'apg_dpr_intern_turnovers_v1',
  MIGRATIONS: 'apg_dpr_migrations_v1',
} as const;

export const DEFAULT_EMPLOYEE_NUMBERS: Record<string, string> = {
  ALLAENA: '101',
  ARJEE: '102',
  BIANCA: '103',
  ISHI: '104',
  CJ: '105',
  DEIGN: '106',
  ELAIZAH: '107',
  ELLAINE: '108',
  FREDERIK: '109',
  JHON: '110',
  KHEMUEL: '111',
  KHRISTELLE: '112',
  LHOIZE: '113',
  LORD: '114',
  LORRAINE: '115',
  MARGAUX: '116',
  MARICON: '117',
  MELANIE: '118',
  MITCHI: '119',
  NARCISO: '120',
  NOEME: '121',
  PRINCE: '122',
  RAINEER: '123',
  RAPHAEL: '124',
  SOPHIA: '125',
};

const LEGACY_KEYS = {
  TASKS: 'apg_plain_tasks_v3',
  INTERN_ROSTER: 'apg_intern_roster_v3',
  ARCHIVED_INTERNS: 'apg_archived_interns_v1',
  SCHOOL_REPORT_EDITS: 'apg_school_report_edits_v1',
  INTERN_TURNOVERS: 'apg_intern_turnovers_v1',
} as const;

export const LEGACY_MIGRATION_KEYS = {
  completedChecklistsSynced: 'apg_completed_checklists_synced_v1',
  clearedPrefilledListingTime: 'apg_cleared_prefilled_listing_time_v1',
  mergedMarAug2026: 'apg_merged_mar_aug_2026_v1',
  removedMaamJeanCris: 'apg_removed_maam_jean_cris_v1',
} as const;

export type MigrationFlagKey = keyof typeof LEGACY_MIGRATION_KEYS;

export interface DprModuleBackupData {
  tasks: TaskRecord[];
  internRoster: string[];
  archivedInterns: string[];
  employeeNumbers?: Record<string, string>;
  schoolReportEdits: Record<string, string>;
  internTurnovers: Record<string, InternTurnoverDocument>;
}

export interface DprModuleBackup {
  schemaVersion: 1;
  module: 'apg-daily-progress-report';
  exportedAt: string;
  data: DprModuleBackupData;
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function readJson<T>(key: string): T | null {
  const store = getSafeStorage();
  if (!store) return null;
  try {
    const raw = store.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  const store = getSafeStorage();
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads from the canonical `apg_dpr_*` key first; if absent, transparently
 * migrates any pre-existing data from the legacy key into `apg_dpr_*`.
 */
function readWithLegacyMigration<T>(
  namespacedKey: string,
  legacyKey: string,
  validator: (value: unknown) => value is T
): { value: T | null; fromStorage: boolean } {
  const current = readJson<unknown>(namespacedKey);
  if (current !== null && validator(current)) {
    return { value: current, fromStorage: true };
  }

  const legacy = readJson<unknown>(legacyKey);
  if (legacy !== null && validator(legacy)) {
    writeJson(namespacedKey, legacy);
    return { value: legacy, fromStorage: true };
  }

  return { value: null, fromStorage: false };
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((item) => typeof item === 'string');
}

function isStringRecord(v: unknown): v is Record<string, string> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  return Object.values(v as Record<string, unknown>).every((val) => typeof val === 'string');
}

function isTurnoverRecordMap(v: unknown): v is Record<string, InternTurnoverDocument> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  return Object.values(v as Record<string, unknown>).every(
    (doc) =>
      Boolean(doc) &&
      typeof doc === 'object' &&
      typeof (doc as InternTurnoverDocument).internKey === 'string' &&
      Array.isArray((doc as InternTurnoverDocument).rows)
  );
}

const VALID_STATUSES: ReadonlySet<string> = new Set<TaskStatus>([
  'In progress',
  'Blocked',
  'Completed',
]);

function isTaskRecordArray(v: unknown): v is TaskRecord[] {
  if (!Array.isArray(v)) return false;
  return v.every(
    (item) =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as TaskRecord).id === 'string' &&
      typeof (item as TaskRecord).date === 'string' &&
      typeof (item as TaskRecord).assignedPerson === 'string' &&
      typeof (item as TaskRecord).task === 'string' &&
      VALID_STATUSES.has((item as TaskRecord).status)
  );
}

// --- Migration Flags (Consolidated under `apg_dpr_migrations_v1`) ---

function loadMigrationFlags(): Partial<Record<MigrationFlagKey, boolean>> {
  const parsed = readJson<unknown>(STORAGE_KEYS.MIGRATIONS);
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    return parsed as Partial<Record<MigrationFlagKey, boolean>>;
  }
  return {};
}

export function hasMigrationFlag(flag: MigrationFlagKey): boolean {
  const flags = loadMigrationFlags();
  if (flags[flag]) return true;

  const store = getSafeStorage();
  if (!store) return false;
  try {
    const legacyVal = store.getItem(LEGACY_MIGRATION_KEYS[flag]);
    if (legacyVal) {
      markMigrationFlag(flag);
      return true;
    }
  } catch {
    /* ignore */
  }
  return false;
}

export function markMigrationFlag(flag: MigrationFlagKey): void {
  const flags = loadMigrationFlags();
  flags[flag] = true;
  writeJson(STORAGE_KEYS.MIGRATIONS, flags);
}

// --- Tasks ---

export function loadTasks(fallback: TaskRecord[]): {
  tasks: TaskRecord[];
  wasLoadedFromStorage: boolean;
} {
  const { value, fromStorage } = readWithLegacyMigration<TaskRecord[]>(
    STORAGE_KEYS.TASKS,
    LEGACY_KEYS.TASKS,
    isTaskRecordArray
  );
  return {
    tasks: value ?? fallback,
    wasLoadedFromStorage: fromStorage,
  };
}

export function saveTasks(tasks: TaskRecord[]): boolean {
  return writeJson(STORAGE_KEYS.TASKS, tasks);
}

// --- Active Intern Roster ---

export function loadInternRoster(fallback: string[]): string[] {
  const { value } = readWithLegacyMigration<string[]>(
    STORAGE_KEYS.INTERN_ROSTER,
    LEGACY_KEYS.INTERN_ROSTER,
    isStringArray
  );
  return value && value.length > 0 ? value : fallback;
}

export function saveInternRoster(roster: string[]): boolean {
  return writeJson(STORAGE_KEYS.INTERN_ROSTER, roster);
}

// --- Archived / Former Interns ---

export function loadArchivedInterns(): string[] {
  const { value } = readWithLegacyMigration<string[]>(
    STORAGE_KEYS.ARCHIVED_INTERNS,
    LEGACY_KEYS.ARCHIVED_INTERNS,
    isStringArray
  );
  return value ?? [];
}

export function saveArchivedInterns(archived: string[]): boolean {
  return writeJson(STORAGE_KEYS.ARCHIVED_INTERNS, archived);
}

// --- Intern Employee Numbers (Sync-ready with Attendance System) ---

export function getNextEmployeeNumber(currentMap: Record<string, string>): string {
  let maxNum = 100;
  for (const val of Object.values(currentMap)) {
    const parsed = parseInt(val.replace(/\D/g, ''), 10);
    if (!Number.isNaN(parsed) && parsed > maxNum) {
      maxNum = parsed;
    }
  }
  return String(maxNum + 1);
}

export function loadEmployeeNumbers(knownInterns: string[] = []): Record<string, string> {
  const stored = readJson<unknown>(STORAGE_KEYS.EMPLOYEE_NUMBERS);
  const merged: Record<string, string> = {
    ...DEFAULT_EMPLOYEE_NUMBERS,
    ...(isStringRecord(stored) ? stored : {}),
  };

  let changed = !isStringRecord(stored);
  const sortedKnown = Array.from(
    new Set(knownInterns.map((n) => n.trim().toUpperCase()).filter((n) => n && n !== 'GROUP TASK'))
  ).sort((a, b) => a.localeCompare(b));

  for (const name of sortedKnown) {
    if (!merged[name]) {
      merged[name] = getNextEmployeeNumber(merged);
      changed = true;
    }
  }

  if (changed) {
    writeJson(STORAGE_KEYS.EMPLOYEE_NUMBERS, merged);
  }
  return merged;
}

export function saveEmployeeNumbers(map: Record<string, string>): boolean {
  return writeJson(STORAGE_KEYS.EMPLOYEE_NUMBERS, map);
}

// --- Weekly School Report Custom Activity Edits ---

export function loadSchoolReportEdits(): Record<string, string> {
  const { value } = readWithLegacyMigration<Record<string, string>>(
    STORAGE_KEYS.SCHOOL_REPORT_EDITS,
    LEGACY_KEYS.SCHOOL_REPORT_EDITS,
    isStringRecord
  );
  return value ?? {};
}

export function saveSchoolReportEdits(edits: Record<string, string>): boolean {
  return writeJson(STORAGE_KEYS.SCHOOL_REPORT_EDITS, edits);
}

// --- Intern Turnover Drafts ---

export function loadInternTurnovers(): Record<string, InternTurnoverDocument> {
  const { value } = readWithLegacyMigration<Record<string, InternTurnoverDocument>>(
    STORAGE_KEYS.INTERN_TURNOVERS,
    LEGACY_KEYS.INTERN_TURNOVERS,
    isTurnoverRecordMap
  );
  return value ?? {};
}

export function saveInternTurnovers(
  turnovers: Record<string, InternTurnoverDocument>
): boolean {
  return writeJson(STORAGE_KEYS.INTERN_TURNOVERS, turnovers);
}

// --- Standalone JSON Backup & Restore API ---

export function exportModuleBackup(
  overrides?: Partial<DprModuleBackupData>
): DprModuleBackup {
  return {
    schemaVersion: 1,
    module: 'apg-daily-progress-report',
    exportedAt: new Date().toISOString(),
    data: {
      tasks: overrides?.tasks ?? loadTasks([]).tasks,
      internRoster: overrides?.internRoster ?? loadInternRoster([]),
      archivedInterns: overrides?.archivedInterns ?? loadArchivedInterns(),
      employeeNumbers: overrides?.employeeNumbers ?? loadEmployeeNumbers(),
      schoolReportEdits: overrides?.schoolReportEdits ?? loadSchoolReportEdits(),
      internTurnovers: overrides?.internTurnovers ?? loadInternTurnovers(),
    },
  };
}

export function serializeModuleBackup(overrides?: Partial<DprModuleBackupData>): string {
  return JSON.stringify(exportModuleBackup(overrides), null, 2);
}

export function downloadModuleBackupJson(
  overrides?: Partial<DprModuleBackupData>,
  filename?: string
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const json = serializeModuleBackup(overrides);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename || `apg_dpr_backup_${stamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function parseModuleBackupJson(rawJson: string): DprModuleBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON backup file.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Backup payload must be a JSON object.');
  }

  const candidate = parsed as Partial<DprModuleBackup>;
  if (candidate.module !== 'apg-daily-progress-report') {
    throw new Error('Backup file does not belong to the Daily Progress Report module.');
  }
  if (candidate.schemaVersion !== 1 || !candidate.data || typeof candidate.data !== 'object') {
    throw new Error('Unsupported or malformed backup schema version.');
  }

  const data = candidate.data as Partial<DprModuleBackupData>;
  if (!isTaskRecordArray(data.tasks)) {
    throw new Error('Backup tasks array is missing or invalid.');
  }
  if (!isStringArray(data.internRoster)) {
    throw new Error('Backup intern roster is missing or invalid.');
  }

  return {
    schemaVersion: 1,
    module: 'apg-daily-progress-report',
    exportedAt: typeof candidate.exportedAt === 'string' ? candidate.exportedAt : new Date().toISOString(),
    data: {
      tasks: data.tasks,
      internRoster: data.internRoster,
      archivedInterns: isStringArray(data.archivedInterns) ? data.archivedInterns : [],
      employeeNumbers: isStringRecord(data.employeeNumbers)
        ? { ...DEFAULT_EMPLOYEE_NUMBERS, ...data.employeeNumbers }
        : { ...DEFAULT_EMPLOYEE_NUMBERS },
      schoolReportEdits: isStringRecord(data.schoolReportEdits) ? data.schoolReportEdits : {},
      internTurnovers: isTurnoverRecordMap(data.internTurnovers) ? data.internTurnovers : {},
    },
  };
}

export function restoreModuleBackup(backup: DprModuleBackup): DprModuleBackupData {
  saveTasks(backup.data.tasks);
  saveInternRoster(backup.data.internRoster);
  saveArchivedInterns(backup.data.archivedInterns);
  if (backup.data.employeeNumbers) {
    saveEmployeeNumbers(backup.data.employeeNumbers);
  }
  saveSchoolReportEdits(backup.data.schoolReportEdits);
  saveInternTurnovers(backup.data.internTurnovers);
  return backup.data;
}

/**
 * Clears ONLY this module's `apg_dpr_*` keys without affecting any other
 * Alpha Premier portal modules sharing the same browser origin.
 */
export function clearModuleStorage(): void {
  const store = getSafeStorage();
  if (!store) return;
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      store.removeItem(key);
    } catch {
      /* ignore */
    }
  });
}

export const storageService = {
  STORAGE_KEYS,
  DEFAULT_EMPLOYEE_NUMBERS,
  hasMigrationFlag,
  markMigrationFlag,
  loadTasks,
  saveTasks,
  loadInternRoster,
  saveInternRoster,
  loadArchivedInterns,
  saveArchivedInterns,
  loadEmployeeNumbers,
  saveEmployeeNumbers,
  getNextEmployeeNumber,
  loadSchoolReportEdits,
  saveSchoolReportEdits,
  loadInternTurnovers,
  saveInternTurnovers,
  exportModuleBackup,
  serializeModuleBackup,
  downloadModuleBackupJson,
  parseModuleBackupJson,
  restoreModuleBackup,
  clearModuleStorage,
};
