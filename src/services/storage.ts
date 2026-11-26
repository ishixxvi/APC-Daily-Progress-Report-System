import { InternProfile, InternStatus, InternTurnoverDocument, TaskRecord, TaskStatus } from '../types';
import {
  DEFAULT_INTERN_DIRECTORY,
  formatInternApgId,
  formatTitleCaseName,
  getFirstName,
  getNextLegacyPlaceholderId,
  parseInternApgId,
} from '../data/internDirectory';

/**
 * Strictly namespaced localStorage keys for the Alpha Premier Group
 * Daily Progress Report standalone module (`apg_dpr_*`).
 * Prevents collisions with sibling modules (e.g., Alpha Premier Attendance)
 * when mounted inside a centralized company portal on the same origin.
 */
export const STORAGE_KEYS = {
  TASKS: 'apg_dpr_tasks_v1',
  INTERN_DIRECTORY: 'apg_dpr_intern_directory_v1',
  INTERN_ROSTER: 'apg_dpr_intern_roster_v1',
  ARCHIVED_INTERNS: 'apg_dpr_archived_interns_v1',
  EMPLOYEE_NUMBERS: 'apg_dpr_employee_numbers_v1',
  SCHOOL_REPORT_EDITS: 'apg_dpr_school_report_edits_v1',
  INTERN_TURNOVERS: 'apg_dpr_intern_turnovers_v1',
  MIGRATIONS: 'apg_dpr_migrations_v1',
} as const;

export const DEFAULT_EMPLOYEE_NUMBERS: Record<string, string> = Object.fromEntries(
  DEFAULT_INTERN_DIRECTORY.map((p) => [p.display_name.trim().toUpperCase(), p.employee_no])
);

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
  syncedApbackup20261125: 'apg_synced_apbackup_20261125_v1',
} as const;

export type MigrationFlagKey = keyof typeof LEGACY_MIGRATION_KEYS;

export interface DprModuleBackupData {
  tasks: TaskRecord[];
  internDirectory?: InternProfile[];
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

// --- Intern Directory & Employee Numbers (Synced from `.apbackup` + Legacy DPR Logs) ---

const VALID_INTERN_STATUSES: ReadonlySet<string> = new Set<InternStatus>(['Active', 'Completed']);

function isInternProfileArray(v: unknown): v is InternProfile[] {
  if (!Array.isArray(v)) return false;
  return v.every(
    (item) =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as InternProfile).employee_no === 'string' &&
      typeof (item as InternProfile).full_name === 'string' &&
      typeof (item as InternProfile).display_name === 'string' &&
      typeof (item as InternProfile).role === 'string' &&
      VALID_INTERN_STATUSES.has((item as InternProfile).status)
  );
}

