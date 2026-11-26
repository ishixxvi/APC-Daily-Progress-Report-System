/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  ClipboardCheck,
  Plus,
  Download,
  FileText,
  GraduationCap,
  RotateCw,
  Search,
  X,
  Users,
  UserPlus,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable, { RowInput } from 'jspdf-autotable';
import { InternProfile, InternStatus, TaskRecord, TaskStatus } from './types';
import { INITIAL_TASKS, MONTH_NAMES } from './data/defaultTasks';
import {
  APBACKUP_ACTIVE_INTERNS,
  DEFAULT_INTERN_DIRECTORY,
  findInternProfile,
  formatInternApgId,
  formatTitleCaseName,
  getFirstName,
  getNextLegacyPlaceholderId,
  getNextNumericEmployeeNo,
  parseInternApgId,
} from './data/internDirectory';
import { TaskTable, PersonTaskGroup } from './components/TaskTable';
import { WeeklySchoolReportModal } from './components/WeeklySchoolReport';
import { InternTurnoverView } from './components/InternTurnoverView';
import dailyLogo from '../daily.png';
import {
  hasMigrationFlag,
  loadInternDirectory,
  loadTasks,
  markMigrationFlag,
  saveInternDirectory,
  saveTasks,
} from './services/storage';

export interface DailyProgressAppProps {
  /** Optional wrapper class name when embedded inside a centralized company portal shell */
  className?: string;
}

export const DEFAULT_INTERNS = APBACKUP_ACTIVE_INTERNS.map((p) => p.display_name).sort((a, b) =>
  a.localeCompare(b)
);

const checkAllDetails = (details?: string[]): string[] | undefined => {
  if (!details || details.length === 0) return details;
  return details.map((d) =>
    d.startsWith('[x] ') || d.startsWith('[X] ') ? d : `[x] ${d}`
  );
};

const uncheckAllDetails = (details?: string[]): string[] | undefined => {
  if (!details || details.length === 0) return details;
  return details.map((d) => d.replace(/^\[[xX]\]\s*/, ''));
};

