export interface DemoInternProfile {
  employee_no: string;
  user_id: string;
  full_name: string;
  display_name: string;
  role: string;
  status: 'Active' | 'Archived';
}

export interface DemoTaskItem {
  id: string;
  person: string;
  task: string;
  details?: string[];
  time: string;
  listingsCount?: number;
  inquiriesCount?: number;
  isListingRow?: boolean;
  status: 'In progress' | 'Blocked' | 'Completed';
}

export const ACTIVE_INTERNS: DemoInternProfile[] = [
  {
    employee_no: '104',
    user_id: 'APG-2026-104',
    full_name: 'Kizziah Ishi C. De Guerto',
    display_name: 'ISHI',
    role: 'IT / Marketing Associate',
    status: 'Active',
  },
  {
    employee_no: '102',
    user_id: 'APG-2026-102',
    full_name: 'Deign Grey O. Lazaro',
    display_name: 'DEIGN',
    role: 'IT / Admin',
    status: 'Active',
  },
  {
    employee_no: '103',
    user_id: 'APG-2026-103',
    full_name: 'Lorraine Isabel B. Cabigon',
    display_name: 'LORRAINE',
    role: 'IT Admin',
    status: 'Active',
  },
  {
    employee_no: '105',
    user_id: 'APG-2026-105',
    full_name: 'Narciso Jose B. Lontoc',
    display_name: 'NARCISO',
    role: 'IT / Marketing Associate',
    status: 'Active',
  },
  {
    employee_no: '107',
    user_id: 'APG-2026-107',
    full_name: 'Margaux Zyann J. Delaog',
    display_name: 'MARGAUX',
    role: 'IT / Marketing Associate',
    status: 'Active',
  },
  {
    employee_no: '108',
    user_id: 'APG-2026-108',
    full_name: 'Raineer C. Rosado',
    display_name: 'RAINEER',
    role: 'IT / Marketing Associate',
    status: 'Active',
  },
  {
    employee_no: '112',
    user_id: 'APG-2026-112',
    full_name: 'John Frederick Ruiz',
    display_name: 'FREDERIK',
    role: 'Marketing Associate',
    status: 'Active',
  },
  {
    employee_no: '113',
    user_id: 'APG-2026-113',
    full_name: 'Ar-Jee Felizarte',
    display_name: 'ARJEE',
    role: 'Marketing Associate',
    status: 'Active',
  },
  {
    employee_no: '114',
    user_id: 'APG-2026-114',
    full_name: 'Noeme P. Diola',
    display_name: 'NOEME',
    role: 'Accounting Associate',
    status: 'Active',
  },
  {
    employee_no: '115',
    user_id: 'APG-2026-115',
    full_name: 'Allaena Nicole E. Vizon',
    display_name: 'ALLAENA',
    role: 'Marketing Associate',
    status: 'Active',
  },
  {
    employee_no: '116',
    user_id: 'APG-2026-116',
    full_name: 'Maricon C. Danao',
    display_name: 'MARICON',
    role: 'Admin Associate',
    status: 'Active',
  },
  {
    employee_no: '117',
    user_id: 'APG-2026-117',
    full_name: 'Jennirille Lhoize S. Cordova',
    display_name: 'LHOIZE',
    role: 'HR Associate',
    status: 'Active',
  },
];

export const ARCHIVED_INTERNS: DemoInternProfile[] = [
  {
    employee_no: '101',
    user_id: 'APG-2026-101',
    full_name: 'Sophia Marie Reyes',
    display_name: 'SOPHIA',
    role: 'Marketing Associate',
    status: 'Archived',
  },
  {
    employee_no: '99',
    user_id: 'APG-2026-99',
    full_name: 'Rafael Miguel Torres',
    display_name: 'RAPHAEL',
    role: 'IT Associate',
    status: 'Archived',
  },
  {
    employee_no: '96',
    user_id: 'APG-2026-96',
    full_name: 'Melanie Joyce Bautista',
    display_name: 'MELANIE',
    role: 'Admin Associate',
    status: 'Archived',
  },
];

export const BASE_TABLE_TASKS: DemoTaskItem[] = [
  {
    id: 'deign-1',
    person: 'DEIGN',
    task: 'Look for listings and inquiries',
    time: '8:30 AM - 12:00 PM',
    listingsCount: 24,
    inquiriesCount: 16,
    isListingRow: true,
    status: 'Completed',
  },
  {
    id: 'deign-2',
    person: 'DEIGN',
    task: 'APG Main Website UI polish & hosting deployment',
    details: [
      '[x] Responsive hero section spacing',
      '[x] Contact form validation checks',
    ],
    time: '1:00 PM - 5:00 PM',
    status: 'Completed',
  },
  {
    id: 'lorraine-1',
    person: 'LORRAINE',
    task: 'Look for listings and inquiries',
    time: '8:30 AM - 12:00 PM',
    listingsCount: 19,
    inquiriesCount: 14,
    isListingRow: true,
    status: 'In progress',
  },
  {
    id: 'narciso-1',
    person: 'NARCISO',
    task: 'Look for listings and inquiries',
    time: '8:30 AM - 12:00 PM',
    listingsCount: 22,
    inquiriesCount: 15,
    isListingRow: true,
    status: 'In progress',
  },
];