export function loadInternDirectory(historicalDisplayNames: string[] = []): InternProfile[] {
  const needsApbackupMigration = !hasMigrationFlag('syncedApbackup20261125');
  const stored = readJson<unknown>(STORAGE_KEYS.INTERN_DIRECTORY);

  // Canonical full name upgrades for middle initials (auto-applied to existing localStorage sessions)
  const CANONICAL_FULL_NAME_UPGRADES: Record<string, { oldNames: string[]; newName: string }> = {
    LORRAINE: {
      oldNames: ['LORRAINE ISABEL CABIGON', 'LORRAINE'],
      newName: 'Lorraine Isabel B. Cabigon',
    },
    ISHI: {
      oldNames: ['KIZZIAH ISHI DE GUERTO', 'ISHI'],
      newName: 'Kizziah Ishi C. De Guerto',
    },
    NARCISO: {
      oldNames: ['NARCISO LONTOC', 'NARCISO'],
      newName: 'Narciso Jose B. Lontoc',
    },
    MARGAUX: {
      oldNames: ['MARGAUX ZYANN DELAOG', 'MARGAUX'],
      newName: 'Margaux Zyann J. Delaog',
    },
  };

  let directory: InternProfile[];
  let upgradedMiddleInitials = false;
  let upgradedLegacyIds = false;

  if (!needsApbackupMigration && isInternProfileArray(stored) && stored.length > 0) {
    directory = stored.map((p) => {
      const cleanDisp = p.display_name.trim().toUpperCase();
      let resolvedFull = p.full_name.trim() || formatTitleCaseName(p.display_name);
      const upgrade = CANONICAL_FULL_NAME_UPGRADES[cleanDisp];
      if (upgrade && upgrade.oldNames.includes(resolvedFull.toUpperCase())) {
        resolvedFull = upgrade.newName;
        upgradedMiddleInitials = true;
      }
      return {
        ...p,
        employee_no: p.employee_no.trim(),
        display_name: cleanDisp,
        full_name: resolvedFull,
        role: p.role.trim() || 'Intern',
      };
    });
  } else {
    // Seed canonical `.apbackup` + legacy directory and preserve any user-added custom interns
    const baseByDisplay = new Map<string, InternProfile>();
    const baseByEmpNo = new Map<string, InternProfile>();
    DEFAULT_INTERN_DIRECTORY.forEach((p) => {
      const clone = { ...p };
      baseByDisplay.set(clone.display_name.trim().toUpperCase(), clone);
      baseByEmpNo.set(clone.employee_no.trim().toUpperCase(), clone);
    });

    if (isInternProfileArray(stored)) {
      stored.forEach((custom) => {
        const cleanDisp = custom.display_name.trim().toUpperCase();
        const cleanEmp = custom.employee_no.trim().toUpperCase();
        if (
          cleanDisp &&
          cleanDisp !== "MA'AM JEAN" &&
          cleanDisp !== 'MAAM JEAN' &&
          cleanDisp !== 'CRIS' &&
          cleanDisp !== 'GROUP TASK' &&
          !baseByDisplay.has(cleanDisp) &&
          !baseByEmpNo.has(cleanEmp)
        ) {
          const entry: InternProfile = {
            employee_no: custom.employee_no.trim(),
            full_name: custom.full_name.trim() || formatTitleCaseName(cleanDisp),
            display_name: cleanDisp,
            role: custom.role.trim() || 'Intern',
            status: custom.status,
            source: custom.source || 'custom',
          };
          baseByDisplay.set(cleanDisp, entry);
          baseByEmpNo.set(cleanEmp, entry);
        }
      });
    }

    directory = Array.from(baseByDisplay.values());
    markMigrationFlag('syncedApbackup20261125');
  }

  // Map of canonical employee_no -> original nickname for the 55 built-in interns
  const canonicalDisplayByEmpNo = new Map<string, string>(
    DEFAULT_INTERN_DIRECTORY.map((p) => [
      p.employee_no.trim().toUpperCase(),
      p.display_name.trim().toUpperCase(),
    ])
  );

  // Upgrade any remaining `LEGACY-XX` placeholder IDs to numbers from 89 downwards (89, 88, 87...) if not yet owned,
  // preserve original nicknames for all 55 existing interns, and ensure canonical `APG-<YEAR>-<EMP_NO>` user_id
  for (let i = 0; i < directory.length; i++) {
    const empUpper = directory[i].employee_no.trim().toUpperCase();
    if (!empUpper || empUpper.startsWith('LEGACY-')) {
      const nextNo = getNextLegacyPlaceholderId(directory);
      const { year } = parseInternApgId(directory[i]);
      directory[i] = {
        ...directory[i],
        employee_no: nextNo,
        user_id: formatInternApgId(year, nextNo),
      };
      upgradedLegacyIds = true;
    } else {
      const { year, empNo, formattedId } = parseInternApgId(directory[i]);
      const canonicalDisplay =
        directory[i].source !== 'custom'
          ? canonicalDisplayByEmpNo.get(empNo.toUpperCase())
          : undefined;
      const targetDisplay =
        canonicalDisplay ||
        directory[i].display_name.trim().toUpperCase() ||
        getFirstName(directory[i].full_name);
      if (
        directory[i].user_id !== formattedId ||
        directory[i].employee_no !== empNo ||
        directory[i].display_name !== targetDisplay
      ) {
        directory[i] = {
          ...directory[i],
          display_name: targetDisplay,
          employee_no: empNo,
          user_id: formatInternApgId(year, empNo),
        };
        upgradedLegacyIds = true;
      }
    }
  }

  // Ensure any historical/older intern found in DPR tasks who is missing from the directory
  // automatically receives an available number from 89 downwards, default role 'Intern', and status 'Completed'
  const knownDisplaySet = new Set(directory.map((p) => p.display_name.trim().toUpperCase()));
  const unmappedHistorical = Array.from(
    new Set(
      historicalDisplayNames
        .map((n) => n.trim().toUpperCase())
        .filter(
          (n) =>
            Boolean(n) &&
            n !== 'GROUP TASK' &&
            n !== "MA'AM JEAN" &&
            n !== 'MAAM JEAN' &&
            n !== 'CRIS' &&
            !knownDisplaySet.has(n)
        )
    )
  ).sort((a, b) => a.localeCompare(b));

  let changed =
    needsApbackupMigration ||
    !isInternProfileArray(stored) ||
    upgradedMiddleInitials ||
    upgradedLegacyIds;
  for (const legacyName of unmappedHistorical) {
    const nextLegacyId = getNextLegacyPlaceholderId(directory);
    directory.push({
      employee_no: nextLegacyId,
      user_id: formatInternApgId('2026', nextLegacyId),
      full_name: formatTitleCaseName(legacyName),
      display_name: legacyName,
      role: 'Intern',
      status: 'Completed',
      source: 'legacy',
    });
    knownDisplaySet.add(legacyName);
    changed = true;
  }

  if (changed) {
    saveInternDirectory(directory);
  }

  return directory;
}