export function DailyProgressApp({ className = '' }: DailyProgressAppProps = {}) {
  // Tasks state with namespaced `apg_dpr_*` storage service persistence
  const [tasks, setTasks] = useState<TaskRecord[]>(() => {
    const { tasks: storedTasks, wasLoadedFromStorage } = loadTasks(INITIAL_TASKS);
    let loaded: TaskRecord[] = storedTasks;

    // One-time sync: ensure already-Completed tasks with completely unchecked checklists are checked
    if (!hasMigrationFlag('completedChecklistsSynced')) {
      markMigrationFlag('completedChecklistsSynced');
      loaded = loaded.map((t) => {
        if (t.status === 'Completed' && t.details && t.details.length > 0) {
          const anyChecked = t.details.some(
            (d) => d.startsWith('[x] ') || d.startsWith('[X] ')
          );
          if (!anyChecked) {
            return { ...t, details: checkAllDetails(t.details) };
          }
        }
        return t;
      });
    }

    // One-time cleanup: clear old auto-filled '9:00 AM - 5:00 PM' on default Look for listing and inquiries rows
    if (!hasMigrationFlag('clearedPrefilledListingTime')) {
      markMigrationFlag('clearedPrefilledListingTime');
      loaded = loaded.map((t) => {
        const lower = t.task.toLowerCase();
        const isDefaultListing =
          /\blook(?:ing)?\s+for\b/.test(lower) &&
          (lower.includes('listing') || lower.includes('inquir'));
        if (isDefaultListing && (t.time || '').trim() === '9:00 AM - 5:00 PM') {
          return { ...t, time: '' };
        }
        return t;
      });
    }

    // One-time merge: import newly added March-August 2026 historical records into existing saved sessions
    if (!hasMigrationFlag('mergedMarAug2026') && wasLoadedFromStorage) {
      markMigrationFlag('mergedMarAug2026');
      const existingIds = new Set(loaded.map((t) => t.id));
      const historicalToAdd = INITIAL_TASKS.filter(
        (t) => t.date < '2026-09-01' && !existingIds.has(t.id)
      );
      if (historicalToAdd.length > 0) {
        loaded = [...historicalToAdd, ...loaded];
      }
    }

    // One-time cleanup: remove MA'AM JEAN and CRIS records from existing saved sessions
    if (!hasMigrationFlag('removedMaamJeanCris')) {
      markMigrationFlag('removedMaamJeanCris');
      loaded = loaded.filter((t) => {
        const person = t.assignedPerson.trim().toUpperCase();
        return person !== "MA'AM JEAN" && person !== 'MAAM JEAN' && person !== 'CRIS';
      });
    }

    return loaded;
  });

  // Weekly School Report pop-up modal state
  const [isSchoolReportOpen, setIsSchoolReportOpen] = useState<boolean>(false);

  // Inline Intern Turnover main-page view toggle
  const [isTurnoverViewOpen, setIsTurnoverViewOpen] = useState<boolean>(false);

  // Date navigation: Year, Month, Day (organized by month, with Date selector directly following Month)
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedMonth, setSelectedMonth] = useState<number>(11); // 1-12 (November 2026)
  const [selectedDay, setSelectedDay] = useState<number | 'all'>(4);

  // Search & Status filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Add person present in office state (supports multi-select batch add from active roster)
  const [newPersonName, setNewPersonName] = useState<string>('');
  const [entryDay, setEntryDay] = useState<number>(4);
  const [selectedInternsToAdd, setSelectedInternsToAdd] = useState<string[]>([]);
  const [isInternPickerOpen, setIsInternPickerOpen] = useState<boolean>(false);
  const [confirmRemovePickerName, setConfirmRemovePickerName] = useState<string | null>(null);
  const internPickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isInternPickerOpen) {
      setConfirmRemovePickerName(null);
      return;
    }
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        internPickerRef.current &&
        !internPickerRef.current.contains(event.target as Node)
      ) {
        setIsInternPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isInternPickerOpen]);

  // Unified Intern Directory state (seeded from `attendance-backup-20261125-064032.apbackup` + Legacy DPR logs)
  const [internDirectory, setInternDirectory] = useState<InternProfile[]>(() => {
    const historicalNames = Array.from(
      new Set(INITIAL_TASKS.map((t) => t.assignedPerson.trim().toUpperCase()))
    );
    return loadInternDirectory(historicalNames).filter((p) => {
      const up = p.display_name.trim().toUpperCase();
      return up !== "MA'AM JEAN" && up !== 'MAAM JEAN' && up !== 'CRIS' && up !== 'GROUP TASK';
    });
  });

  useEffect(() => {
    saveInternDirectory(internDirectory);
  }, [internDirectory]);

  // Ensure any person appearing in `tasks` who is missing from `internDirectory` gets an available ID from 89 downwards,
  // and restore original display_name if any task had an employeeNo linked
  useEffect(() => {
    const profileByEmpNo = new Map<string, InternProfile>();
    internDirectory.forEach((p) => {
      const empKey = p.employee_no.trim().toUpperCase();
      if (empKey) profileByEmpNo.set(empKey, p);
    });

    const needsTaskRevert = tasks.some((t) => {
      if (!t.employeeNo) return false;
      const empUpper = t.employeeNo.trim().toUpperCase();
      if (empUpper.startsWith('LEGACY-')) return true;
      const matched = profileByEmpNo.get(empUpper);
      return Boolean(
        matched && t.assignedPerson.trim().toUpperCase() !== matched.display_name.trim().toUpperCase()
      );
    });

    if (needsTaskRevert) {
      setTasks((prev) =>
        prev.map((t) => {
          if (!t.employeeNo) return t;
          const empUpper = t.employeeNo.trim().toUpperCase();
          if (empUpper.startsWith('LEGACY-')) {
            const matched = findInternProfile(internDirectory, t.assignedPerson);
            return { ...t, employeeNo: matched?.employee_no };
          }
          const matched = profileByEmpNo.get(empUpper);
          if (
            matched &&
            t.assignedPerson.trim().toUpperCase() !== matched.display_name.trim().toUpperCase()
          ) {
            return { ...t, assignedPerson: matched.display_name.trim().toUpperCase() };
          }
          return t;
        })
      );
    }

    const knownDisplay = new Set(internDirectory.map((p) => p.display_name.trim().toUpperCase()));
    const knownEmpNo = new Set(internDirectory.map((p) => p.employee_no.trim().toUpperCase()));
    const missingNames: string[] = [];

    tasks.forEach((t) => {
      const clean = t.assignedPerson.trim().toUpperCase();
      if (
        !clean ||
        clean === 'GROUP TASK' ||
        clean === "MA'AM JEAN" ||
        clean === 'MAAM JEAN' ||
        clean === 'CRIS'
      ) {
        return;
      }
      if (t.employeeNo && knownEmpNo.has(t.employeeNo.trim().toUpperCase())) {
        return;
      }
      if (!knownDisplay.has(clean) && !missingNames.includes(clean)) {
        missingNames.push(clean);
      }
    });

    if (missingNames.length === 0) return;

    setInternDirectory((prev) => {
      const next = [...prev];
      const existingDisplay = new Set(next.map((p) => p.display_name.trim().toUpperCase()));
      for (const rawName of missingNames.sort((a, b) => a.localeCompare(b))) {
        if (!existingDisplay.has(rawName)) {
          const nextId = getNextLegacyPlaceholderId(next);
          next.push({
            employee_no: nextId,
            user_id: formatInternApgId('2026', nextId),
            full_name: formatTitleCaseName(rawName),
            display_name: rawName,
            role: 'Intern',
            status: 'Completed',
            source: 'legacy',
          });
          existingDisplay.add(rawName);
        }
      }
      return next;
    });
  }, [tasks, internDirectory]);

  // Derived Active Intern Roster (display_name list for daily "Add Intern (Present in Office)" picker)
  const internRoster = useMemo(
    () =>
      internDirectory
        .filter((p) => p.status === 'Active')
        .map((p) => p.display_name.trim().toUpperCase())
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [internDirectory]
  );

  // Derived Completed / Archived Interns (hidden from daily office picker; 100% of past records preserved)
  const pastInactiveInterns = useMemo(() => {
    const activeSet = new Set(internRoster);
    const pastSet = new Set<string>();
    internDirectory
      .filter((p) => p.status === 'Completed')
      .forEach((p) => {
        const clean = p.display_name.trim().toUpperCase();
        if (clean && !activeSet.has(clean)) pastSet.add(clean);
      });
    tasks.forEach((t) => {
      const clean = t.assignedPerson.trim().toUpperCase();
      if (clean && clean !== 'GROUP TASK' && !activeSet.has(clean)) pastSet.add(clean);
    });
    return Array.from(pastSet).sort((a, b) => a.localeCompare(b));
  }, [internDirectory, internRoster, tasks]);

  // Derived Employee No. lookup map (`display_name` -> `employee_no`)
  const employeeNumbers = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    internDirectory.forEach((p) => {
      map[p.display_name.trim().toUpperCase()] = p.employee_no.trim();
    });
    return map;
  }, [internDirectory]);

  const [isManageRosterOpen, setIsManageRosterOpen] = useState<boolean>(false);
  const [newRosterInput, setNewRosterInput] = useState<string>('');
  const [newRosterFullName, setNewRosterFullName] = useState<string>('');
  const [newRosterRole, setNewRosterRole] = useState<string>('');
  const [newRosterYear, setNewRosterYear] = useState<string>('2026');
  const [newRosterEmpNo, setNewRosterEmpNo] = useState<string>('');
  const [manageSearchQuery, setManageSearchQuery] = useState<string>('');
  const [manageStatusTab, setManageStatusTab] = useState<'Active' | 'Completed' | 'All'>('Active');
  const [rosterFeedback, setRosterFeedback] = useState<string | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>('');

  // Quick add task inputs per person group
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({});

  // Download report modal (Daily / Weekly / Monthly PDF with independent Year & Month selection)
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [downloadScope, setDownloadScope] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [downloadYear, setDownloadYear] = useState<number>(2026);
  const [downloadMonth, setDownloadMonth] = useState<number>(11);
  const [downloadDay, setDownloadDay] = useState<number>(4);
  const [downloadWeekIdx, setDownloadWeekIdx] = useState<number>(0);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  // Sync to namespaced module storage
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // Active days computation (1 to 30 or 1 to 31 based on year and month)
  const WEEKDAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WEEKDAY_NAMES_FULL = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  // Total days in the selected month (e.g. 30 for Nov, 31 for Oct, 28/29 for Feb)
  const totalDaysInSelectedMonth = useMemo(() => {
    return new Date(selectedYear, selectedMonth, 0).getDate();
  }, [selectedYear, selectedMonth]);

  // Calendar days 1 to 30/31 with weekend detection for the exact year and month
  const calendarDays = useMemo(() => {
    const list = [];
    for (let d = 1; d <= totalDaysInSelectedMonth; d++) {
      const dateObj = new Date(selectedYear, selectedMonth - 1, d);
      const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 6 = Saturday
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const count = tasks.filter(
        (t) => t.year === selectedYear && t.month === selectedMonth && t.day === d
      ).length;

      list.push({
        day: d,
        dayOfWeek,
        dayName: WEEKDAY_NAMES_SHORT[dayOfWeek],
        dayFullName: WEEKDAY_NAMES_FULL[dayOfWeek],
        isWeekend,
        taskCount: count,
      });
    }
    return list;
  }, [selectedYear, selectedMonth, totalDaysInSelectedMonth, tasks]);

  // Active target day for adding people (uses selectedDay if numeric, otherwise entryDay)
  const activeTargetDay = useMemo(() => {
    if (selectedDay !== 'all') return selectedDay;
    return entryDay;
  }, [selectedDay, entryDay]);

  // Available years sorted ascending; new years automatically unlock on January 1 of that year
  const currentCalendarYear = new Date().getFullYear();
  const availableYears = useMemo(() => {
    const yearSet = new Set<number>();
    for (let y = 2025; y <= currentCalendarYear; y++) {
      yearSet.add(y);
    }
    tasks.forEach((t) => {
      if (t.year <= currentCalendarYear) {
        yearSet.add(t.year);
      }
    });
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [tasks, currentCalendarYear]);

  // Filtered tasks in view
  const visibleTasks = useMemo(() => {
    return tasks
      .filter((t) => t.year === selectedYear && t.month === selectedMonth)
      .filter((t) => (selectedDay === 'all' ? true : t.day === selectedDay))
      .filter((t) => (statusFilter === 'all' ? true : t.status === statusFilter))
      .filter((t) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          t.assignedPerson.toLowerCase().includes(q) ||
          t.task.toLowerCase().includes(q) ||
          t.time.toLowerCase().includes(q) ||
          t.details?.some((d) => d.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.day !== b.day) return a.day - b.day;
        return a.assignedPerson.localeCompare(b.assignedPerson);
      });
  }, [tasks, selectedYear, selectedMonth, selectedDay, statusFilter, searchQuery]);

  // Monthly statistics (Listings & Inquiries for the month)
  const monthStats = useMemo(() => {
    const monthTasks = tasks.filter((t) => t.year === selectedYear && t.month === selectedMonth);
    const inProgress = monthTasks.filter((t) => t.status === 'In progress').length;
    const blocked = monthTasks.filter((t) => t.status === 'Blocked').length;
    const completed = monthTasks.filter((t) => t.status === 'Completed').length;
    const listings = monthTasks.reduce((acc, t) => acc + (t.listingsCount || 0), 0);
    const inquiries = monthTasks.reduce((acc, t) => acc + (t.inquiriesCount || 0), 0);

    return {
      total: monthTasks.length,
      inProgress,
      blocked,
      completed,
      listings,
      inquiries,
    };
  }, [tasks, selectedYear, selectedMonth]);

  // Group visible tasks by assigned person per day
  interface PersonTaskGroup {
    groupKey: string;
    year: number;
    month: number;
    day: number;
    person: string;
    tasks: TaskRecord[];
  }

  const groupedTasks = useMemo<PersonTaskGroup[]>(() => {
    const groupsMap = new Map<string, PersonTaskGroup>();

    visibleTasks.forEach((task) => {
      const normalizedName = task.assignedPerson.trim().toUpperCase();
      const key = `${task.year}-${task.month}-${task.day}-${normalizedName}`;
      if (!groupsMap.has(key)) {
        groupsMap.set(key, {
          groupKey: key,
          year: task.year,
          month: task.month,
          day: task.day,
          person: normalizedName,
          tasks: [],
        });
      }
      groupsMap.get(key)!.tasks.push(task);
    });

    const groups = Array.from(groupsMap.values());
    groups.forEach((g) => {
      // Keep the primary "Look for listing and inquiries" task at the very top
      const score = (task: TaskRecord) => {
        const lower = task.task.toLowerCase();
        if (lower.includes('look for') && (lower.includes('listing') || lower.includes('inquir'))) return 3;
        if ((task.listingsCount || 0) > 0 || (task.inquiriesCount || 0) > 0) return 2;
        if (lower.includes('listing') || lower.includes('inquir')) return 1;
        return 0;
      };
      g.tasks.sort((a, b) => score(b) - score(a));
    });

    return groups;
  }, [visibleTasks]);

  // Designated listing/inquiries row is strictly the primary top row per person so all rows below merge cleanly
  const isListingRow = (t: TaskRecord, group: PersonTaskGroup) => {
    return group.tasks[0]?.id === t.id;
  };

  // Interns already logged on the target day (prevents duplicates & marks them as Added in picker)
  const presentOnTargetDaySet = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => {
      if (
        t.year === selectedYear &&
        t.month === selectedMonth &&
        t.day === activeTargetDay
      ) {
        set.add(t.assignedPerson.trim().toUpperCase());
      }
    });
    return set;
  }, [tasks, selectedYear, selectedMonth, activeTargetDay]);

  // Reset queued selections when switching target day/month/year or switching to All Days
  useEffect(() => {
    setSelectedInternsToAdd([]);
    setConfirmRemovePickerName(null);
    if (selectedDay === 'all') {
      setIsInternPickerOpen(false);
    }
  }, [selectedYear, selectedMonth, selectedDay, activeTargetDay]);

  // Active roster interns not yet added for the target day
  const selectableRosterInterns = useMemo(() => {
    return internRoster.filter(
      (name) => !presentOnTargetDaySet.has(name.trim().toUpperCase())
    );
  }, [internRoster, presentOnTargetDaySet]);

  // Filtered roster list inside the multi-select picker
  const filteredRosterForPicker = useMemo(() => {
    const q = newPersonName.trim().toUpperCase();
    if (!q) return internRoster;
    return internRoster.filter((name) => name.toUpperCase().includes(q));
  }, [internRoster, newPersonName]);

  const toggleInternSelection = (name: string) => {
    const clean = name.trim().toUpperCase();
    if (!clean || presentOnTargetDaySet.has(clean)) return;
    setSelectedInternsToAdd((prev) =>
      prev.includes(clean) ? prev.filter((item) => item !== clean) : [...prev, clean]
    );
  };

  // Add one or multiple people present in office today (each gets default listing/inquiries row)
  const handleAddPersons = (personNames: string[]) => {
    const formattedM = String(selectedMonth).padStart(2, '0');
    const formattedD = String(activeTargetDay).padStart(2, '0');
    const existingSet = new Set(presentOnTargetDaySet);
    const seenInBatch = new Set<string>();
    const newRecords: TaskRecord[] = [];
    const now = Date.now();

    personNames.forEach((rawName, idx) => {
      const cleanName = rawName.trim().toUpperCase();
      if (!cleanName || existingSet.has(cleanName) || seenInBatch.has(cleanName)) {
        return;
      }
      seenInBatch.add(cleanName);
      const profile = findInternProfile(internDirectory, cleanName);
      newRecords.push({
        id: `task-${now}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        year: selectedYear,
        month: selectedMonth,
        day: activeTargetDay,
        date: `${selectedYear}-${formattedM}-${formattedD}`,
        assignedPerson: cleanName,
        employeeNo: profile?.employee_no,
        task: 'Look for listing and inquiries',
        time: '',
        listingsCount: 0,
        inquiriesCount: 0,
        status: 'In progress',
        details: [],
      });
    });

    if (newRecords.length > 0) {
      setTasks((prev) => [...newRecords, ...prev]);
    }
    setSelectedInternsToAdd([]);
    setNewPersonName('');
    setIsInternPickerOpen(false);
  };

  // Add another task specifically under a person (supports multi-line: line 1 = task title, lines 2+ = checklist items)
  const handleAddTaskForPerson = (personName: string, day: number, rawText: string = '') => {
    const cleanName = personName.trim().toUpperCase();
    if (!cleanName) return;

    const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
    const taskTitle = lines.length > 0 ? lines[0].replace(/^[•\-*]\s*/, '') : (rawText.trim() || 'New task');
    const initialDetails =
      lines.length > 1
        ? lines
            .slice(1)
            .map((l) => l.replace(/^(?:☐|☑|\[\s?\]|[-*•])\s*/, '').trim())
            .filter(Boolean)
        : [];

    const formattedM = String(selectedMonth).padStart(2, '0');
    const formattedD = String(day).padStart(2, '0');
    const newId = `task-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

    const newTaskRecord: TaskRecord = {
      id: newId,
      year: selectedYear,
      month: selectedMonth,
      day: day,
      date: `${selectedYear}-${formattedM}-${formattedD}`,
      assignedPerson: cleanName,
      task: taskTitle,
      time: '',
      listingsCount: 0,
      inquiriesCount: 0,
      status: 'In progress',
      details: initialDetails,
    };

    setTasks((prev) => [...prev, newTaskRecord]);
    if (!rawText.trim()) {
      setEditingId(newId);
      setEditingText('');
    }
  };

  // Update person's name across all their tasks on that day
  const handleUpdatePersonName = (oldName: string, newName: string, day: number) => {
    const cleanNew = newName.toUpperCase();
    setTasks((prev) =>
      prev.map((t) =>
        t.year === selectedYear &&
        t.month === selectedMonth &&
        t.day === day &&
        t.assignedPerson.trim().toUpperCase() === oldName.trim().toUpperCase()
          ? { ...t, assignedPerson: cleanNew }
          : t
      )
    );
  };

  const handleAddPersonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDay === 'all') return;
    if (selectedInternsToAdd.length > 0) {
      handleAddPersons(selectedInternsToAdd);
    } else if (newPersonName.trim()) {
      handleAddPersons([newPersonName]);
    }
  };

  // Add new intern to active directory (auto-extracts First Name from Full Name for newly added interns; preserves existing nicknames)
  const handleAddInternToRoster = (
    fullNameInput: string,
    empNoInput?: string,
    roleInput?: string,
    yearInput?: string
  ) => {
    const trimmedFullName = (fullNameInput || '').trim();
    const cleanDisplay = getFirstName(trimmedFullName);
    if (!cleanDisplay) return;

    const cleanYear = (yearInput || '2026').replace(/\D/g, '').slice(0, 4) || '2026';
    const cleanEmpNo = (empNoInput || '')
      .trim()
      .replace(/^APG-\d{1,4}-/i, '')
      .replace(/[^a-zA-Z0-9_-]/g, '');

    const existing = internDirectory.find(
      (p) =>
        (cleanEmpNo && p.employee_no.trim().toUpperCase() === cleanEmpNo.toUpperCase()) ||
        p.full_name.trim().toUpperCase() === trimmedFullName.toUpperCase() ||
        p.display_name.trim().toUpperCase() === trimmedFullName.toUpperCase()
    );
    if (existing && existing.status === 'Active') {
      setRosterFeedback(`${existing.full_name} (${existing.display_name}) is already in the active intern directory.`);
      setTimeout(() => setRosterFeedback(null), 3000);
      return;
    }

    if (existing && existing.status === 'Completed') {
      const resolvedEmpNo = cleanEmpNo || existing.employee_no;
      const existingYear = parseInternApgId(existing).year;
      const resolvedYear = yearInput?.trim() ? cleanYear : existingYear;
      const formattedUserId = formatInternApgId(resolvedYear, resolvedEmpNo);
      const resolvedFullName = trimmedFullName || existing.full_name;
      setInternDirectory((prev) =>
        prev.map((p) =>
          p === existing
            ? {
                ...p,
                status: 'Active',
                employee_no: resolvedEmpNo,
                user_id: formattedUserId,
                full_name: resolvedFullName,
                role: (roleInput || '').trim() || p.role,
              }
            : p
        )
      );
      setRosterFeedback(`Restored ${resolvedFullName} (${formattedUserId}) to the active intern directory.`);
    } else {
      const assignedEmpNo = cleanEmpNo || getNextNumericEmployeeNo(internDirectory);
      const formattedUserId = formatInternApgId(cleanYear, assignedEmpNo);
      const newProfile: InternProfile = {
        employee_no: assignedEmpNo,
        user_id: formattedUserId,
        display_name: cleanDisplay,
        full_name: trimmedFullName || formatTitleCaseName(cleanDisplay),
        role: (roleInput || '').trim() || 'Intern Associate',
        status: 'Active',
        source: 'custom',
      };
      setInternDirectory((prev) => [...prev, newProfile]);
      setRosterFeedback(
        `Added ${newProfile.full_name} (${formattedUserId} · Display Name: ${cleanDisplay}) to the active intern directory.`
      );
    }

    setNewRosterInput('');
    setNewRosterFullName('');
    setNewRosterRole('');
    setNewRosterYear('2026');
    setNewRosterEmpNo('');
    setTimeout(() => setRosterFeedback(null), 3500);
  };

  // Inline update the 4-digit year segment in `APG-<YEAR>-<EMP_NO>`
  const handleUpdateInternApgYear = (targetIndex: number, rawYear: string) => {
    const current = internDirectory[targetIndex];
    if (!current) return;
    const cleanYear = rawYear.replace(/\D/g, '').slice(0, 4);
    setInternDirectory((prev) =>
      prev.map((p, idx) =>
        idx === targetIndex
          ? {
              ...p,
              user_id: `APG-${cleanYear}-${p.employee_no}`,
            }
          : p
      )
    );
  };

  // Inline update any field on an InternProfile (preserves existing nicknames for the 55 existing interns; auto-updates display_name for custom newly-added interns)
  const handleUpdateInternProfileField = (
    targetIndex: number,
    field: keyof InternProfile,
    rawValue: string
  ) => {
    const current = internDirectory[targetIndex];
    if (!current) return;

    if (field === 'full_name') {
      if (current.source === 'custom') {
        const oldDisplay = current.display_name.trim().toUpperCase();
        const derivedFirst = getFirstName(rawValue) || oldDisplay;
        const empNoUpper = current.employee_no.trim().toUpperCase();

        setInternDirectory((prev) =>
          prev.map((p, idx) =>
            idx === targetIndex
              ? {
                  ...p,
                  full_name: rawValue,
                  display_name: derivedFirst,
                }
              : p
          )
        );

        if (derivedFirst && oldDisplay && derivedFirst !== oldDisplay) {
          setTasks((prevTasks) =>
            prevTasks.map((t) => {
              const matchByEmp =
                Boolean(empNoUpper) &&
                Boolean(t.employeeNo) &&
                t.employeeNo!.trim().toUpperCase() === empNoUpper;
              const matchByName = t.assignedPerson.trim().toUpperCase() === oldDisplay;
              if (matchByEmp || matchByName) {
                return {
                  ...t,
                  assignedPerson: derivedFirst,
                  employeeNo: current.employee_no,
                };
              }
              return t;
            })
          );
        }
      } else {
        setInternDirectory((prev) =>
          prev.map((p, idx) => (idx === targetIndex ? { ...p, full_name: rawValue } : p))
        );
      }
      return;
    }

    if (field === 'employee_no') {
      const cleanVal = rawValue
        .replace(/^APG-\d{1,4}-/i, '')
        .replace(/[^a-zA-Z0-9_-]/g, '');
      const oldEmpNo = current.employee_no.trim().toUpperCase();
      const dispUpper = current.display_name.trim().toUpperCase();
      const { year } = parseInternApgId(current);
      setInternDirectory((prev) =>
        prev.map((p, idx) =>
          idx === targetIndex
            ? {
                ...p,
                employee_no: cleanVal,
                user_id: `APG-${year}-${cleanVal}`,
              }
            : p
        )
      );
      if (cleanVal) {
        setTasks((prevTasks) =>
          prevTasks.map((t) => {
            const matchByEmp =
              Boolean(oldEmpNo) &&
              Boolean(t.employeeNo) &&
              t.employeeNo!.trim().toUpperCase() === oldEmpNo;
            const matchByName = t.assignedPerson.trim().toUpperCase() === dispUpper;
            if (matchByEmp || matchByName) {
              return { ...t, employeeNo: cleanVal };
            }
            return t;
          })
        );
      }
      return;
    }

    if (field === 'status') {
      const nextStatus: InternStatus = rawValue === 'Active' ? 'Active' : 'Completed';
      setInternDirectory((prev) =>
        prev.map((p, idx) => (idx === targetIndex ? { ...p, status: nextStatus } : p))
      );
      setRosterFeedback(
        nextStatus === 'Active'
          ? `Restored ${current.display_name} to Active Interns.`
          : `Moved ${current.display_name} to Completed Interns. All previous records remain saved.`
      );
      setTimeout(() => setRosterFeedback(null), 3500);
      return;
    }

    setInternDirectory((prev) =>
      prev.map((p, idx) => (idx === targetIndex ? { ...p, [field]: rawValue } : p))
    );
  };

  // Soft-delete / archive intern (sets status to Completed; keeps 100% of past tasks, listings, inquiries & school reports intact)
  const handleArchiveIntern = (nameOrEmpNo: string) => {
    const clean = nameOrEmpNo.trim().toUpperCase();
    setInternDirectory((prev) =>
      prev.map((p) =>
        p.display_name.trim().toUpperCase() === clean ||
        p.employee_no.trim().toUpperCase() === clean
          ? { ...p, status: 'Completed' }
          : p
      )
    );
    setRosterFeedback(
      `Moved ${clean} to Completed Interns. All previous records remain saved.`
    );
    setTimeout(() => setRosterFeedback(null), 4000);
  };

  // Restore a Completed / archived intern back to Active status
  const handleRestoreIntern = (nameOrEmpNo: string) => {
    const clean = nameOrEmpNo.trim().toUpperCase();
    setInternDirectory((prev) =>
      prev.map((p) =>
        p.display_name.trim().toUpperCase() === clean ||
        p.employee_no.trim().toUpperCase() === clean
          ? { ...p, status: 'Active' }
          : p
      )
    );
    setRosterFeedback(`Restored ${clean} to Active Interns.`);
    setTimeout(() => setRosterFeedback(null), 3000);
  };

  // Reset intern directory to defaults (never deletes or modifies past task data)
  const handleResetRoster = () => {
    setInternDirectory(DEFAULT_INTERN_DIRECTORY.map((p) => ({ ...p })));
    setRosterFeedback('Restored the default intern list.');
    setTimeout(() => setRosterFeedback(null), 3500);
  };


  // Update assigned person name directly
  const handleUpdatePerson = (taskId: string, newName: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, assignedPerson: newName.toUpperCase() } : t))
    );
  };

  // Update time directly
  const handleUpdateTime = (taskId: string, newTime: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, time: newTime } : t))
    );
  };

  // Direct set count (from typing number directly)
  const handleSetCount = (taskId: string, field: 'listingsCount' | 'inquiriesCount', val: number) => {
    const safeVal = isNaN(val) ? 0 : Math.max(0, val);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, [field]: safeVal } : t))
    );
  };

  // Steppers (+ / -)
  const handleAdjustCount = (taskId: string, field: 'listingsCount' | 'inquiriesCount', delta: number) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const current = t[field] || 0;
        return { ...t, [field]: Math.max(0, current + delta) };
      })
    );
  };

  // Status Switcher (auto-checks all checklist items on Completed, unchecks on In progress / Blocked)
  const handleUpdateStatus = (taskId: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (t.details && t.details.length > 0) {
          return {
            ...t,
            status,
            details:
              status === 'Completed'
                ? checkAllDetails(t.details)
                : uncheckAllDetails(t.details),
          };
        }
        return { ...t, status };
      })
    );
  };

  // Delete Task
  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  // Check if an intern already has logged tasks, counts, checklist items, or completed work on a given day
  const hasPersonLoggedWork = (personName: string, year: number, month: number, day: number) => {
    const clean = personName.trim().toUpperCase();
    const personDayTasks = tasks.filter(
      (t) =>
        t.year === year &&
        t.month === month &&
        t.day === day &&
        t.assignedPerson.trim().toUpperCase() === clean
    );
    if (personDayTasks.length === 0) return false;
    if (personDayTasks.length > 1) return true;
    const only = personDayTasks[0];
    const lower = only.task.toLowerCase();
    const isDefaultListing =
      /\blook(?:ing)?\s+for\b/.test(lower) &&
      (lower.includes('listing') || lower.includes('inquir'));
    if (!isDefaultListing) return true;
    if ((only.listingsCount || 0) > 0 || (only.inquiriesCount || 0) > 0) return true;
    if (only.details && only.details.length > 0) return true;
    if (only.status === 'Completed') return true;
    return false;
  };

  // Remove an intern (and all their rows for that specific date only — never affects other dates or roster)
  const handleRemovePersonFromDay = (personName: string, year: number, month: number, day: number) => {
    const clean = personName.trim().toUpperCase();
    setTasks((prev) =>
      prev.filter(
        (t) =>
          !(
            t.year === year &&
            t.month === month &&
            t.day === day &&
            t.assignedPerson.trim().toUpperCase() === clean
          )
      )
    );
    setConfirmRemovePickerName((prev) => (prev === clean ? null : prev));
  };

  // Inline edit save
  const handleSaveInlineEdit = (taskId: string) => {
    if (!editingText.trim()) {
      setEditingId(null);
      return;
    }
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, task: editingText.trim() } : t))
    );
    setEditingId(null);
  };

  // Add detail bullet / checklist item (supports single line or multiline split)
  const handleAddDetailBullet = (taskId: string, text: string) => {
    if (!text.trim()) return;
    const lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const details = t.details || [];
        return { ...t, details: [...details, ...lines] };
      })
    );
  };

  // Toggle checklist item status between [x] and normal
  const handleToggleDetailItem = (taskId: string, index: number) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const details = t.details || [];
        const updated = details.map((d, i) => {
          if (i !== index) return d;
          if (d.startsWith('[x] ') || d.startsWith('[X] ')) {
            return d.replace(/^\[[xX]\]\s*/, '');
          } else {
            return `[x] ${d}`;
          }
        });
        return { ...t, details: updated };
      })
    );
  };

  // Edit checklist item text
  const handleEditDetailItem = (taskId: string, index: number, newText: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const details = t.details || [];
        const updated = details.map((d, i) => {
          if (i !== index) return d;
          const isDone = d.startsWith('[x] ') || d.startsWith('[X] ');
          const trimmed = newText.trim();
          return isDone ? `[x] ${trimmed}` : trimmed;
        });
        return { ...t, details: updated };
      })
    );
  };

  // Replace checklist details array directly (used for inline Enter new line, Backspace delete, paste split)
  const handleUpdateDetails = (taskId: string, newDetails: string[]) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, details: newDetails } : t))
    );
  };

  // Remove detail bullet
  const handleRemoveDetailBullet = (taskId: string, index: number) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const details = t.details || [];
        return { ...t, details: details.filter((_, i) => i !== index) };
      })
    );
  };

  // Helper: build Mon-Fri weekdays for any year/month
  const buildWeekdaysForMonth = (year: number, month: number) => {
    const totalDays = new Date(year, month, 0).getDate();
    const list: { day: number; dayName: string; taskCount: number }[] = [];
    for (let d = 1; d <= totalDays; d++) {
      const dow = new Date(year, month - 1, d).getDay();
      if (dow === 0 || dow === 6) continue;
      const taskCount = tasks.filter(
        (t) => t.year === year && t.month === month && t.day === d
      ).length;
      list.push({
        day: d,
        dayName: WEEKDAY_NAMES_SHORT[dow],
        taskCount,
      });
    }
    return list;
  };

  // Helper: build Mon-Fri workweeks starting in any year/month (crossing month-end into next month's weekdays)
  const buildWorkweeksForMonth = (year: number, month: number) => {
    const weeks: {
      label: string;
      periodLabel: string;
      startTs: number;
      endTs: number;
    }[] = [];

    let currentStart = new Date(year, month - 1, 1);
    while (currentStart.getDay() === 0 || currentStart.getDay() === 6) {
      currentStart = new Date(
        currentStart.getFullYear(),
        currentStart.getMonth(),
        currentStart.getDate() + 1
      );
    }

    while (currentStart.getMonth() === month - 1) {
      const daysUntilFri = 5 - currentStart.getDay();
      const weekEnd = new Date(
        currentStart.getFullYear(),
        currentStart.getMonth(),
        currentStart.getDate() + daysUntilFri
      );

      const sm = MONTH_NAMES[currentStart.getMonth()];
      const sd = currentStart.getDate();
      const sy = currentStart.getFullYear();

      const em = MONTH_NAMES[weekEnd.getMonth()];
      const ed = weekEnd.getDate();
      const ey = weekEnd.getFullYear();

      let rangeShort = '';
      let periodLabel = '';
      if (sy !== ey) {
        rangeShort = `${sm} ${sd}, ${sy} – ${em} ${ed}, ${ey}`;
        periodLabel = rangeShort;
      } else if (sm !== em) {
        rangeShort = `${sm} ${sd} – ${em} ${ed}`;
        periodLabel = `${sm} ${sd} – ${em} ${ed}, ${sy}`;
      } else if (sd === ed) {
        rangeShort = `${sm} ${sd}`;
        periodLabel = `${sm} ${sd}, ${sy}`;
      } else {
        rangeShort = `${sm} ${sd}–${ed}`;
        periodLabel = `${sm} ${sd}–${ed}, ${sy}`;
      }

      weeks.push({
        label: `Week ${weeks.length + 1} (${rangeShort})`,
        periodLabel,
        startTs: new Date(sy, currentStart.getMonth(), sd).getTime(),
        endTs: new Date(ey, weekEnd.getMonth(), ed).getTime(),
      });

      // Jump from Friday to next Monday (+3 days)
      currentStart = new Date(ey, weekEnd.getMonth(), ed + 3);
    }

    return weeks;
  };

  // Mon-Fri weekdays and workweeks for the Download modal's own selected Year & Month
  const downloadWeekdayDays = useMemo(
    () => buildWeekdaysForMonth(downloadYear, downloadMonth),
    [downloadYear, downloadMonth, tasks]
  );

  const downloadCalendarWeeks = useMemo(
    () => buildWorkweeksForMonth(downloadYear, downloadMonth),
    [downloadYear, downloadMonth]
  );

  const handleDownloadPeriodChange = (nextYear: number, nextMonth: number) => {
    setDownloadYear(nextYear);
    setDownloadMonth(nextMonth);
    const nextWeekdays = buildWeekdaysForMonth(nextYear, nextMonth);
    const nextWeeks = buildWorkweeksForMonth(nextYear, nextMonth);
    const preferredDay =
      nextWeekdays.find((d) => d.taskCount > 0)?.day ??
      nextWeekdays[0]?.day ??
      1;
    setDownloadDay(preferredDay);

    const preferredTs = new Date(nextYear, nextMonth - 1, preferredDay).getTime();
    const matchingWeek = nextWeeks.findIndex(
      (w) => preferredTs >= w.startTs && preferredTs <= w.endTs
    );
    setDownloadWeekIdx(matchingWeek >= 0 ? matchingWeek : 0);
    setDownloadFeedback(null);
  };

  const openDownloadModal = () => {
    const weekdays = buildWeekdaysForMonth(selectedYear, selectedMonth);
    const weeks = buildWorkweeksForMonth(selectedYear, selectedMonth);
    const targetD = selectedDay !== 'all' ? selectedDay : entryDay;
    const clampedDay = Math.min(targetD, totalDaysInSelectedMonth);
    const matchingWeekday =
      weekdays.find((d) => d.day === clampedDay)?.day ??
      weekdays.find((d) => d.day > clampedDay)?.day ??
      weekdays[weekdays.length - 1]?.day ??
      1;

    setDownloadYear(selectedYear);
    setDownloadMonth(selectedMonth);
    setDownloadDay(matchingWeekday);
    const targetTs = new Date(selectedYear, selectedMonth - 1, matchingWeekday).getTime();
    const matchingWeek = weeks.findIndex(
      (w) => targetTs >= w.startTs && targetTs <= w.endTs
    );
    setDownloadWeekIdx(matchingWeek >= 0 ? matchingWeek : 0);
    setDownloadScope(selectedDay === 'all' ? 'monthly' : 'daily');
    setDownloadFeedback(null);
    setIsExportOpen(true);
  };

  // Tasks scoped for download (Mon-Fri only: Daily / Weekly across month boundaries / Monthly) sorted chronologically
  const scopedDownloadData = useMemo(() => {
    const monthName = MONTH_NAMES[downloadMonth - 1];
    const totalDaysInDownloadMonth = new Date(downloadYear, downloadMonth, 0).getDate();
    const firstWeekday = downloadWeekdayDays[0]?.day ?? 1;
    const lastWeekday =
      downloadWeekdayDays[downloadWeekdayDays.length - 1]?.day ?? totalDaysInDownloadMonth;

    const safeWeekIdx = Math.min(downloadWeekIdx, Math.max(0, downloadCalendarWeeks.length - 1));
    const safeWeek = downloadCalendarWeeks[safeWeekIdx] || {
      label: 'Week 1',
      periodLabel: `${monthName} ${firstWeekday}–${lastWeekday}, ${downloadYear}`,
      startTs: new Date(downloadYear, downloadMonth - 1, firstWeekday).getTime(),
      endTs: new Date(downloadYear, downloadMonth - 1, lastWeekday).getTime(),
    };

    const filtered = tasks
      .filter((t) => {
        const dObj = new Date(t.year, t.month - 1, t.day);
        const dow = dObj.getDay();
        if (dow === 0 || dow === 6) return false; // Exclude Saturday & Sunday
        if (downloadScope === 'weekly') {
          const taskTs = dObj.getTime();
          return taskTs >= safeWeek.startTs && taskTs <= safeWeek.endTs;
        }
        if (t.year !== downloadYear || t.month !== downloadMonth) return false;
        if (downloadScope === 'daily') return t.day === downloadDay;
        return true;
      })
      .sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        if (a.month !== b.month) return a.month - b.month;
        if (a.day !== b.day) return a.day - b.day;
        return a.assignedPerson.localeCompare(b.assignedPerson);
      });

    const uniqueDays = new Set(filtered.map((t) => `${t.year}-${t.month}-${t.day}`)).size;

    const periodLabel =
      downloadScope === 'daily'
        ? `${monthName} ${downloadDay}, ${downloadYear}`
        : downloadScope === 'weekly'
        ? safeWeek.periodLabel
        : `${monthName} ${firstWeekday}–${lastWeekday}, ${downloadYear}`;

    const monthShort = monthName.slice(0, 3);
    const exportFilename =
      downloadScope === 'daily'
        ? `APG-Daily_Progress_Report-${downloadYear}-${String(downloadMonth).padStart(2, '0')}-${String(downloadDay).padStart(2, '0')}.pdf`
        : downloadScope === 'weekly'
        ? `APG-Weekly_Progress_Report-${monthShort}_${downloadYear}_Week${safeWeekIdx + 1}.pdf`
        : `APG-Monthly_Progress_Report-${monthShort}_${downloadYear}.pdf`;

    return {
      tasks: filtered,
      activeDaysCount: uniqueDays,
      periodLabel,
      exportFilename,
    };
  }, [
    tasks,
    downloadYear,
    downloadMonth,
    downloadScope,
    downloadDay,
    downloadWeekIdx,
    downloadCalendarWeeks,
    downloadWeekdayDays,
  ]);

  const handleDownloadPdf = () => {
    const { tasks: list, periodLabel, exportFilename } = scopedDownloadData;
    if (list.length === 0) return;

    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const marginX = 32;

    // Document Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text('ALPHA PREMIER GROUP OF COMPANIES', marginX, 38);

    doc.setFontSize(10.5);
    doc.setTextColor(154, 123, 22);
    doc.text(`DAILY PROGRESS REPORT — ${periodLabel}`, marginX, 55);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    doc.text(`Total Tasks: ${list.length}`, marginX, 71);

    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(1);
    doc.line(marginX, 80, pageWidth - marginX, 80);

    // Group chronologically by full date (YYYY-MM-DD) -> assignedPerson
    const dayMap = new Map<
      string,
      { year: number; month: number; day: number; personMap: Map<string, TaskRecord[]> }
    >();
    list.forEach((t) => {
      const dateKey = `${t.year}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')}`;
      if (!dayMap.has(dateKey)) {
        dayMap.set(dateKey, { year: t.year, month: t.month, day: t.day, personMap: new Map() });
      }
      const personMap = dayMap.get(dateKey)!.personMap;
      const personKey = t.assignedPerson.trim().toUpperCase();
      if (!personMap.has(personKey)) personMap.set(personKey, []);
      personMap.get(personKey)!.push(t);
    });

    let cursorY = 98;

    Array.from(dayMap.values()).forEach(({ year, month, day, personMap }) => {
      const weekday = new Date(year, month - 1, day).toLocaleDateString('en-US', {
        weekday: 'long',
      });
      const dayTitle = `${MONTH_NAMES[month - 1]} ${day}, ${year} (${weekday})`;

      if (cursorY > doc.internal.pageSize.getHeight() - 100) {
        doc.addPage();
        cursorY = 40;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(24, 24, 27);
      doc.text(dayTitle, marginX, cursorY);
      cursorY += 8;

      const bodyRows: RowInput[] = [];

      Array.from(personMap.entries()).forEach(([person, pTasks]) => {
        const sortedTasks = [...pTasks].sort((a, b) => {
          const score = (task: TaskRecord) => {
            const lower = task.task.toLowerCase();
            if (lower.includes('look for') && (lower.includes('listing') || lower.includes('inquir'))) return 3;
            if ((task.listingsCount || 0) > 0 || (task.inquiriesCount || 0) > 0) return 2;
            if (lower.includes('listing') || lower.includes('inquir')) return 1;
            return 0;
          };
          return score(b) - score(a);
        });

        sortedTasks.forEach((t, idx) => {
          const checklistLines =
            t.details && t.details.length > 0
              ? '\n' +
                t.details
                  .map((d) => {
                    const isDone = d.startsWith('[x] ') || d.startsWith('[X] ');
                    const clean = d.replace(/^\[[xX]\]\s*/, '');
                    return `  ${isDone ? '[x]' : '[ ]'} ${clean}`;
                  })
                  .join('\n')
              : '';

          const taskCell = `${t.task}${checklistLines}`;
          const timeCell = t.time || '—';

          if (idx === 0) {
            bodyRows.push([
              {
                content: person,
                rowSpan: sortedTasks.length,
                styles: { fontStyle: 'bold', fillColor: [248, 248, 250], valign: 'top' },
              },
              taskCell,
              timeCell,
              t.status,
            ]);
          } else {
            bodyRows.push([taskCell, timeCell, t.status]);
          }
        });
      });

      autoTable(doc, {
        startY: cursorY,
        margin: { left: marginX, right: marginX },
        head: [['Intern Name', 'Task Description', 'Time', 'Status']],
        body: bodyRows,
        theme: 'grid',
        headStyles: {
          fillColor: [20, 20, 24],
          textColor: [248, 226, 148],
          fontStyle: 'bold',
          fontSize: 8.5,
          halign: 'left',
        },
        styles: {
          font: 'helvetica',
          fontSize: 8.5,
          cellPadding: 5,
          textColor: [24, 24, 27],
          lineColor: [212, 212, 216],
          lineWidth: 0.5,
          valign: 'top',
          overflow: 'linebreak',
        },
        columnStyles: {
          0: { cellWidth: 82 },
          1: { cellWidth: 305 },
          2: { cellWidth: 84 },
          3: { cellWidth: 60, halign: 'center' },
        },
      });

      const docWithTable = doc as unknown as { lastAutoTable?: { finalY: number } };
      cursorY = (docWithTable.lastAutoTable?.finalY ?? cursorY + 40) + 18;
    });

    doc.save(exportFilename);
    setDownloadFeedback(`Downloaded ${exportFilename}`);
    setTimeout(() => setDownloadFeedback(null), 3500);
  };

  return (
    <div
      className={`apg-dpr-root min-h-screen bg-[#FBF9F4] text-zinc-900 font-sans antialiased flex flex-col relative overflow-x-hidden ${className}`.trim()}
    >
      {/* Soft Warm Champagne Outer Edge Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-40 -left-32 w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.11)_0%,rgba(243,215,122,0.04)_50%,transparent_72%)] blur-3xl" />
        <div className="absolute top-1/3 right-[-120px] w-[560px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.10)_0%,transparent_70%)] blur-3xl" />
      </div>

      {/* System-Style Two-Band Header: Independent Top Brand Bar + Full-Width Controls Toolbar */}
      <header className="relative z-20 bg-white border-b border-[#E6D9B5] shadow-[0_4px_20px_rgba(180,145,45,0.07)]">
        {/* Top Brushed Metallic Gold Hairline */}
        <div className="h-[3px] w-full bg-gradient-to-r from-[#8F6B13] via-[#E5C158] to-[#8F6B13]" />

        {/* Band 1: Standalone System Name / Title Bar (completely independent of controls below) */}
        <div className="border-b border-[#EFE6CA] bg-white">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-[9px] sm:rounded-[10px] overflow-hidden ring-1 ring-[#DFC67A]/70 shadow-[0_2px_10px_rgba(201,162,39,0.2)] shrink-0">
                <img
                  src={dailyLogo}
                  alt="Alpha Premier Group Daily Progress Report Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <h1 className="font-display text-[13px] sm:text-[17px] font-bold tracking-tight text-zinc-950 leading-tight min-w-0 flex flex-col sm:flex-row sm:items-center sm:truncate">
                <span className="truncate">Alpha Premier Group of Companies</span>
                <span className="hidden sm:inline text-[#C9A227] mx-1.5">·</span>
                <span className="text-[#A67B13] font-bold tracking-wider uppercase text-[11px] sm:text-[17px] truncate">
                  DAILY PROGRESS REPORT
                </span>
              </h1>
            </div>
          </div>
        </div>

        {/* Band 2: Full-Width Controls Toolbar (Month/Date/Year left, Download actions right) */}
        <div className="bg-[#FDFBF6]">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col lg:flex-row lg:flex-nowrap items-stretch lg:items-center justify-between gap-2.5 lg:gap-3">
            {/* Left Group: Responsive Month, Date, Year Dropdowns */}
            <div className="grid grid-cols-2 sm:grid-cols-12 lg:flex lg:flex-1 lg:min-w-0 items-center gap-2 sm:gap-2.5 text-xs">
              {/* Month Dropdown */}
              <label className="col-span-1 sm:col-span-4 lg:flex-[1.1] lg:min-w-[175px] min-w-0 inline-flex items-center gap-1.5 sm:gap-2 bg-white border border-[#D8C17E] hover:border-[#C9A227] focus-within:ring-2 focus-within:ring-[#C9A227]/25 rounded-lg px-2.5 sm:px-3 py-1.5 cursor-pointer shadow-2xs transition-colors">
                <Calendar className="w-3.5 h-3.5 text-[#B5891C] shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 shrink-0 hidden sm:inline">
                  Month:
                </span>
                <select
                  aria-label="Select Month"
                  value={selectedMonth}
                  onChange={(e) => {
                    const nextMonth = Number(e.target.value);
                    setSelectedMonth(nextMonth);
                    setSelectedDay('all');
                    const firstWeekday =
                      Array.from(
                        { length: new Date(selectedYear, nextMonth, 0).getDate() },
                        (_, i) => i + 1
                      ).find((d) => {
                        const dow = new Date(selectedYear, nextMonth - 1, d).getDay();
                        return dow !== 0 && dow !== 6;
                      }) || 1;
                    setEntryDay(firstWeekday);
                  }}
                  className="flex-1 min-w-0 w-full bg-transparent font-display font-bold text-zinc-950 cursor-pointer focus:outline-hidden pr-1"
                >
                  {MONTH_NAMES.map((mName, idx) => (
                    <option key={mName} value={idx + 1} className="bg-white text-zinc-950">
                      {mName}
                    </option>
                  ))}
                </select>
              </label>

              {/* Date Dropdown (All Days + e.g. November 1 (Sunday) .. November 30 (Monday)) */}
              <label className="col-span-2 order-3 sm:order-none sm:col-span-5 lg:flex-[1.75] lg:min-w-[235px] min-w-0 inline-flex items-center gap-2 bg-white border border-[#D8C17E] hover:border-[#C9A227] focus-within:ring-2 focus-within:ring-[#C9A227]/25 rounded-lg px-2.5 sm:px-3 py-1.5 cursor-pointer shadow-2xs transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 shrink-0">
                  Date:
                </span>
                <select
                  aria-label="Select Date"
                  value={selectedDay === 'all' ? 'all' : String(selectedDay)}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'all') {
                      setSelectedDay('all');
                    } else {
                      const dayNum = Number(val);
                      setSelectedDay(dayNum);
                      setEntryDay(dayNum);
                    }
                  }}
                  className="flex-1 min-w-0 w-full bg-transparent font-display font-bold text-[#8A650C] cursor-pointer focus:outline-hidden pr-1"
                >
                  <option value="all" className="bg-white text-zinc-950 font-semibold">
                    All Days
                  </option>
                  {calendarDays.map((item) => (
                    <option
                      key={item.day}
                      value={item.day}
                      className="bg-white text-zinc-950"
                    >
                      {MONTH_NAMES[selectedMonth - 1]} {item.day} ({item.dayFullName})
                    </option>
                  ))}
                </select>
              </label>

              {/* Year Dropdown */}
              <label className="col-span-1 sm:col-span-3 lg:flex-[0.75] lg:min-w-[120px] min-w-0 inline-flex items-center gap-1.5 sm:gap-2 bg-white border border-[#D8C17E] hover:border-[#C9A227] focus-within:ring-2 focus-within:ring-[#C9A227]/25 rounded-lg px-2.5 sm:px-3 py-1.5 cursor-pointer shadow-2xs transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 shrink-0">
                  Year:
                </span>
                <select
                  aria-label="Select Year"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="flex-1 min-w-0 w-full bg-transparent font-mono font-bold text-zinc-950 cursor-pointer focus:outline-hidden pr-1"
                >
                  {availableYears.map((yr) => (
                    <option key={yr} value={yr} className="bg-white text-zinc-950">
                      {yr}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Right Group: Download Report & Weekly School Report (Side-by-Side) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openDownloadModal}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold bg-gradient-to-b from-[#E2C267] via-[#CCA43B] to-[#B5891C] hover:brightness-105 text-zinc-950 rounded-full transition-all duration-150 shadow-[0_3px_12px_rgba(181,137,28,0.28)] ring-1 ring-[#B5891C]/40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-zinc-950 stroke-[2.25] shrink-0" />
                <span className="truncate">Download Report</span>
              </button>

              <button
                type="button"
                onClick={() => setIsSchoolReportOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold bg-[#121316] hover:bg-zinc-800 text-[#F2D379] border border-[#C9A227]/75 rounded-full transition-all duration-150 shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
                title="Open Weekly School Report pop-up per intern (Word & PDF)"
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#E5C158] shrink-0" />
                <span className="truncate">Weekly School Report</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container: Daily Progress Report */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-3 py-4 sm:p-6 space-y-4 sm:space-y-5">
        {/* Executive Bento Overview Row: Exact Concentric Double-Bevel Cards (1px Gold + 3px Pearl) */}
        <div className="grid grid-cols-2 lg:grid-cols-12 items-stretch gap-3 sm:gap-4 text-xs">
          {/* KPI 1: Total Listings */}
          <div className="col-span-1 lg:col-span-3 rounded-[18px] border border-[#D8C17E] bg-[#E7E9ED] p-[3px] shadow-[0_6px_22px_rgba(15,23,42,0.06)] flex">
            <div className="flex-1 rounded-[14px] bg-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
              <div className="space-y-0.5 sm:space-y-1 min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="w-1.5 h-3.5 sm:h-4 rounded-full bg-gradient-to-b from-[#E5C25C] to-[#A67B13] shrink-0" />
                  <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-bold text-zinc-950 truncate">
                    Total Listings
                  </span>
                </div>
                <span className="text-[11px] sm:text-xs text-zinc-500 block pl-3 sm:pl-3.5 truncate">
                  {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
                </span>
              </div>
              <div className="min-w-[44px] h-[40px] sm:min-w-[58px] sm:h-[50px] px-2 sm:px-3 rounded-xl sm:rounded-2xl bg-[#FFFBEA] border border-[#D9C27C] flex items-center justify-center shrink-0">
                <span className="text-lg sm:text-2xl font-display font-bold tabular-nums text-[#8F680C]">
                  {monthStats.listings}
                </span>
              </div>
            </div>
          </div>

          {/* KPI 2: Total Inquiries */}
          <div className="col-span-1 lg:col-span-3 rounded-[18px] border border-[#D8C17E] bg-[#E7E9ED] p-[3px] shadow-[0_6px_22px_rgba(15,23,42,0.06)] flex">
            <div className="flex-1 rounded-[14px] bg-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
              <div className="space-y-0.5 sm:space-y-1 min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="w-1.5 h-3.5 sm:h-4 rounded-full bg-gradient-to-b from-[#E5C25C] to-[#A67B13] shrink-0" />
                  <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-bold text-zinc-950 truncate">
                    Total Inquiries
                  </span>
                </div>
                <span className="text-[11px] sm:text-xs text-zinc-500 block pl-3 sm:pl-3.5 truncate">
                  {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
                </span>
              </div>
              <div className="min-w-[44px] h-[40px] sm:min-w-[58px] sm:h-[50px] px-2 sm:px-3 rounded-xl sm:rounded-2xl bg-[#FFFBEA] border border-[#D9C27C] flex items-center justify-center shrink-0">
                <span className="text-lg sm:text-2xl font-display font-bold tabular-nums text-[#8F680C]">
                  {monthStats.inquiries}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Add Intern (Present in Office) */}
          <div className="col-span-2 lg:col-span-6 rounded-[18px] border border-[#D8C17E] bg-[#E7E9ED] p-[3px] shadow-[0_6px_22px_rgba(15,23,42,0.06)] flex">
            <div className="flex-1 rounded-[14px] bg-white px-3.5 sm:px-5 py-3.5 flex flex-col justify-between gap-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display font-bold text-zinc-950 flex items-center gap-2 text-xs tracking-wide">
                  <Users className="w-4 h-4 text-[#A87E15] shrink-0" />
                  <span>Add Intern (Present in Office)</span>
                </span>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsTurnoverViewOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold bg-[#121316] hover:bg-zinc-800 text-[#F2D379] border border-[#C9A227]/75 rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    title="Compile, edit, and export formal intern handover turnover documents"
                  >
                    <ClipboardCheck className="w-3 h-3 text-[#E5C158]" />
                    <span>Intern Turnover</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsManageRosterOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold bg-[#FFFBEA] hover:bg-[#F7EBC7] text-[#8A650C] border border-[#D9C27C] rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    title="Manage intern directory (add new interns or remove former interns)"
                  >
                    <UserPlus className="w-3 h-3 text-[#A87E15]" />
                    <span>Manage Interns ({internRoster.length})</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <form onSubmit={handleAddPersonSubmit} className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div ref={internPickerRef} className="relative flex-1 min-w-0">
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        autoCapitalize="characters"
                        disabled={selectedDay === 'all'}
                        value={selectedDay === 'all' ? '' : newPersonName}
                        onFocus={() => {
                          if (selectedDay !== 'all') setIsInternPickerOpen(true);
                        }}
                        onClick={() => {
                          if (selectedDay !== 'all') setIsInternPickerOpen(true);
                        }}
                        onChange={(e) => {
                          setNewPersonName(e.target.value.toUpperCase());
                          setIsInternPickerOpen(true);
                        }}
                        placeholder={
                          selectedDay === 'all'
                            ? 'Select a specific date above to add interns'
                            : selectedInternsToAdd.length > 0
                            ? `${selectedInternsToAdd.length} intern${selectedInternsToAdd.length > 1 ? 's' : ''} selected (search or click Add)`
                            : 'Select interns or type name...'
                        }
                        className={`w-full text-xs uppercase font-medium pl-4 py-2 rounded-full border border-zinc-200/90 bg-[#FAF9F6] focus:bg-white text-zinc-900 placeholder:normal-case placeholder:text-zinc-400 focus:outline-hidden focus:border-[#C9A227] focus:ring-2 focus:ring-[#D4AF37]/20 transition-colors disabled:bg-zinc-100/80 disabled:text-zinc-400 disabled:cursor-not-allowed ${
                          selectedInternsToAdd.length > 0 ? 'pr-24' : 'pr-9'
                        }`}
                      />

                      <div className="absolute right-2 flex items-center gap-1">
                        {selectedDay !== 'all' && selectedInternsToAdd.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedInternsToAdd([])}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#121316] text-[#F5DC86] text-[10px] font-bold hover:bg-zinc-800 transition-colors cursor-pointer"
                            title="Clear selected interns"
                          >
                            <span>{selectedInternsToAdd.length}</span>
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={selectedDay === 'all'}
                          onClick={() => setIsInternPickerOpen((prev) => !prev)}
                          className="p-1 text-zinc-500 hover:text-[#8A650C] disabled:opacity-40 disabled:cursor-not-allowed rounded-full transition-colors cursor-pointer"
                          title={
                            selectedDay === 'all'
                              ? 'Select a specific date in the header first'
                              : 'Select interns from active directory'
                          }
                          aria-label="Toggle intern checklist"
                        >
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-150 ${
                              isInternPickerOpen ? 'rotate-180 text-[#8A650C]' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Multi-Select Active Interns Dropdown Checklist */}
                    {isInternPickerOpen && selectedDay !== 'all' && (
                      <div className="absolute left-0 right-0 top-full mt-2 z-40 w-full rounded-2xl border border-[#D8C17E] bg-white shadow-[0_14px_36px_rgba(15,23,42,0.14)] overflow-hidden">
                        {/* Picker Header: Select All / Clear */}
                        <div className="px-3 py-2 bg-[#FAF8F2] border-b border-zinc-200 flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-zinc-700 truncate">
                            {selectedInternsToAdd.length > 0
                              ? `${selectedInternsToAdd.length} selected`
                              : `Active Interns (${selectableRosterInterns.length} available)`}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={
                                selectableRosterInterns.length === 0 ||
                                selectedInternsToAdd.length === selectableRosterInterns.length
                              }
                              onClick={() =>
                                setSelectedInternsToAdd(
                                  selectableRosterInterns.map((n) => n.trim().toUpperCase())
                                )
                              }
                              className="font-bold text-[#8A650C] hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            >
                              Select All
                            </button>
                            {selectedInternsToAdd.length > 0 && (
                              <>
                                <span className="text-zinc-300">|</span>
                                <button
                                  type="button"
                                  onClick={() => setSelectedInternsToAdd([])}
                                  className="font-semibold text-zinc-500 hover:text-rose-600 cursor-pointer"
                                >
                                  Clear
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Checklist Grid */}
                        <div className="max-h-56 overflow-y-auto p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {filteredRosterForPicker.length > 0 ? (
                            filteredRosterForPicker.map((name) => {
                              const clean = name.trim().toUpperCase();
                              const isAlreadyPresent = presentOnTargetDaySet.has(clean);
                              const isChecked = selectedInternsToAdd.includes(clean);
                              const isConfirmingRemove = confirmRemovePickerName === clean;

                              if (isAlreadyPresent) {
                                if (isConfirmingRemove) {
                                  return (
                                    <div
                                      key={clean}
                                      className="flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-lg border border-rose-300 bg-rose-50 text-rose-900 text-left text-[11px] transition-all"
                                    >
                                      <span className="text-[10px] font-bold text-rose-800 truncate">
                                        Remove {clean}?
                                      </span>
                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleRemovePersonFromDay(
                                              clean,
                                              selectedYear,
                                              selectedMonth,
                                              activeTargetDay
                                            )
                                          }
                                          className="px-1.5 py-0.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-[9px] font-bold cursor-pointer"
                                        >
                                          Yes
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmRemovePickerName(null)}
                                          className="px-1.5 py-0.5 rounded bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200 text-[9px] font-semibold cursor-pointer"
                                        >
                                          No
                                        </button>
                                      </div>
                                    </div>
                                  );
                                }

                                return (
                                  <button
                                    key={clean}
                                    type="button"
                                    onClick={() => {
                                      if (
                                        hasPersonLoggedWork(
                                          clean,
                                          selectedYear,
                                          selectedMonth,
                                          activeTargetDay
                                        )
                                      ) {
                                        setConfirmRemovePickerName(clean);
                                      } else {
                                        handleRemovePersonFromDay(
                                          clean,
                                          selectedYear,
                                          selectedMonth,
                                          activeTargetDay
                                        );
                                      }
                                    }}
                                    className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50/45 hover:border-rose-300 hover:bg-rose-50/50 text-zinc-700 text-left text-[11px] transition-all cursor-pointer group/added"
                                    title={`Click to uncheck and remove ${clean} from this day's list`}
                                  >
                                    <span className="flex items-center gap-1.5 min-w-0">
                                      <span className="w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border bg-emerald-600 border-emerald-600 text-white group-hover/added:bg-rose-500 group-hover/added:border-rose-500 transition-colors">
                                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                                      </span>
                                      <span className="truncate font-medium">{clean}</span>
                                    </span>
                                    <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.5 rounded-full shrink-0">
                                      Added
                                    </span>
                                  </button>
                                );
                              }

                              return (
                                <button
                                  key={clean}
                                  type="button"
                                  onClick={() => toggleInternSelection(clean)}
                                  className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border text-left text-[11px] transition-all cursor-pointer ${
                                    isChecked
                                      ? 'border-[#C9A227] bg-[#FFFBEA] text-zinc-950 font-bold shadow-2xs'
                                      : 'border-zinc-200 bg-white hover:border-[#D8C17E] hover:bg-[#FAF8F2] text-zinc-800 font-medium'
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 min-w-0">
                                    <span
                                      className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                                        isChecked
                                          ? 'bg-[#121316] border-[#121316] text-[#F5DC86]'
                                          : 'bg-white border-zinc-300'
                                      }`}
                                    >
                                      {isChecked && (
                                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                                      )}
                                    </span>
                                    <span className="truncate">{clean}</span>
                                  </span>
                                </button>
                              );
                            })
                          ) : (
                            <div className="col-span-2 py-3 text-center text-[11px] text-zinc-500">
                              No matching intern in active directory.
                              {newPersonName.trim() && (
                                <button
                                  type="button"
                                  onClick={() => handleAddPersons([newPersonName])}
                                  className="mt-1.5 mx-auto flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFFBEA] hover:bg-[#F7EBC7] text-[#8A650C] border border-[#D9C27C] font-bold cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Add &ldquo;{newPersonName.trim().toUpperCase()}&rdquo;</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Quick Batch Confirm Footer */}
                        {selectedInternsToAdd.length > 0 && (
                          <div className="px-3 py-2 bg-[#FAF8F2] border-t border-zinc-200 flex items-center justify-between gap-2">
                            <span className="text-[10px] text-zinc-600 truncate">
                              {selectedInternsToAdd.join(', ')}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAddPersons(selectedInternsToAdd)}
                              className="px-3 py-1 text-[11px] font-bold rounded-full shrink-0 flex items-center gap-1 cursor-pointer bg-gradient-to-b from-[#E2C267] via-[#CCA43B] to-[#B5891C] hover:brightness-105 text-zinc-950 shadow-xs"
                            >
                              <Plus className="w-3 h-3 stroke-[2.5]" />
                              <span>Add {selectedInternsToAdd.length} Selected</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={
                      selectedDay === 'all' ||
                      (selectedInternsToAdd.length === 0 && !newPersonName.trim())
                    }
                    className="px-4 py-2 text-xs font-bold rounded-full transition-all duration-150 shrink-0 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer bg-gradient-to-b from-[#E2C267] via-[#CCA43B] to-[#B5891C] hover:brightness-105 text-zinc-950 shadow-[0_3px_12px_rgba(181,137,28,0.28)] disabled:bg-none disabled:bg-zinc-400/90 disabled:text-white disabled:shadow-none disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.25]" />
                    <span>
                      {selectedInternsToAdd.length > 0
                        ? `Add ${selectedInternsToAdd.length} to Today's List`
                        : "Add to Today's List"}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Unified Task Workspace: Exact Concentric Double-Bevel Sheet (1px Gold + 3px Pearl) */}
        <section className="rounded-[18px] border border-[#D8C17E] bg-[#E7E9ED] p-[3px] shadow-[0_8px_28px_rgba(15,23,42,0.07)]">
          <div className="rounded-[14px] bg-white overflow-hidden">
            {/* Integrated Filter & Search Toolbar */}
            <div className="px-3.5 sm:px-5 py-3 bg-white border-b-[3px] border-[#E7E9ED] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-zinc-700">
                <span className="text-xs font-medium text-zinc-600">Viewing:</span>
                <span className="font-display font-bold text-[#8A650C] bg-[#FFFBEA] border border-[#D9C27C] px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs">
                  {MONTH_NAMES[selectedMonth - 1]}{' '}
                  {selectedDay !== 'all'
                    ? `${selectedDay}, ${selectedYear} (${
                        calendarDays.find((c) => c.day === selectedDay)?.dayFullName || ''
                      })`
                    : `${selectedYear} · All Days`}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5">
                <div className="relative sm:w-64">
                  <Search className="w-3.5 h-3.5 text-[#B5891C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name or task..."
                    className="w-full text-xs pl-9 pr-7 py-1.5 rounded-full border border-zinc-200/90 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-hidden focus:border-[#C9A227] focus:ring-2 focus:ring-[#D4AF37]/20"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-800 cursor-pointer"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Pill-Shaped Obsidian & Gold Segmented Status Filter */}
                <div className="inline-flex items-center justify-between sm:justify-start p-1 rounded-full bg-[#F7F6F3] border border-zinc-200/80 overflow-x-auto">
                  {(['all', 'In progress', 'Blocked', 'Completed'] as const).map((statusOpt) => {
                    const active = statusFilter === statusOpt;
                    return (
                      <button
                        key={statusOpt}
                        type="button"
                        onClick={() => setStatusFilter(statusOpt)}
                        className={`flex-1 sm:flex-initial px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                          active
                            ? 'bg-[#121316] text-[#F2D379] font-bold shadow-xs'
                            : 'text-zinc-700 hover:text-zinc-950 hover:bg-white'
                        }`}
                      >
                        {statusOpt === 'all' ? 'All' : statusOpt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Task Table inside the White, Black & Gold Workspace */}
            <TaskTable
              groupedTasks={groupedTasks}
              visibleTasks={visibleTasks}
              selectedDay={selectedDay}
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              editingId={editingId}
              editingText={editingText}
              setEditingId={setEditingId}
              setEditingText={setEditingText}
              handleSaveInlineEdit={handleSaveInlineEdit}
              handleAddDetailBullet={handleAddDetailBullet}
              handleRemoveDetailBullet={handleRemoveDetailBullet}
              handleToggleDetailItem={handleToggleDetailItem}
              handleEditDetailItem={handleEditDetailItem}
              handleUpdateDetails={handleUpdateDetails}
              handleUpdateTime={handleUpdateTime}
              handleAdjustCount={handleAdjustCount}
              handleSetCount={handleSetCount}
              handleUpdateStatus={handleUpdateStatus}
              handleDeleteTask={handleDeleteTask}
              handleRemovePersonFromDay={handleRemovePersonFromDay}
              hasPersonLoggedWork={hasPersonLoggedWork}
              handleUpdatePersonName={handleUpdatePersonName}
              handleAddTaskForPerson={handleAddTaskForPerson}
              newTaskInputs={newTaskInputs}
              setNewTaskInputs={setNewTaskInputs}
              isListingRow={isListingRow}
            />
          </div>
        </section>
      </main>

      {/* Intern Turnover Document Modal (Centered Overlay Matching Weekly School Report Modal) */}
      <InternTurnoverView
        isOpen={isTurnoverViewOpen}
        onClose={() => setIsTurnoverViewOpen(false)}
        tasks={tasks}
        internRoster={internRoster}
        pastInactiveInterns={pastInactiveInterns}
        employeeNumbers={employeeNumbers}
        internDirectory={internDirectory}
      />

      {/* Weekly School Report Pop-up Modal (Centered Overlay Matching Download Progress Report Modal) */}
      <WeeklySchoolReportModal
        isOpen={isSchoolReportOpen}
        onClose={() => setIsSchoolReportOpen(false)}
        tasks={tasks}
        internRoster={internRoster}
        archivedInterns={pastInactiveInterns}
        employeeNumbers={employeeNumbers}
        internDirectory={internDirectory}
        initialYear={selectedYear}
        initialMonth={selectedMonth}
        initialDay={selectedDay}
      />

      {/* Download Report Modal (Obsidian & Gold Header + Crisp White Body · Mon-Fri · Built-in Month & Year) */}
      {isExportOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsExportOpen(false);
          }}
        >
          <div className="rounded-[18px] border border-[#D8C17E] bg-[#E7E9ED] p-[3px] shadow-2xl max-w-lg w-full text-zinc-900">
            <div className="bg-white rounded-[14px] overflow-hidden flex flex-col max-h-[92dvh]">
            <div className="h-[3px] w-full bg-gradient-to-r from-[#8A640D] via-[#F7E297] to-[#8A640D] shrink-0" />
            <div className="px-4 sm:px-5 py-3 sm:py-3.5 bg-obsidian-luxury border-b-2 border-[#D4AF37] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#F7E192] to-[#C29720] text-zinc-950 flex items-center justify-center shrink-0">
                  <Download className="w-3.5 h-3.5 stroke-[2.25]" />
                </div>
                <span className="font-display font-bold text-xs tracking-wider text-[#F5DC86] uppercase truncate">
                  Download Progress Report
                </span>
              </div>
              <button
                onClick={() => setIsExportOpen(false)}
                className="text-zinc-400 hover:text-white cursor-pointer transition-colors shrink-0 ml-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4 text-xs overflow-y-auto">
              {/* Coverage Scope Selection */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                  Select Report Coverage
                </label>
                <div className="grid grid-cols-3 gap-1.5 bg-[#FAF8F2] border border-zinc-300 p-1 rounded-xl">
                  {(
                    [
                      { key: 'daily', label: 'Selected Day' },
                      { key: 'weekly', label: 'Weekly' },
                      { key: 'monthly', label: 'Monthly' },
                    ] as const
                  ).map((opt) => {
                    const active = downloadScope === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setDownloadScope(opt.key);
                          setDownloadFeedback(null);
                        }}
                        className={`py-2 px-1.5 sm:px-3 rounded-lg font-bold text-[11px] sm:text-xs transition-all cursor-pointer ${
                          active
                            ? 'bg-[#121317] text-[#F5DC86] shadow-xs ring-1 ring-[#D4AF37]/60'
                            : 'text-zinc-700 hover:text-zinc-950 hover:bg-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Built-in Month & Year Selection inside Modal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center justify-between gap-2 bg-[#FAF8F2] border border-zinc-200 rounded-xl px-3 py-2">
                  <span className="text-zinc-700 font-semibold shrink-0">Month:</span>
                  <select
                    value={downloadMonth}
                    onChange={(e) =>
                      handleDownloadPeriodChange(downloadYear, Number(e.target.value))
                    }
                    className="min-w-0 bg-white border border-zinc-300 rounded-lg px-2.5 py-1 text-xs font-bold text-zinc-950 cursor-pointer focus:outline-hidden focus:border-[#C59B22]"
                  >
                    {MONTH_NAMES.map((mName, idx) => (
                      <option key={mName} value={idx + 1} className="bg-white text-zinc-950">
                        {mName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2 bg-[#FAF8F2] border border-zinc-200 rounded-xl px-3 py-2">
                  <span className="text-zinc-700 font-semibold shrink-0">Year:</span>
                  <select
                    value={downloadYear}
                    onChange={(e) =>
                      handleDownloadPeriodChange(Number(e.target.value), downloadMonth)
                    }
                    className="min-w-0 bg-white border border-zinc-300 rounded-lg px-2.5 py-1 text-xs font-mono font-bold text-zinc-950 cursor-pointer focus:outline-hidden focus:border-[#C59B22]"
                  >
                    {availableYears.map((yr) => (
                      <option key={yr} value={yr} className="bg-white text-zinc-950">
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Specific Day or Week Picker (Mon-Fri only) */}
              {downloadScope === 'daily' && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 bg-[#FAF8F2] border border-zinc-200 rounded-xl px-3.5 py-2.5">
                  <span className="text-zinc-700 font-semibold shrink-0">Choose Day (Mon–Fri):</span>
                  <select
                    value={downloadDay}
                    onChange={(e) => {
                      setDownloadDay(Number(e.target.value));
                      setDownloadFeedback(null);
                    }}
                    className="w-full sm:w-auto min-w-0 bg-white border border-zinc-300 rounded-lg px-3 py-1.5 text-xs font-bold text-zinc-950 cursor-pointer focus:outline-hidden focus:border-[#C59B22]"
                  >
                    {downloadWeekdayDays.map((item) => (
                      <option key={item.day} value={item.day} className="bg-white text-zinc-950">
                        {MONTH_NAMES[downloadMonth - 1]} {item.day}, {downloadYear} ({item.dayName})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {downloadScope === 'weekly' && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 bg-[#FAF8F2] border border-zinc-200 rounded-xl px-3.5 py-2.5">
                  <span className="text-zinc-700 font-semibold shrink-0">Choose Week (Mon–Fri):</span>
                  <select
                    value={Math.min(downloadWeekIdx, Math.max(0, downloadCalendarWeeks.length - 1))}
                    onChange={(e) => {
                      setDownloadWeekIdx(Number(e.target.value));
                      setDownloadFeedback(null);
                    }}
                    className="w-full sm:w-auto min-w-0 bg-white border border-zinc-300 rounded-lg px-3 py-1.5 text-xs font-bold text-zinc-950 cursor-pointer focus:outline-hidden focus:border-[#C59B22]"
                  >
                    {downloadCalendarWeeks.map((wk, idx) => (
                      <option key={wk.label} value={idx} className="bg-white text-zinc-950">
                        {wk.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Summary Preview */}
              <div className="bg-[#FAF8F2] border border-[#D4AF37]/45 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-600 font-medium">Period Included:</span>
                  <span className="font-bold text-[#8A670E]">{scopedDownloadData.periodLabel}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#D4AF37]/25">
                  <span className="text-zinc-600 font-medium">Total Tasks:</span>
                  <span className="font-mono font-bold text-sm text-zinc-950 tabular-nums">
                    {scopedDownloadData.tasks.length}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#D4AF37]/25">
                  <span className="text-zinc-600 font-medium shrink-0">File Name:</span>
                  <span className="font-mono font-bold text-[11px] text-zinc-900 truncate">
                    {scopedDownloadData.exportFilename}
                  </span>
                </div>
              </div>

              {downloadFeedback && (
                <div className="bg-emerald-50 text-emerald-800 border border-emerald-300 px-3 py-2 rounded-xl text-center font-semibold">
                  ✓ {downloadFeedback}
                </div>
              )}

              {/* PDF Download Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={scopedDownloadData.tasks.length === 0}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#F7E192] via-[#D4AF37] to-[#C29720] hover:brightness-105 disabled:opacity-45 text-zinc-950 rounded-xl font-bold transition-all cursor-pointer shadow-[0_2px_14px_rgba(212,175,55,0.32)] ring-1 ring-[#B58B18]/45"
                >
                  <FileText className="w-4 h-4 text-zinc-950 stroke-[2.25]" />
                  <span>Download PDF Report</span>
                </button>
              </div>

              <div className="text-right pt-2 border-t border-zinc-200">
                <button
                  onClick={() => setIsExportOpen(false)}
                  className="px-4 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-semibold cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Intern Roster Modal (Single-Scroll Tabbed Directory · Zero Nested Scrollbars) */}
      {isManageRosterOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsManageRosterOpen(false);
          }}
        >
          <div className="rounded-[18px] border border-[#D8C17E] bg-[#E7E9ED] p-[3px] shadow-2xl max-w-5xl w-full text-zinc-900">
            <div className="bg-white rounded-[14px] overflow-hidden flex flex-col max-h-[90dvh] sm:max-h-[86vh]">
              <div className="h-[3px] w-full bg-gradient-to-r from-[#8A640D] via-[#F7E297] to-[#8A640D] shrink-0" />
              <div className="px-4 sm:px-5 py-3 sm:py-3.5 bg-obsidian-luxury border-b-2 border-[#D4AF37] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#F7E192] to-[#C29720] text-zinc-950 flex items-center justify-center shrink-0">
                    <Users className="w-3.5 h-3.5 stroke-[2.25]" />
                  </div>
                  <span className="font-display font-bold text-xs tracking-wider text-[#F5DC86] uppercase truncate">
                    Manage Interns
                  </span>
                </div>
                <button
                  onClick={() => setIsManageRosterOpen(false)}
                  className="text-zinc-400 hover:text-white cursor-pointer transition-colors shrink-0 ml-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Pinned Top Controls (Note, Add Intern Form, Tabs & Search) — Never scrolls away */}
              <div className="px-4 sm:px-5 pt-3.5 pb-2.5 space-y-2.5 text-xs shrink-0 border-b border-zinc-200 bg-white">
                {/* Simple, professional note */}
                <div className="bg-[#FAF8F2] border border-[#E5DAB8] rounded-lg px-3 py-2 text-[11px] text-zinc-600 leading-relaxed flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Click any field below to update an intern&apos;s details (including the year or number in{' '}
                    <strong className="text-zinc-800 font-mono">APG-2026-EMP NO.</strong>). Interns marked as{' '}
                    <strong className="text-zinc-800">Completed</strong> are hidden from the daily attendance list while all their past logs and reports remain saved.
                  </span>
                  <button
                    type="button"
                    onClick={handleResetRoster}
                    className="text-[#9A7410] hover:text-zinc-950 underline text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    Reset Default List
                  </button>
                </div>

                {/* Feedback toast */}
                {rosterFeedback && (
                  <div className="bg-[#FDF8E7] text-[#7A5908] border border-[#D4AF37]/60 px-3 py-1.5 rounded-lg text-center text-xs font-medium">
                    {rosterFeedback}
                  </div>
                )}

                {/* Add New Intern Form (Compact APG-YYYY-EMP NO., Full Name, Wide Role/Position — First Name auto-extracted) */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddInternToRoster(
                      newRosterFullName,
                      newRosterEmpNo,
                      newRosterRole,
                      newRosterYear
                    );
                  }}
                  className="grid grid-cols-1 sm:grid-cols-[132px_minmax(220px,1.2fr)_minmax(230px,1.3fr)_124px] items-center gap-2 bg-[#FAF8F2] border border-zinc-200/90 p-2 rounded-xl"
                >
                  <div
                    className="flex items-center justify-center px-1.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-[11px] font-mono font-bold tabular-nums text-zinc-900 focus-within:border-[#C59B22]"
                    title="Emp. No. format: APG-YEAR-EMP NO. (edit Year or Emp. No.)"
                  >
                    <span className="text-zinc-400 select-none shrink-0">APG-</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={newRosterYear}
                      onChange={(e) => setNewRosterYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="2026"
                      aria-label="New intern year"
                      title="Year (e.g. 2026)"
                      className="w-[30px] bg-transparent text-center text-zinc-900 placeholder:text-zinc-400 focus:outline-hidden focus:underline"
                    />
                    <span className="text-zinc-400 select-none shrink-0">-</span>
                    <input
                      type="text"
                      value={newRosterEmpNo}
                      onChange={(e) =>
                        setNewRosterEmpNo(
                          e.target.value.replace(/^APG-\d{1,4}-/i, '').replace(/[^a-zA-Z0-9_-]/g, '')
                        )
                      }
                      placeholder={getNextNumericEmployeeNo(internDirectory)}
                      aria-label="New intern employee number"
                      title="Emp. No. (auto-assigned if left blank)"
                      className="w-[30px] bg-transparent text-center text-[#8A650C] placeholder:text-zinc-400 focus:outline-hidden focus:underline"
                    />
                  </div>
                  <input
                    type="text"
                    value={newRosterFullName}
                    onChange={(e) => setNewRosterFullName(e.target.value)}
                    placeholder="Full Name (e.g. Kizziah Ishi C. De Guerto)"
                    aria-label="New intern full name"
                    className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-hidden focus:border-[#C59B22]"
                  />
                  <input
                    type="text"
                    value={newRosterRole}
                    onChange={(e) => setNewRosterRole(e.target.value)}
                    placeholder="Role / Position (e.g. IT / Marketing Associate)"
                    aria-label="New intern role or position"
                    className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-hidden focus:border-[#C59B22]"
                  />
                  <button
                    type="submit"
                    disabled={!newRosterFullName.trim()}
                    className="justify-center px-2.5 py-1.5 text-xs font-bold text-zinc-950 bg-gradient-to-r from-[#F7E192] via-[#D4AF37] to-[#C29720] hover:brightness-105 disabled:opacity-45 rounded-lg transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer shadow-[0_2px_10px_rgba(212,175,55,0.28)] ring-1 ring-[#B58B18]/45"
                  >
                    <Plus className="w-3.5 h-3.5 text-zinc-950 stroke-[2.25] shrink-0" />
                    <span>Add Intern</span>
                  </button>
                </form>

                {/* Status Filter Tabs + Search Input (Side-by-Side) */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-0.5">
                  <div className="inline-flex items-center p-1 rounded-xl bg-[#F4EFE0] border border-[#E2D4AA] shrink-0">
                    {(
                      [
                        {
                          key: 'Active',
                          label: `Active Interns (${internDirectory.filter((p) => p.status === 'Active').length})`,
                        },
                        {
                          key: 'Completed',
                          label: `Completed Interns (${internDirectory.filter((p) => p.status === 'Completed').length})`,
                        },
                        {
                          key: 'All',
                          label: `All (${internDirectory.length})`,
                        },
                      ] as const
                    ).map((tab) => {
                      const isActiveTab = manageStatusTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setManageStatusTab(tab.key)}
                          className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                            isActiveTab
                              ? 'bg-[#121316] text-[#F2D379] shadow-xs'
                              : 'text-zinc-700 hover:text-zinc-950'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-3.5 h-3.5 text-[#B5891C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={manageSearchQuery}
                      onChange={(e) => setManageSearchQuery(e.target.value)}
                      placeholder="Search by Emp. No. (e.g. APG-2026-104), full name, or role..."
                      className="w-full text-xs pl-8 pr-8 py-1.5 rounded-xl border border-zinc-200 bg-[#FAF9F5] focus:bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-hidden focus:border-[#C9A227]"
                    />
                    {manageSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setManageSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-800 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Sticky Column Labels Header (Desktop) — 4 Clean Columns (Emp. No., Full Name, Role / Position, Status) */}
              <div className="hidden sm:grid sm:grid-cols-[132px_minmax(220px,1.2fr)_minmax(230px,1.3fr)_124px] items-center gap-2 px-6 py-2 bg-[#FAF8F2] border-b border-[#E5DAB8] text-[10px] font-bold uppercase tracking-wider text-zinc-500 shrink-0">
                <span className="text-center">Emp. No.</span>
                <span>Full Name</span>
                <span>Role / Position</span>
                <span className="text-right pr-6">Status</span>
              </div>

              {/* ONE Single Scrollable Intern List Container (Zero Nested Scrollbars) */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-3 space-y-1.5 bg-[#FAF9F5]">
                {(() => {
                  const filteredInterns = internDirectory
                    .map((profile, idx) => ({ profile, idx }))
                    .filter(({ profile }) => {
                      if (manageStatusTab !== 'All' && profile.status !== manageStatusTab) {
                        return false;
                      }
                      if (!manageSearchQuery.trim()) return true;
                      const q = manageSearchQuery.toLowerCase();
                      const { formattedId } = parseInternApgId(profile);
                      const firstName = getFirstName(profile.full_name).toLowerCase();
                      return (
                        profile.employee_no.toLowerCase().includes(q) ||
                        formattedId.toLowerCase().includes(q) ||
                        (profile.user_id || '').toLowerCase().includes(q) ||
                        firstName.includes(q) ||
                        profile.display_name.toLowerCase().includes(q) ||
                        profile.full_name.toLowerCase().includes(q) ||
                        profile.role.toLowerCase().includes(q)
                      );
                    })
                    .sort((a, b) => {
                      if (manageStatusTab === 'All' && a.profile.status !== b.profile.status) {
                        return a.profile.status === 'Active' ? -1 : 1;
                      }
                      return a.profile.full_name.localeCompare(b.profile.full_name);
                    });

                  if (filteredInterns.length === 0) {
                    return (
                      <div className="py-10 text-center text-xs text-zinc-500 bg-white rounded-xl border border-zinc-200">
                        No interns match your current filter.
                      </div>
                    );
                  }

                  return filteredInterns.map(({ profile, idx }) => {
                    const isActive = profile.status === 'Active';
                    const { year: idYear } = parseInternApgId(profile);
                    return (
                      <div
                        key={`intern-row-${idx}`}
                        className={`grid grid-cols-1 sm:grid-cols-[132px_minmax(220px,1.2fr)_minmax(230px,1.3fr)_124px] items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs transition-colors ${
                          isActive
                            ? 'bg-white border-zinc-200/90 hover:border-[#D8C17E] text-zinc-900 shadow-2xs'
                            : 'bg-white/85 border-zinc-200/80 text-zinc-700'
                        }`}
                      >
                        <div
                          title={`Employee No.: APG-${idYear}-${profile.employee_no} (click Year or Emp. No. to edit)`}
                          className={`flex items-center justify-center px-1.5 py-1 text-[11px] font-mono font-bold tabular-nums rounded-lg border transition-colors ${
                            isActive
                              ? 'text-[#8A650C] bg-[#FFFBEA] border-[#DFC67A] focus-within:bg-white focus-within:border-[#B5891C]'
                              : 'text-zinc-600 bg-zinc-100 border-zinc-200 focus-within:bg-white focus-within:text-zinc-950 focus-within:border-[#C59B22]'
                          }`}
                        >
                          <span className="text-zinc-400 select-none shrink-0">APG-</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            value={idYear}
                            onChange={(e) => handleUpdateInternApgYear(idx, e.target.value)}
                            aria-label={`ID year for ${profile.full_name}`}
                            title="Year (e.g. 2026)"
                            placeholder="2026"
                            className="w-[30px] bg-transparent text-center focus:outline-hidden focus:underline"
                          />
                          <span className="text-zinc-400 select-none shrink-0">-</span>
                          <input
                            type="text"
                            value={profile.employee_no}
                            onChange={(e) =>
                              handleUpdateInternProfileField(idx, 'employee_no', e.target.value)
                            }
                            aria-label={`Employee number for ${profile.full_name}`}
                            title="Emp. No. (Primary Unique Key)"
                            placeholder="No."
                            className="w-[30px] bg-transparent text-center focus:outline-hidden focus:underline"
                          />
                        </div>
                        <input
                          type="text"
                          value={profile.full_name}
                          onChange={(e) =>
                            handleUpdateInternProfileField(idx, 'full_name', e.target.value)
                          }
                          aria-label={`Full name for ${profile.full_name}`}
                          title={`Full Name (Display Name: ${profile.display_name})`}
                          placeholder="Full Name"
                          className="px-2.5 py-1 text-xs font-medium text-zinc-900 bg-white border border-zinc-200/80 rounded-lg focus:outline-hidden focus:border-[#B5891C]"
                        />
                        <input
                          type="text"
                          value={profile.role}
                          onChange={(e) =>
                            handleUpdateInternProfileField(idx, 'role', e.target.value)
                          }
                          aria-label={`Role for ${profile.full_name}`}
                          title={profile.role || 'Role / Position'}
                          placeholder="Role / Position"
                          className="px-2.5 py-1 text-xs font-medium text-zinc-800 bg-white border border-zinc-200/80 rounded-lg focus:text-zinc-950 focus:outline-hidden focus:border-[#B5891C]"
                        />
                        <div className="flex items-center justify-end gap-1">
                          <select
                            value={profile.status}
                            onChange={(e) =>
                              handleUpdateInternProfileField(idx, 'status', e.target.value)
                            }
                            aria-label={`Status for ${profile.full_name}`}
                            className={`flex-1 min-w-0 px-1.5 py-1 text-[11px] font-bold rounded-lg border cursor-pointer focus:outline-hidden ${
                              isActive
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : 'border-zinc-300 bg-zinc-100 text-zinc-700'
                            }`}
                          >
                            <option value="Active">Active</option>
                            <option value="Completed">Completed</option>
                          </select>
                          {isActive ? (
                            <button
                              type="button"
                              onClick={() => handleArchiveIntern(profile.employee_no)}
                              className="text-zinc-400 hover:text-amber-700 hover:bg-amber-50 rounded-lg p-1 transition-colors cursor-pointer shrink-0"
                              title={`Move ${profile.full_name} to Completed`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRestoreIntern(profile.employee_no)}
                              className="text-[#9A7410] hover:text-zinc-950 hover:bg-[#FFFBEA] rounded-lg p-1 transition-colors cursor-pointer shrink-0"
                              title={`Restore ${profile.full_name} to Active`}
                            >
                              <RotateCw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              {/* Pinned Bottom Footer */}
              <div className="px-4 sm:px-5 py-2.5 bg-white border-t border-zinc-200 flex items-center justify-between gap-2 shrink-0 text-[11px] text-zinc-500">
                <span>
                  Showing{' '}
                  <strong className="text-zinc-800">
                    {manageStatusTab === 'Active'
                      ? `${internDirectory.filter((p) => p.status === 'Active').length} Active`
                      : manageStatusTab === 'Completed'
                      ? `${internDirectory.filter((p) => p.status === 'Completed').length} Completed`
                      : `${internDirectory.length} Total`}
                  </strong>{' '}
                  interns
                </span>
                <button
                  onClick={() => setIsManageRosterOpen(false)}
                  className="px-5 py-1.5 rounded-lg bg-gradient-to-r from-[#F7E192] via-[#D4AF37] to-[#C29720] hover:brightness-105 text-zinc-950 font-bold text-xs cursor-pointer transition-all shadow-[0_2px_10px_rgba(212,175,55,0.28)] ring-1 ring-[#B58B18]/45"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { DailyProgressApp as App };
export default DailyProgressApp;