export interface SchoolReportRowDemo {
  date: string;
  day: string;
  bullets: string;
  paragraph: string;
}

export const ISHI_SCHOOL_REPORT_ROWS: SchoolReportRowDemo[] = [
  {
    date: 'Nov 23, 2026',
    day: 'Monday',
    bullets:
      '• Look for listings and inquiries (6 Listings, 4 Inquiries)\n• Updated APG Main Website UI layouts in Figma & frontend build\n  - Refined header spacing and property detail cards\n  - Synced commercial lease banner assets',
    paragraph:
      'Started the week by sourcing six property listings and handling four client inquiries, while updating the APG Main Website UI layouts in Figma and frontend code—refining header spacing, property detail cards, and commercial lease banner assets.',
  },
  {
    date: 'Nov 24, 2026',
    day: 'Tuesday',
    bullets:
      '• Look for listings and inquiries (5 Listings, 3 Inquiries)\n• Designed company employee IDs & QR verification badges\n  - Exported high-resolution print sheets for newly onboarded interns',
    paragraph:
      'Logged five new property listings and three client inquiries, alongside designing official company employee IDs and QR verification badges prepared as high-resolution print sheets for newly onboarded interns.',
  },
  {
    date: 'Nov 25, 2026',
    day: 'Wednesday',
    bullets:
      '• Look for listings and inquiries (6 Listings, 4 Inquiries)\n• Updated Alpha Premier Realty commercial space listings & Google Drive albums\n  - Uploaded warehouse photos\n  - Organized property folders',
    paragraph:
      'Contributed six listings and four client inquiries while managing Alpha Premier Realty commercial space listings, organizing property folders, and uploading warehouse photos to Google Drive albums.',
  },
  {
    date: 'Nov 26, 2026',
    day: 'Thursday',
    bullets:
      '• Look for listings and inquiries (5 Listings, 4 Inquiries)\n• Revised 88Prime website portfolio cards and mobile navigation drawer',
    paragraph:
      'Secured five property listings and four client inquiries, and implemented responsive layout revisions on the 88Prime website portfolio cards and mobile navigation drawer.',
  },
  {
    date: 'Nov 27, 2026',
    day: 'Friday',
    bullets:
      '• Look for listings and inquiries (6 Listings, 4 Inquiries)\n• Prepared marketing pubmats for commercial warehouse spaces for lease',
    paragraph:
      'Wrapped up the week with six property listings and four client inquiries while finalizing publication materials for featured commercial warehouse spaces for lease.',
  },
];

export const ISHI_WHOLE_WEEK_SUMMARY =
  'Throughout November 23–27, 2026, sourced a total of 28 property listings and managed 19 client inquiries while executing key IT and marketing deliverables for Alpha Premier Group of Companies. Core accomplishments included updating user interface layouts across the APG Main Website, Alpha Premier Realty portal, and 88Prime website; organizing commercial warehouse photo albums on Google Drive; designing print-ready company employee IDs with QR codes; and producing marketing publication materials.';

export interface TurnoverDemoRow {
  id: string;
  jobTask: string;
  boldPrefix: string;
  restText: string;
  extraLines?: string[];
  turnoverTo: string;
}

export const ISHI_TURNOVER_ROWS: TurnoverDemoRow[] = [
  {
    id: 'tr-1',
    jobTask:
      'Company Websites UI Design & Frontend Updates: Managing and updating Figma prototypes, responsive layouts, and frontend code revisions for the APG Main Website, Alpha Premier Realty, and 88Prime portals.',
    boldPrefix: 'Company Websites UI Design & Frontend Updates:',
    restText:
      ' Managing and updating Figma prototypes, responsive layouts, and frontend code revisions for the APG Main Website, Alpha Premier Realty, and 88Prime portals.',
    extraLines: ['Figma Design Hub: https://figma.com/apg-web-systems'],
    turnoverTo: 'Sir Raphael',
  },
  {
    id: 'tr-2',
    jobTask:
      'Commercial & Office Space Listings Management: Organizing property specifications, verifying floor area measurements, and maintaining structured property photo albums in Google Drive for ongoing web uploads.',
    boldPrefix: 'Commercial & Office Space Listings Management:',
    restText:
      ' Organizing property specifications, verifying floor area measurements, and maintaining structured property photo albums in Google Drive for ongoing web uploads.',
    turnoverTo: "Ma'am Melanie",
  },
  {
    id: 'tr-3',
    jobTask:
      'Company ID Cards, QR Codes & Publication Materials: Designing official employee ID templates, generating scannable QR verification badges, and preparing print-ready marketing publication materials.',
    boldPrefix: 'Company ID Cards, QR Codes & Publication Materials:',
    restText:
      ' Designing official employee ID templates, generating scannable QR verification badges, and preparing print-ready marketing publication materials.',
    turnoverTo: "Ma'am Sophia",
  },
];