export function saveInternDirectory(directory: InternProfile[]): boolean {
  const ok = writeJson(STORAGE_KEYS.INTERN_DIRECTORY, directory);
  const activeNames = directory
    .filter((p) => p.status === 'Active')
    .map((p) => p.display_name.trim().toUpperCase())
    .sort((a, b) => a.localeCompare(b));
  const completedNames = directory
    .filter((p) => p.status === 'Completed')
    .map((p) => p.display_name.trim().toUpperCase())
    .sort((a, b) => a.localeCompare(b));
  const empMap: Record<string, string> = {};
  directory.forEach((p) => {
    empMap[p.display_name.trim().toUpperCase()] = p.employee_no.trim();
  });

  writeJson(STORAGE_KEYS.INTERN_ROSTER, activeNames);
  writeJson(STORAGE_KEYS.ARCHIVED_INTERNS, completedNames);
  writeJson(STORAGE_KEYS.EMPLOYEE_NUMBERS, empMap);
  return ok;
}

export function getNextEmployeeNumber(currentMap: Record<string, string>): string {
  let maxNum = 126;
  for (const val of Object.values(currentMap)) {
    if (val.trim().toUpperCase().startsWith('LEGACY-')) continue;
    const parsed = parseInt(val.replace(/\D/g, ''), 10);
    if (!Number.isNaN(parsed) && parsed > maxNum && parsed < 10000) {
      maxNum = parsed;
    }
  }
  return String(maxNum + 1);
}

export function loadEmployeeNumbers(knownInterns: string[] = []): Record<string, string> {
  const dir = loadInternDirectory(knownInterns);
  const merged: Record<string, string> = { ...DEFAULT_EMPLOYEE_NUMBERS };
  dir.forEach((p) => {
    merged[p.display_name.trim().toUpperCase()] = p.employee_no.trim();
  });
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
  const dir = overrides?.internDirectory ?? loadInternDirectory();
  return {
    schemaVersion: 1,
    module: 'apg-daily-progress-report',
    exportedAt: new Date().toISOString(),
    data: {
      tasks: overrides?.tasks ?? loadTasks([]).tasks,
      internDirectory: dir,
      internRoster:
        overrides?.internRoster ??
        dir.filter((p) => p.status === 'Active').map((p) => p.display_name),
      archivedInterns:
        overrides?.archivedInterns ??
        dir.filter((p) => p.status === 'Completed').map((p) => p.display_name),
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
      ...(isInternProfileArray(data.internDirectory)
        ? { internDirectory: data.internDirectory }
        : {}),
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
  if (backup.data.internDirectory && isInternProfileArray(backup.data.internDirectory)) {
    saveInternDirectory(backup.data.internDirectory);
  } else {
    saveInternRoster(backup.data.internRoster);
    saveArchivedInterns(backup.data.archivedInterns);
    if (backup.data.employeeNumbers) {
      saveEmployeeNumbers(backup.data.employeeNumbers);
    }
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
  loadInternDirectory,
  saveInternDirectory,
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
