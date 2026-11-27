import { InternProfile, InternStatus, InternTurnoverDocument, TaskRecord, TaskStatus } from '../types';
import {
  DEFAULT_INTERN_DIRECTORY,
  findInternProfile,
  formatInternApgId,
  formatTitleCaseName,
  getFirstName,
  isLegacyOrBelow90EmployeeNo,
  parseInternApgId,
} from '../data/internDirectory';
import { INITIAL_TASKS } from '../data/defaultTasks';

/**
 * Strictly namespaced localStorage keys for the Alpha Premier Group
 * Daily Progress Report standalone module (`apg_dpr_*`).
 * Prevents collisions with sibling modules (e.g., Alpha Premier Attendance)
 * when mounted inside a centralized company portal on the same origin.
 */
export const STORAGE_KEYS = {
  TASKS: 'apg_dpr_tasks_v1',
  TASK_DELTAS: 'apg_dpr_task_deltas_v2',
  TASK_DELETED_IDS: 'apg_dpr_task_deleted_ids_v2',
  INTERN_DIRECTORY: 'apg_dpr_intern_directory_v1',
  INTERN_ROSTER: 'apg_dpr_intern_roster_v1',
  ARCHIVED_INTERNS: 'apg_dpr_archived_interns_v1',
  EMPLOYEE_NUMBERS: 'apg_dpr_employee_numbers_v1',
  SCHOOL_REPORT_EDITS: 'apg_dpr_school_report_edits_v1',
  SCHOOL_REPORT_BY_EMP_PREFIX: 'apg_dpr_school_report_emp_',
  INTERN_TURNOVERS: 'apg_dpr_intern_turnovers_v1',
  TURNOVER_BY_EMP_PREFIX: 'apg_dpr_turnover_emp_',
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
  indexedRowStoreMigratedV2: 'apg_indexed_row_store_v2',
  syncedNov2026GoogleDocV1: 'apg_synced_nov2026_gdoc_v1',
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

/**
 * Optional pluggable remote database adapter (e.g. Firebase Firestore, Supabase, or REST API)
 * so row-level atomic operations can replicate to a shared cloud backend without changing any UI components.
 */
export interface DprDatabaseAdapter {
  upsertTaskRow?: (task: TaskRecord) => void | Promise<void>;
  patchTaskRow?: (taskId: string, patch: Partial<TaskRecord>) => void | Promise<void>;
  incrementTaskCount?: (
    taskId: string,
    field: 'listingsCount' | 'inquiriesCount',
    delta: number
  ) => void | Promise<void>;
  deleteTaskRow?: (taskId: string) => void | Promise<void>;
  saveInternSchoolReportEdit?: (
    employeeNo: string,
    entryKey: string,
    value: string
  ) => void | Promise<void>;
  saveInternTurnoverDraft?: (
    employeeNo: string,
    doc: InternTurnoverDocument
  ) => void | Promise<void>;
  saveInternProfile?: (profile: InternProfile) => void | Promise<void>;
}

let activeDatabaseAdapter: DprDatabaseAdapter | null = null;

export function registerDatabaseAdapter(adapter: DprDatabaseAdapter | null): void {
  activeDatabaseAdapter = adapter;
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

function isTaskRecord(item: unknown): item is TaskRecord {
  return (
    Boolean(item) &&
    typeof item === 'object' &&
    typeof (item as TaskRecord).id === 'string' &&
    typeof (item as TaskRecord).date === 'string' &&
    typeof (item as TaskRecord).assignedPerson === 'string' &&
    typeof (item as TaskRecord).task === 'string' &&
    VALID_STATUSES.has((item as TaskRecord).status)
  );
}

function isTaskRecordArray(v: unknown): v is TaskRecord[] {
  if (!Array.isArray(v)) return false;
  return v.every(isTaskRecord);
}

function isTaskRecordMap(v: unknown): v is Record<string, TaskRecord> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  return Object.values(v as Record<string, unknown>).every(isTaskRecord);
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

// --- Debounced Write Queue (Reduces storage write load during rapid typing / stepping) ---

const pendingDebouncedJobs = new Map<string, { timer: ReturnType<typeof setTimeout>; fn: () => void }>();

export function scheduleDebouncedWrite(key: string, fn: () => void, delayMs = 600): void {
  const existing = pendingDebouncedJobs.get(key);
  if (existing) {
    clearTimeout(existing.timer);
  }
  const timer = setTimeout(() => {
    pendingDebouncedJobs.delete(key);
    fn();
  }, delayMs);
  pendingDebouncedJobs.set(key, { timer, fn });
}

export function flushPendingWrites(): void {
  if (pendingDebouncedJobs.size === 0) return;
  const jobs = Array.from(pendingDebouncedJobs.values());
  pendingDebouncedJobs.clear();
  for (const job of jobs) {
    clearTimeout(job.timer);
    try {
      job.fn();
    } catch {
      /* ignore */
    }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', flushPendingWrites);
  window.addEventListener('pagehide', flushPendingWrites);
}

// --- Indexed In-Memory + Delta-Persisted Task Repository ---
// Avoids serializing all 5,500+ historical tasks on every keystroke by storing
// row-level modified/added task deltas (`TASK_DELTAS`) and deleted IDs (`TASK_DELETED_IDS`),
// while keeping secondary indexes by `YYYY-MM`, `YYYY-MM-DD`, and `employeeNo`.

const DEFAULT_EMP_NO_BY_DISPLAY: Record<string, string> = Object.fromEntries(
  DEFAULT_INTERN_DIRECTORY.map((p) => [p.display_name.trim().toUpperCase(), p.employee_no.trim()])
);

class IndexedTaskRepository {
  private initialized = false;
  private tasksById = new Map<string, TaskRecord>();
  private deltaRowsById: Record<string, TaskRecord> = {};
  private deletedIds = new Set<string>();
  private monthIndex = new Map<string, Set<string>>(); // "YYYY-MM" -> Set<taskId>
  private dateIndex = new Map<string, Set<string>>(); // "YYYY-MM-DD" -> Set<taskId>
  private empNoIndex = new Map<string, Set<string>>(); // "104" -> Set<taskId>
  private personIndex = new Map<string, Set<string>>(); // "ISHI" -> Set<taskId>

  private getMonthKey(year: number, month: number): string {
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  private normalizeTask(t: TaskRecord): TaskRecord {
    const cleanPerson = t.assignedPerson.trim().toUpperCase();
    const resolvedEmpNo =
      (t.employeeNo && !t.employeeNo.trim().toUpperCase().startsWith('LEGACY-')
        ? t.employeeNo.trim()
        : '') ||
      DEFAULT_EMP_NO_BY_DISPLAY[cleanPerson] ||
      t.employeeNo;
    if (resolvedEmpNo && t.employeeNo !== resolvedEmpNo) {
      return { ...t, assignedPerson: cleanPerson, employeeNo: resolvedEmpNo };
    }
    return t;
  }

  private indexTask(task: TaskRecord): void {
    const mKey = this.getMonthKey(task.year, task.month);
    if (!this.monthIndex.has(mKey)) this.monthIndex.set(mKey, new Set());
    this.monthIndex.get(mKey)!.add(task.id);

    const dKey = task.date;
    if (!this.dateIndex.has(dKey)) this.dateIndex.set(dKey, new Set());
    this.dateIndex.get(dKey)!.add(task.id);

    const pKey = task.assignedPerson.trim().toUpperCase();
    if (pKey) {
      if (!this.personIndex.has(pKey)) this.personIndex.set(pKey, new Set());
      this.personIndex.get(pKey)!.add(task.id);
    }

    const eKey = (task.employeeNo || DEFAULT_EMP_NO_BY_DISPLAY[pKey] || '').trim().toUpperCase();
    if (eKey) {
      if (!this.empNoIndex.has(eKey)) this.empNoIndex.set(eKey, new Set());
      this.empNoIndex.get(eKey)!.add(task.id);
    }
  }

  private unindexTask(task: TaskRecord): void {
    const mKey = this.getMonthKey(task.year, task.month);
    this.monthIndex.get(mKey)?.delete(task.id);

    this.dateIndex.get(task.date)?.delete(task.id);

    const pKey = task.assignedPerson.trim().toUpperCase();
    if (pKey) this.personIndex.get(pKey)?.delete(task.id);

    const eKey = (task.employeeNo || DEFAULT_EMP_NO_BY_DISPLAY[pKey] || '').trim().toUpperCase();
    if (eKey) this.empNoIndex.get(eKey)?.delete(task.id);
  }

  public ensureInitialized(fallback: TaskRecord[] = INITIAL_TASKS): void {
    if (this.initialized) return;
    this.initialized = true;

    const checkAllDetails = (details?: string[]): string[] | undefined => {
      if (!details || details.length === 0) return details;
      return details.map((d) =>
        d.startsWith('[x] ') || d.startsWith('[X] ') ? d : `[x] ${d}`
      );
    };

    const sanitizeInitialRow = (t: TaskRecord): TaskRecord | null => {
      const person = t.assignedPerson.trim().toUpperCase();
      if (person === "MA'AM JEAN" || person === 'MAAM JEAN' || person === 'CRIS') {
        return null;
      }
      let next = this.normalizeTask(t);
      if (next.status === 'Completed' && next.details && next.details.length > 0) {
        const anyChecked = next.details.some(
          (d) => d.startsWith('[x] ') || d.startsWith('[X] ')
        );
        if (!anyChecked) {
          next = { ...next, details: checkAllDetails(next.details) };
        }
      }
      const lower = next.task.toLowerCase();
      const isDefaultListing =
        /\blook(?:ing)?\s+for\b/.test(lower) &&
        (lower.includes('listing') || lower.includes('inquir'));
      if (isDefaultListing && (next.time || '').trim() === '9:00 AM - 5:00 PM') {
        next = { ...next, time: '' };
      }
      return next;
    };

    // Load row-level deltas and deleted IDs if already using V2 row store
    const storedDeltas = readJson<unknown>(STORAGE_KEYS.TASK_DELTAS);
    const storedDeleted = readJson<unknown>(STORAGE_KEYS.TASK_DELETED_IDS);
    const hasDeltaStore = isTaskRecordMap(storedDeltas) || isStringArray(storedDeleted);
    const needsNov2026GdocSync = !hasMigrationFlag('syncedNov2026GoogleDocV1');

    if (hasDeltaStore) {
      this.deltaRowsById = isTaskRecordMap(storedDeltas) ? { ...storedDeltas } : {};
      this.deletedIds = new Set(isStringArray(storedDeleted) ? storedDeleted : []);

      if (needsNov2026GdocSync) {
        // Clear stale auto-generated apg-202611* overrides/deletions so fresh Nov 3-26 Google Doc logs load cleanly
        for (const id of Array.from(this.deletedIds)) {
          if (id.startsWith('apg-202611')) {
            this.deletedIds.delete(id);
          }
        }
        for (const id of Object.keys(this.deltaRowsById)) {
          if (id.startsWith('apg-202611')) {
            delete this.deltaRowsById[id];
          }
        }
        markMigrationFlag('syncedNov2026GoogleDocV1');
      }

      for (const raw of fallback) {
        if (this.deletedIds.has(raw.id)) continue;
        const clean = sanitizeInitialRow(raw);
        if (!clean) continue;
        this.tasksById.set(clean.id, clean);
        this.indexTask(clean);
      }

      for (const [id, deltaTask] of Object.entries(this.deltaRowsById)) {
        if (this.deletedIds.has(id)) continue;
        const clean = sanitizeInitialRow(deltaTask);
        if (!clean) continue;
        const prev = this.tasksById.get(id);
        if (prev) this.unindexTask(prev);
        this.tasksById.set(id, clean);
        this.deltaRowsById[id] = clean;
        this.indexTask(clean);
      }

      if (needsNov2026GdocSync) {
        this.persistDeltasNow();
      }
      return;
    }

    // One-time migration from legacy full-array storage (`apg_dpr_tasks_v1` / `apg_plain_tasks_v3`)
    const { value: legacyTasks, fromStorage } = readWithLegacyMigration<TaskRecord[]>(
      STORAGE_KEYS.TASKS,
      LEGACY_KEYS.TASKS,
      isTaskRecordArray
    );

    const baselineById = new Map<string, TaskRecord>();
    for (const raw of fallback) {
      const clean = sanitizeInitialRow(raw);
      if (clean) baselineById.set(clean.id, clean);
    }

    if (fromStorage && legacyTasks) {
      const seenInLegacy = new Set<string>();
      for (const raw of legacyTasks) {
        const clean = sanitizeInitialRow(raw);
        if (!clean) continue;
        seenInLegacy.add(clean.id);
        this.tasksById.set(clean.id, clean);
        this.indexTask(clean);

        const base = baselineById.get(clean.id);
        if (
          !base ||
          base.task !== clean.task ||
          base.status !== clean.status ||
          base.time !== clean.time ||
          base.listingsCount !== clean.listingsCount ||
          base.inquiriesCount !== clean.inquiriesCount ||
          base.assignedPerson !== clean.assignedPerson ||
          JSON.stringify(base.details || []) !== JSON.stringify(clean.details || [])
        ) {
          this.deltaRowsById[clean.id] = clean;
        }
      }

      // Include historical pre-September records and newly synced Nov 2026 Google Doc records
      for (const [id, baseTask] of baselineById.entries()) {
        if (!seenInLegacy.has(id)) {
          if (
            (baseTask.date < '2026-09-01' && !hasMigrationFlag('mergedMarAug2026')) ||
            (baseTask.date >= '2026-11-03' && needsNov2026GdocSync)
          ) {
            this.tasksById.set(id, baseTask);
            this.indexTask(baseTask);
          } else {
            this.deletedIds.add(id);
          }
        }
      }

      markMigrationFlag('completedChecklistsSynced');
      markMigrationFlag('clearedPrefilledListingTime');
      markMigrationFlag('mergedMarAug2026');
      markMigrationFlag('removedMaamJeanCris');
      markMigrationFlag('indexedRowStoreMigratedV2');
      markMigrationFlag('syncedNov2026GoogleDocV1');
      this.persistDeltasNow();
    } else {
      for (const clean of baselineById.values()) {
        this.tasksById.set(clean.id, clean);
        this.indexTask(clean);
      }
      markMigrationFlag('completedChecklistsSynced');
      markMigrationFlag('clearedPrefilledListingTime');
      markMigrationFlag('mergedMarAug2026');
      markMigrationFlag('removedMaamJeanCris');
      markMigrationFlag('indexedRowStoreMigratedV2');
      markMigrationFlag('syncedNov2026GoogleDocV1');
    }
  }

  private persistDeltasNow(): void {
    writeJson(STORAGE_KEYS.TASK_DELTAS, this.deltaRowsById);
    writeJson(STORAGE_KEYS.TASK_DELETED_IDS, Array.from(this.deletedIds));
  }

  private scheduleDeltaPersist(debounceMs = 550): void {
    if (debounceMs <= 0) {
      this.persistDeltasNow();
    } else {
      scheduleDebouncedWrite('apg_dpr_task_deltas_flush', () => this.persistDeltasNow(), debounceMs);
    }
  }

  public getTaskById(taskId: string): TaskRecord | undefined {
    this.ensureInitialized();
    return this.tasksById.get(taskId);
  }

  public getAllTasks(): TaskRecord[] {
    this.ensureInitialized();
    return Array.from(this.tasksById.values());
  }

  public queryByMonth(year: number, month: number): TaskRecord[] {
    this.ensureInitialized();
    const ids = this.monthIndex.get(this.getMonthKey(year, month));
    if (!ids || ids.size === 0) return [];
    const results: TaskRecord[] = [];
    for (const id of ids) {
      const t = this.tasksById.get(id);
      if (t) results.push(t);
    }
    return results;
  }

  public queryByDate(dateIso: string): TaskRecord[] {
    this.ensureInitialized();
    const ids = this.dateIndex.get(dateIso);
    if (!ids || ids.size === 0) return [];
    const results: TaskRecord[] = [];
    for (const id of ids) {
      const t = this.tasksById.get(id);
      if (t) results.push(t);
    }
    return results;
  }

  public queryByDateRange(startDateIso: string, endDateIso: string): TaskRecord[] {
    this.ensureInitialized();
    if (!startDateIso || !endDateIso || startDateIso > endDateIso) return [];
    const results: TaskRecord[] = [];
    for (const [dateKey, ids] of this.dateIndex.entries()) {
      if (dateKey >= startDateIso && dateKey <= endDateIso) {
        for (const id of ids) {
          const t = this.tasksById.get(id);
          if (t) results.push(t);
        }
      }
    }
    return results;
  }

  public queryByIntern(employeeNo?: string, displayName?: string): TaskRecord[] {
    this.ensureInitialized();
    const empKey = (employeeNo || '').trim().toUpperCase();
    const dispKey = (displayName || '').trim().toUpperCase();
    const matchedIds = new Set<string>();

    if (empKey && !empKey.startsWith('LEGACY-')) {
      const byEmp = this.empNoIndex.get(empKey);
      if (byEmp) byEmp.forEach((id) => matchedIds.add(id));
    }
    if (dispKey) {
      const byDisp = this.personIndex.get(dispKey);
      if (byDisp) byDisp.forEach((id) => matchedIds.add(id));
    }

    const results: TaskRecord[] = [];
    for (const id of matchedIds) {
      const t = this.tasksById.get(id);
      if (t) results.push(t);
    }
    return results.sort((a, b) => a.date.localeCompare(b.date));
  }

  public queryByInternDateRange(
    employeeNo: string | undefined,
    displayName: string | undefined,
    startDateIso: string,
    endDateIso: string
  ): TaskRecord[] {
    return this.queryByIntern(employeeNo, displayName).filter(
      (t) => t.date >= startDateIso && t.date <= endDateIso
    );
  }

  public getAvailableYears(currentCalendarYear: number): number[] {
    this.ensureInitialized();
    const maxBaseYear = Math.max(2025, currentCalendarYear);
    const yearSet = new Set<number>();
    for (let y = 2025; y <= maxBaseYear; y++) {
      yearSet.add(y);
    }
    for (const mKey of this.monthIndex.keys()) {
      const yr = parseInt(mKey.slice(0, 4), 10);
      if (!Number.isNaN(yr) && yr >= 2025) {
        yearSet.add(yr);
      }
    }
    return Array.from(yearSet).sort((a, b) => b - a);
  }

  public upsertRow(task: TaskRecord, debounceMs = 550): TaskRecord {
    this.ensureInitialized();
    const normalized = this.normalizeTask(task);
    const prev = this.tasksById.get(normalized.id);
    if (prev) this.unindexTask(prev);

    this.deletedIds.delete(normalized.id);
    this.tasksById.set(normalized.id, normalized);
    this.deltaRowsById[normalized.id] = normalized;
    this.indexTask(normalized);

    this.scheduleDeltaPersist(debounceMs);
    if (activeDatabaseAdapter?.upsertTaskRow) {
      scheduleDebouncedWrite(
        `adapter_upsert_${normalized.id}`,
        () => {
          void activeDatabaseAdapter?.upsertTaskRow?.(normalized);
        },
        debounceMs
      );
    }
    return normalized;
  }

  public patchRow(taskId: string, patch: Partial<TaskRecord>, debounceMs = 550): TaskRecord | null {
    this.ensureInitialized();
    const existing = this.tasksById.get(taskId);
    if (!existing) return null;
    this.unindexTask(existing);

    const updated = this.normalizeTask({ ...existing, ...patch, id: taskId });
    this.tasksById.set(taskId, updated);
    this.deltaRowsById[taskId] = updated;
    this.indexTask(updated);

    this.scheduleDeltaPersist(debounceMs);
    if (activeDatabaseAdapter?.patchTaskRow) {
      scheduleDebouncedWrite(
        `adapter_patch_${taskId}`,
        () => {
          void activeDatabaseAdapter?.patchTaskRow?.(taskId, patch);
        },
        debounceMs
      );
    }
    return updated;
  }

  public incrementCountAtomic(
    taskId: string,
    field: 'listingsCount' | 'inquiriesCount',
    delta: number,
    debounceMs = 450
  ): TaskRecord | null {
    this.ensureInitialized();
    const existing = this.tasksById.get(taskId);
    if (!existing) return null;

    const currentVal = existing[field] || 0;
    const nextVal = Math.max(0, currentVal + delta);
    const updated: TaskRecord = { ...existing, [field]: nextVal };

    this.tasksById.set(taskId, updated);
    this.deltaRowsById[taskId] = updated;

    this.scheduleDeltaPersist(debounceMs);
    if (activeDatabaseAdapter?.incrementTaskCount) {
      void activeDatabaseAdapter.incrementTaskCount(taskId, field, delta);
    }
    return updated;
  }

  public deleteRow(taskId: string, debounceMs = 200): boolean {
    this.ensureInitialized();
    const existing = this.tasksById.get(taskId);
    if (!existing) return false;

    this.unindexTask(existing);
    this.tasksById.delete(taskId);
    delete this.deltaRowsById[taskId];
    this.deletedIds.add(taskId);

    this.scheduleDeltaPersist(debounceMs);
    if (activeDatabaseAdapter?.deleteTaskRow) {
      void activeDatabaseAdapter.deleteTaskRow(taskId);
    }
    return true;
  }

  public batchUpsertRows(tasks: TaskRecord[], debounceMs = 250): TaskRecord[] {
    this.ensureInitialized();
    const results: TaskRecord[] = [];
    for (const t of tasks) {
      const normalized = this.normalizeTask(t);
      const prev = this.tasksById.get(normalized.id);
      if (prev) this.unindexTask(prev);

      this.deletedIds.delete(normalized.id);
      this.tasksById.set(normalized.id, normalized);
      this.deltaRowsById[normalized.id] = normalized;
      this.indexTask(normalized);
      results.push(normalized);
    }
    this.scheduleDeltaPersist(debounceMs);
    return results;
  }

  public batchDeleteRows(taskIds: string[], debounceMs = 200): void {
    this.ensureInitialized();
    for (const id of taskIds) {
      const existing = this.tasksById.get(id);
      if (!existing) continue;
      this.unindexTask(existing);
      this.tasksById.delete(id);
      delete this.deltaRowsById[id];
      this.deletedIds.add(id);
    }
    this.scheduleDeltaPersist(debounceMs);
  }

  public replaceAllTasks(tasks: TaskRecord[]): void {
    this.initialized = true;
    this.tasksById.clear();
    this.monthIndex.clear();
    this.dateIndex.clear();
    this.empNoIndex.clear();
    this.personIndex.clear();
    this.deltaRowsById = {};
    this.deletedIds.clear();

    for (const t of tasks) {
      const normalized = this.normalizeTask(t);
      this.tasksById.set(normalized.id, normalized);
      this.deltaRowsById[normalized.id] = normalized;
      this.indexTask(normalized);
    }
    this.scheduleDeltaPersist(600);
  }

  public clear(): void {
    this.initialized = false;
    this.tasksById.clear();
    this.monthIndex.clear();
    this.dateIndex.clear();
    this.empNoIndex.clear();
    this.personIndex.clear();
    this.deltaRowsById = {};
    this.deletedIds.clear();
  }
}

export const taskRepository = new IndexedTaskRepository();

// --- Row-Level & Indexed Task Service Functions ---

export function loadTasks(fallback: TaskRecord[] = INITIAL_TASKS): {
  tasks: TaskRecord[];
  wasLoadedFromStorage: boolean;
} {
  taskRepository.ensureInitialized(fallback);
  return {
    tasks: taskRepository.getAllTasks(),
    wasLoadedFromStorage: true,
  };
}

export function queryTasksByMonth(year: number, month: number): TaskRecord[] {
  return taskRepository.queryByMonth(year, month);
}

export function queryTasksByDate(dateIso: string): TaskRecord[] {
  return taskRepository.queryByDate(dateIso);
}

export function queryTasksByDateRange(startDateIso: string, endDateIso: string): TaskRecord[] {
  return taskRepository.queryByDateRange(startDateIso, endDateIso);
}

export function queryTasksByInternHistory(
  employeeNo?: string,
  displayName?: string
): TaskRecord[] {
  return taskRepository.queryByIntern(employeeNo, displayName);
}

export function queryTasksByInternDateRange(
  employeeNo: string | undefined,
  displayName: string | undefined,
  startDateIso: string,
  endDateIso: string
): TaskRecord[] {
  return taskRepository.queryByInternDateRange(employeeNo, displayName, startDateIso, endDateIso);
}

export function getAvailableTaskYears(currentCalendarYear = new Date().getFullYear()): number[] {
  return taskRepository.getAvailableYears(currentCalendarYear);
}

export function upsertTaskRow(task: TaskRecord, debounceMs = 550): TaskRecord {
  return taskRepository.upsertRow(task, debounceMs);
}

export function patchTaskRow(
  taskId: string,
  patch: Partial<TaskRecord>,
  debounceMs = 550
): TaskRecord | null {
  return taskRepository.patchRow(taskId, patch, debounceMs);
}

export function incrementTaskCountAtomic(
  taskId: string,
  field: 'listingsCount' | 'inquiriesCount',
  delta: number,
  debounceMs = 450
): TaskRecord | null {
  return taskRepository.incrementCountAtomic(taskId, field, delta, debounceMs);
}

export function deleteTaskRow(taskId: string, debounceMs = 200): boolean {
  return taskRepository.deleteRow(taskId, debounceMs);
}

export function batchUpsertTaskRows(tasks: TaskRecord[], debounceMs = 250): TaskRecord[] {
  return taskRepository.batchUpsertRows(tasks, debounceMs);
}

export function batchDeleteTaskRows(taskIds: string[], debounceMs = 200): void {
  taskRepository.batchDeleteRows(taskIds, debounceMs);
}

/**
 * Legacy bulk save wrapper (kept for backward compatibility with backup restore;
 * normal UI edits use row-level `upsertTaskRow`, `patchTaskRow`, `incrementTaskCountAtomic`, `deleteTaskRow`).
 */
export function saveTasks(tasks: TaskRecord[]): boolean {
  taskRepository.replaceAllTasks(tasks);
  return true;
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

  const canonicalDisplayByEmpNo = new Map<string, string>(
    DEFAULT_INTERN_DIRECTORY.map((p) => [
      p.employee_no.trim().toUpperCase(),
      p.display_name.trim().toUpperCase(),
    ])
  );
  const preloadedCompletedEmpSet = new Set<string>(
    DEFAULT_INTERN_DIRECTORY.filter((p) => p.status === 'Completed').map((p) =>
      p.employee_no.trim().toUpperCase()
    )
  );
  const preloadedCompletedDisplaySet = new Set<string>(
    DEFAULT_INTERN_DIRECTORY.filter((p) => p.status === 'Completed').map((p) =>
      p.display_name.trim().toUpperCase()
    )
  );

  const needsCompletedCleanup = !hasMigrationFlag('cleanedLegacyCompletedFromActiveV1');

  for (let i = 0; i < directory.length; i++) {
    const empUpper = directory[i].employee_no.trim().toUpperCase();
    const dispUpper = directory[i].display_name.trim().toUpperCase();
    const isPreloadedCompleted =
      directory[i].source === 'legacy' ||
      preloadedCompletedEmpSet.has(empUpper) ||
      preloadedCompletedDisplaySet.has(dispUpper);

    if (needsCompletedCleanup && isPreloadedCompleted && directory[i].status !== 'Completed') {
      directory[i] = {
        ...directory[i],
        status: 'Completed',
      };
      upgradedLegacyIds = true;
    }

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

  // Remove legacy interns (employee_no 89 and below) from Manage Interns directory only
  const beforeCount = directory.length;
  directory = directory.filter((p) => !isLegacyOrBelow90EmployeeNo(p));
  const removedLegacyEntries = directory.length !== beforeCount;

  let changed =
    needsApbackupMigration ||
    !isInternProfileArray(stored) ||
    upgradedMiddleInitials ||
    upgradedLegacyIds ||
    removedLegacyEntries;

  if (!hasMigrationFlag('cleanedLegacyCompletedFromActiveV1')) {
    markMigrationFlag('cleanedLegacyCompletedFromActiveV1');
    changed = true;
  }

  if (changed) {
    saveInternDirectory(directory);
  }

  return directory;
}

export function saveInternDirectory(directory: InternProfile[], debounceMs = 0): boolean {
  const persist = () => {
    writeJson(STORAGE_KEYS.INTERN_DIRECTORY, directory);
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
  };

  if (debounceMs > 0) {
    scheduleDebouncedWrite('apg_dpr_intern_directory_save', persist, debounceMs);
    return true;
  }
  persist();
  return true;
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

// --- Per-Intern (`employeeNo`-keyed) Weekly School Report Edits ---

export function loadSchoolReportEdits(): Record<string, string> {
  const { value } = readWithLegacyMigration<Record<string, string>>(
    STORAGE_KEYS.SCHOOL_REPORT_EDITS,
    LEGACY_KEYS.SCHOOL_REPORT_EDITS,
    isStringRecord
  );
  return value ?? {};
}

export function saveSchoolReportEdits(edits: Record<string, string>, debounceMs = 0): boolean {
  if (debounceMs > 0) {
    scheduleDebouncedWrite(
      'apg_dpr_school_report_all',
      () => {
        writeJson(STORAGE_KEYS.SCHOOL_REPORT_EDITS, edits);
      },
      debounceMs
    );
    return true;
  }
  return writeJson(STORAGE_KEYS.SCHOOL_REPORT_EDITS, edits);
}

/**
 * Loads an individual intern's Weekly School Report edits keyed by `employeeNo`
 * (falling back transparently to global map entries for backward compatibility).
 */
export function loadInternSchoolReportEdits(
  employeeNo: string,
  displayName?: string
): Record<string, string> {
  const cleanEmp = (employeeNo || '').trim().toUpperCase();
  const cleanDisp = (displayName || '').trim().toUpperCase();
  const perInternKey = cleanEmp ? `${STORAGE_KEYS.SCHOOL_REPORT_BY_EMP_PREFIX}${cleanEmp}` : '';
  const perInternStored = perInternKey ? readJson<unknown>(perInternKey) : null;

  const globalMap = loadSchoolReportEdits();
  const scoped: Record<string, string> = {};

  for (const [k, val] of Object.entries(globalMap)) {
    if (
      (cleanEmp && k.startsWith(`${cleanEmp}::`)) ||
      (cleanDisp && k.startsWith(`${cleanDisp}::`))
    ) {
      scoped[k] = val;
    }
  }

  if (isStringRecord(perInternStored)) {
    Object.assign(scoped, perInternStored);
  }
  return scoped;
}

/**
 * Atomically saves a single Weekly School Report day or week summary edit for one intern
 * keyed by `employeeNo` so concurrent edits by other interns never conflict.
 */
export function saveInternSchoolReportEditAtomic(
  employeeNo: string,
  entryKey: string,
  value: string | null,
  debounceMs = 600
): void {
  const cleanEmp = (employeeNo || 'UNKNOWN').trim().toUpperCase();
  const perInternKey = `${STORAGE_KEYS.SCHOOL_REPORT_BY_EMP_PREFIX}${cleanEmp}`;

  scheduleDebouncedWrite(
    `school_report_${cleanEmp}_${entryKey}`,
    () => {
      const currentInternEdits = readJson<unknown>(perInternKey);
      const internMap: Record<string, string> = isStringRecord(currentInternEdits)
        ? { ...currentInternEdits }
        : {};
      const globalMap = loadSchoolReportEdits();

      if (value === null) {
        delete internMap[entryKey];
        delete globalMap[entryKey];
      } else {
        internMap[entryKey] = value;
        globalMap[entryKey] = value;
      }

      writeJson(perInternKey, internMap);
      writeJson(STORAGE_KEYS.SCHOOL_REPORT_EDITS, globalMap);

      if (value !== null && activeDatabaseAdapter?.saveInternSchoolReportEdit) {
        void activeDatabaseAdapter.saveInternSchoolReportEdit(cleanEmp, entryKey, value);
      }
    },
    debounceMs
  );
}

// --- Per-Intern (`employeeNo`-keyed) Intern Turnover Drafts ---

export function loadInternTurnovers(): Record<string, InternTurnoverDocument> {
  const { value } = readWithLegacyMigration<Record<string, InternTurnoverDocument>>(
    STORAGE_KEYS.INTERN_TURNOVERS,
    LEGACY_KEYS.INTERN_TURNOVERS,
    isTurnoverRecordMap
  );
  const map: Record<string, InternTurnoverDocument> = value ? { ...value } : {};

  // Merge any individual per-intern (`apg_dpr_turnover_emp_<EMP_NO>`) documents
  const store = getSafeStorage();
  if (store) {
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k && k.startsWith(STORAGE_KEYS.TURNOVER_BY_EMP_PREFIX)) {
        const doc = readJson<InternTurnoverDocument>(k);
        if (doc && typeof doc.internKey === 'string' && Array.isArray(doc.rows)) {
          map[doc.internKey.trim().toUpperCase()] = doc;
          if (doc.employeeNo) {
            map[doc.employeeNo.trim().toUpperCase()] = doc;
          }
        }
      }
    }
  }

  return map;
}

export function saveInternTurnovers(
  turnovers: Record<string, InternTurnoverDocument>
): boolean {
  return writeJson(STORAGE_KEYS.INTERN_TURNOVERS, turnovers);
}

/**
 * Atomically saves a single intern's Turnover Document keyed by `employeeNo`
 * so concurrent saves by other interns never overwrite each other.
 */
export function saveInternTurnoverAtomic(
  doc: InternTurnoverDocument,
  internDirectory: InternProfile[] = DEFAULT_INTERN_DIRECTORY
): boolean {
  const profile = findInternProfile(internDirectory, doc.employeeNo || doc.internKey);
  const cleanEmp = (doc.employeeNo || profile?.employee_no || doc.internKey)
    .trim()
    .toUpperCase();
  const cleanKey = (profile?.display_name || doc.internKey).trim().toUpperCase();
  const normalizedDoc: InternTurnoverDocument = {
    ...doc,
    internKey: cleanKey,
    employeeNo: cleanEmp,
  };

  const perInternOk = writeJson(
    `${STORAGE_KEYS.TURNOVER_BY_EMP_PREFIX}${cleanEmp}`,
    normalizedDoc
  );

  const globalMap = loadInternTurnovers();
  globalMap[cleanKey] = normalizedDoc;
  globalMap[cleanEmp] = normalizedDoc;
  const globalOk = writeJson(STORAGE_KEYS.INTERN_TURNOVERS, globalMap);

  if (activeDatabaseAdapter?.saveInternTurnoverDraft) {
    void activeDatabaseAdapter.saveInternTurnoverDraft(cleanEmp, normalizedDoc);
  }

  return perInternOk || globalOk;
}

// --- Standalone JSON Backup & Restore API ---

export function exportModuleBackup(
  overrides?: Partial<DprModuleBackupData>
): DprModuleBackup {
  flushPendingWrites();
  const dir = overrides?.internDirectory ?? loadInternDirectory();
  return {
    schemaVersion: 1,
    module: 'apg-daily-progress-report',
    exportedAt: new Date().toISOString(),
    data: {
      tasks: overrides?.tasks ?? loadTasks().tasks,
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
  flushPendingWrites();
  taskRepository.clear();
  const store = getSafeStorage();
  if (!store) return;
  const keysToRemove: string[] = [];
  for (let i = 0; i < store.length; i++) {
    const k = store.key(i);
    if (k && k.startsWith('apg_dpr_')) {
      keysToRemove.push(k);
    }
  }
  keysToRemove.forEach((key) => {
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
  registerDatabaseAdapter,
  scheduleDebouncedWrite,
  flushPendingWrites,
  hasMigrationFlag,
  markMigrationFlag,
  loadTasks,
  saveTasks,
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
  loadInternRoster,
  saveInternRoster,
  loadArchivedInterns,
  saveArchivedInterns,
  loadEmployeeNumbers,
  saveEmployeeNumbers,
  getNextEmployeeNumber,
  loadSchoolReportEdits,
  saveSchoolReportEdits,
  loadInternSchoolReportEdits,
  saveInternSchoolReportEditAtomic,
  loadInternTurnovers,
  saveInternTurnovers,
  saveInternTurnoverAtomic,
  exportModuleBackup,
  serializeModuleBackup,
  downloadModuleBackupJson,
  parseModuleBackupJson,
  restoreModuleBackup,
  clearModuleStorage,
};
