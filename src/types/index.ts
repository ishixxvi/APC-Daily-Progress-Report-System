export type TaskStatus = 'In progress' | 'Blocked' | 'Completed';

export type InternStatus = 'Active' | 'Completed';

export interface InternProfile {
  employee_no: string;   // Primary Unique Key (e.g., "104", "LEGACY-01")
  full_name: string;     // Formal full name for document headers (e.g., "Kizziah Ishi De Guerto")
  display_name: string;  // Short name / nickname for tables & pickers (e.g., "ISHI")
  role: string;          // Role / Position subtitle for Turnover header (e.g., "IT / Marketing Associate")
  status: InternStatus;  // "Active" | "Completed"
  user_id?: string;      // Optional original .apbackup ID (e.g., "APG-2026-104")
  source?: 'apbackup' | 'legacy' | 'custom';
}

export interface TaskRecord {
  id: string;
  year: number;
  month: number; // 1 to 12
  day: number;   // 1 to 31
  date: string;  // YYYY-MM-DD
  assignedPerson: string;
  employeeNo?: string;
  task: string;
  time: string;
  inquiriesCount: number;
  listingsCount: number;
  status: TaskStatus;
  details?: string[];
}

export interface MonthSummary {
  year: number;
  month: number;
  totalTasks: number;
  inProgressCount: number;
  blockedCount: number;
  completedCount: number;
  totalInquiries: number;
  totalListings: number;
}

// Backward-compatible types for modular system extensions
export type Department = 'Marketing' | 'IT' | 'Admin & HR' | 'Operations' | 'Executive';

export type TaskCategory = 
  | 'Listings & Inquiries'
  | 'Social Media Posting'
  | 'Drive & Catalog'
  | 'Ocular Visit'
  | 'Banking & Finance'
  | 'Admin & 201 Files'
  | 'DTR & Payroll'
  | 'IT & Hardware'
  | 'Office Logistics & Cleaning'
  | 'Content & Marketing Video'
  | 'Safe Space & Team Activity'
  | 'General Task';

export interface TeamMember {
  id: string;
  name: string;
  prefix: 'SIR' | 'MA\'AM' | 'MS.' | 'MR.' | string;
  role: string;
  department: Department;
  isIntern: boolean;
  avatarColor: string;
  assignedAccounts?: string[];
  isCustom?: boolean;
}

export interface TaskItem {
  id: string;
  date: string;
  memberId: string;
  title: string;
  category: TaskCategory;
  details?: string[];
  time?: string;
  status: TaskStatus | string;
  listingsCount?: number;
  inquiriesCount?: number;
  notes?: string;
  isGroupTask?: boolean;
  groupMembers?: string[];
}

export interface PostingScheduleSlot {
  id: string;
  team: 'WAREHOUSE TEAM' | 'COMMERCIAL SPACE TEAM' | 'OFFICE SPACE TEAM' | 'ALL' | string;
  type: 'Posting' | 'Joining' | string;
  time: string;
  status: TaskStatus | string;
  completedBy?: string;
}

export interface CleaningDuty {
  id: string;
  groupName: string;
  area: string;
  assignedMemberIds: string[];
  status: TaskStatus | string;
  notes?: string;
}

export interface OcularVisit {
  id: string;
  date: string;
  property: string;
  location: string;
  clientName?: string;
  assignedMemberIds: string[];
  time: string;
  status: TaskStatus | string;
  notes?: string;
}

export interface DailyReportConfig {
  date: string;
  remindersText: string;
  preparedByName: string;
  preparedByTitle: string;
  preparedByPrefix: string;
  includeGroupTasks: boolean;
  includePostingTimetable: boolean;
}

export interface TurnoverSubDetail {
  id: string;
  label: string; // e.g., "Reference Link", "Account/System Details", "Notes"
  value: string;
}

export interface TurnoverRow {
  id: string;
  jobTask: string;
  subDetails?: TurnoverSubDetail[];
  turnoverTo: string;
}

export interface InternTurnoverDocument {
  internKey: string;   // Normalized uppercase intern identifier (e.g., "ISHI")
  employeeNo?: string; // Linked Primary Unique Key (e.g., "104")
  fullName: string;    // Editable full name on Line 1 of merged header
  role: string;        // Editable role/position on Line 2 of merged header
  rows: TurnoverRow[];
  updatedAt: string;   // ISO timestamp of last manual save
  isSavedDraft: boolean;
}

