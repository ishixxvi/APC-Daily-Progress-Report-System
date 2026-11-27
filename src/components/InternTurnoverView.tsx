import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  Bold,
  Check,
  ChevronDown,
  ClipboardCheck,
  Download,
  FileText,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import {
  InternProfile,
  InternTurnoverDocument,
  TaskRecord,
  TurnoverRow,
} from '../types';
import {
  DEFAULT_INTERN_DIRECTORY,
  findInternProfile,
  formatInternApgId,
  parseInternApgId,
} from '../data/internDirectory';
import { compileInternTurnover } from '../utils/turnoverCompiler';
import {
  loadInternTurnovers,
  queryTasksByInternHistory,
  saveInternTurnoverAtomic,
} from '../services/storage';

interface InternTurnoverViewProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: TaskRecord[];
  internRoster: string[];
  pastInactiveInterns: string[];
  employeeNumbers: Record<string, string>;
  internDirectory?: InternProfile[];
}

interface TextSegment {
  text: string;
  bold: boolean;
}

function makeUid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Splits a single line containing optional `**bold**` markers into typed runs.
 */
function parseBoldSegments(line: string): TextSegment[] {
  if (!line) return [];
  const segments: TextSegment[] = [];
  const regex = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: line.slice(lastIndex, match.index), bold: false });
    }
    if (match[1]) {
      segments.push({ text: match[1], bold: true });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    segments.push({ text: line.slice(lastIndex), bold: false });
  }
  return segments;
}

/**
 * Strips `**bold**` markers for plain-text measurement / fallback.
 */
function stripBoldMarkup(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, '$1');
}

/**
 * Safely populates a contentEditable element using DOM nodes only (no raw HTML injection).
 */
function hydrateEditableElement(el: HTMLDivElement, value: string): void {
  el.replaceChildren();
  if (!value) return;

  const lines = value.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (idx > 0) {
      el.appendChild(document.createElement('br'));
    }
    const segments = parseBoldSegments(line);
    segments.forEach((seg) => {
      if (seg.bold) {
        const strong = document.createElement('strong');
        strong.textContent = seg.text;
        el.appendChild(strong);
      } else {
        el.appendChild(document.createTextNode(seg.text));
      }
    });
  });
}

/**
 * Serializes a contentEditable element back into clean plain text with `**bold**` markers.
 */
function serializeEditableElement(root: HTMLDivElement): string {
  const plainCheck = (root.textContent || '').replace(/\u200B/g, '');
  if (!plainCheck.trim() && !plainCheck.includes('\n')) {
    return '';
  }

  const lines: TextSegment[][] = [[]];
  const pushLine = () => {
    lines.push([]);
  };
  const pushText = (text: string, bold: boolean) => {
    if (!text) return;
    const current = lines[lines.length - 1];
    const prev = current[current.length - 1];
    if (prev && prev.bold === bold) {
      prev.text += text;
    } else {
      current.push({ text, bold });
    }
  };

  const isSoleBrElement = (el: HTMLElement): boolean =>
    el.childNodes.length === 1 && el.firstChild?.nodeName === 'BR';

  const walk = (node: Node, inBold: boolean, isRoot = false) => {
    const children = Array.from(node.childNodes);
    children.forEach((child, idx) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const cleaned = (child.textContent || '')
          .replace(/\r/g, '')
          .replace(/\u00A0/g, ' ')
          .replace(/\u200B/g, '');
        const parts = cleaned.split('\n');
        parts.forEach((part, pIdx) => {
          if (pIdx > 0) pushLine();
          pushText(part, inBold);
        });
        return;
      }

      if (child.nodeType !== Node.ELEMENT_NODE) return;
      const el = child as HTMLElement;
      const tag = el.tagName;

      if (tag === 'BR') {
        // Ignore a single browser-inserted trailing sentinel <br> at the end of root
        const isTrailingSentinel = isRoot && idx === children.length - 1;
        if (!isTrailingSentinel) {
          pushLine();
        }
        return;
      }

      const isBlock = tag === 'DIV' || tag === 'P' || tag === 'LI';
      const styleWeight = el.style?.fontWeight || '';
      const boldTag =
        tag === 'B' ||
        tag === 'STRONG' ||
        styleWeight === 'bold' ||
        Number(styleWeight) >= 600;

      if (isBlock) {
        const currentLine = lines[lines.length - 1];
        if (currentLine.length > 0 || idx > 0) {
          pushLine();
        }
        if (isSoleBrElement(el)) {
          return;
        }
        walk(el, inBold || boldTag, false);
        return;
      }

      walk(el, inBold || boldTag, false);
    });
  };

  walk(root, false, true);

  return lines
    .map((segs) =>
      segs
        .map((seg) => {
          if (!seg.bold) return seg.text;
          const m = seg.text.match(/^(\s*)([\s\S]*?)(\s*)$/);
          if (!m || !m[2]) return seg.text;
          return `${m[1]}**${m[2]}**${m[3]}`;
        })
        .join('')
    )
    .join('\n');
}

/**
 * Merges any legacy saved `subDetails` into the single clean `jobTask` text box
 * so previously saved turnover drafts migrate seamlessly with zero data loss.
 */
function normalizeRow(row: TurnoverRow): TurnoverRow {
  const filledDetails = (row.subDetails || []).filter(
    (sd) => sd.label.trim() && sd.value.trim()
  );
  if (filledDetails.length === 0) {
    return {
      id: row.id,
      jobTask: row.jobTask || '',
      turnoverTo: row.turnoverTo || '',
    };
  }
  const detailLines = filledDetails.map(
    (sd) => `**${sd.label.trim().replace(/:+$/, '')}:** ${sd.value.trim()}`
  );
  const base = (row.jobTask || '').trim();
  return {
    id: row.id,
    jobTask: base ? `${base}\n\n${detailLines.join('\n')}` : detailLines.join('\n'),
    turnoverTo: row.turnoverTo || '',
  };
}

/**
 * Clean, auto-expanding rich-text box for JOB TASKS cells.
 * - Justified alignment (`text-justify`) with zero scrollbars and no manual resize.
 * - Supports pressing Enter for links, credentials, or notes right inside the cell.
 * - Supports bold formatting via Ctrl/Cmd+B or a quiet `B` button shown only while focused.
 * - Sanitizes pasted input to plain text to keep formatting crisp.
 */
interface RichJobTaskEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

const RichJobTaskEditor: React.FC<RichJobTaskEditorProps> = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const isFocusedRef = useRef<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [isBoldActive, setIsBoldActive] = useState<boolean>(false);

  // Sync external updates (e.g., intern switch or Re-compile) without disrupting cursor while typing
  useLayoutEffect(() => {
    const el = editorRef.current;
    if (!el || isFocusedRef.current) return;
    hydrateEditableElement(el, value);
  }, [value]);

  const refreshBoldState = () => {
    try {
      setIsBoldActive(document.queryCommandState('bold'));
    } catch {
      setIsBoldActive(false);
    }
  };

  const handleInput = () => {
    const el = editorRef.current;
    if (!el) return;
    const serialized = serializeEditableElement(el);
    onChange(serialized);
    refreshBoldState();
  };

  const handleToggleBold = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand('bold', false);
    handleInput();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const plain = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, plain);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      handleToggleBold();
    }
  };

  const isEmpty = !value.trim();

  return (
    <div className="relative">
      {isEmpty && placeholder && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 px-1.5 py-1 text-[13px] sm:text-sm leading-relaxed text-zinc-400"
        >
          {placeholder}
        </div>
      )}

      {isFocused && (
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault(); // Keep current text selection highlighted
            handleToggleBold();
          }}
          title="Bold selected text (Ctrl+B)"
          aria-label="Toggle bold text"
          className={`absolute -top-2.5 -right-1 z-10 inline-flex items-center justify-center w-6 h-6 rounded-md border text-[11px] font-bold shadow-xs transition-colors cursor-pointer ${
            isBoldActive
              ? 'bg-[#121316] text-[#F5DC86] border-[#C9A227]'
              : 'bg-white text-zinc-700 border-zinc-300 hover:bg-[#FAF8F2] hover:border-[#C9A227]'
          }`}
        >
          <Bold className="w-3 h-3 stroke-[2.5]" />
        </button>
      )}

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel}
        onFocus={() => {
          isFocusedRef.current = true;
          setIsFocused(true);
          refreshBoldState();
        }}
        onBlur={() => {
          isFocusedRef.current = false;
          setIsFocused(false);
          const el = editorRef.current;
          if (el) {
            const clean = serializeEditableElement(el);
            onChange(clean);
            hydrateEditableElement(el, clean);
          }
        }}
        onInput={handleInput}
        onKeyUp={refreshBoldState}
        onMouseUp={refreshBoldState}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        className="w-full min-h-[28px] px-1.5 py-1 -mx-1.5 rounded-md text-[13px] sm:text-sm leading-relaxed text-zinc-950 text-justify whitespace-pre-wrap break-words hover:bg-[#FAF8F2] focus:bg-[#FAF8F2] focus:outline-hidden focus:ring-1 focus:ring-[#C9A227] transition-colors"
      />
    </div>
  );
};

/**
 * Auto-expanding centered textarea for the TURNOVER recipient column.
 */
interface CenteredAutoGrowProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

const CenteredAutoGrow: React.FC<CenteredAutoGrowProps> = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
}) => {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  const syncHeight = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  useLayoutEffect(() => {
    syncHeight();
  }, [value]);

  useEffect(() => {
    const handleResize = () => syncHeight();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      aria-label={ariaLabel}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onInput={syncHeight}
      className="w-full overflow-hidden resize-none bg-transparent text-center text-[13px] sm:text-sm font-medium leading-relaxed text-zinc-950 rounded-md px-2 py-1 hover:bg-[#FAF8F2] focus:bg-[#FAF8F2] focus:outline-hidden focus:ring-1 focus:ring-[#C9A227] placeholder:text-zinc-400 print:placeholder:text-transparent transition-colors"
    />
  );
};

function formatSavedTimestamp(iso: string): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function sanitizeFilePart(name: string): string {
  return (name || 'INTERN')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, ' ');
}

function buildInternFilePrefix(
  internKey: string,
  employeeNumbers: Record<string, string>,
  internDirectory: InternProfile[] = DEFAULT_INTERN_DIRECTORY
): string {
  const profile = findInternProfile(internDirectory, internKey);
  const displayName = (profile?.display_name || internKey || 'INTERN').trim().toUpperCase();
  const rawEmpNo =
    profile?.employee_no ||
    employeeNumbers[displayName] ||
    employeeNumbers[internKey.trim().toUpperCase()] ||
    '';
  const empNo = rawEmpNo.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  const safeName = sanitizeFilePart(displayName).toUpperCase();
  return empNo ? `${empNo}-${safeName}` : safeName;
}

/**
 * Computes exact wrapped visual lines for a rich-text (`**bold**`-aware) paragraph block
 * inside a jsPDF table cell so BOTH cell height calculation (for strict page breaks) and
 * justified rendering share the exact same layout metrics.
 */
interface PdfWordToken {
  text: string;
  bold: boolean;
  width: number;
}

interface PdfVisualLine {
  tokens: PdfWordToken[];
  isLastInParagraph: boolean;
  isBlank: boolean;
}

function layoutJustifiedRichLines(
  doc: jsPDF,
  rawText: string,
  maxW: number,
  fontSize: number
): PdfVisualLine[] {
  doc.setFontSize(fontSize);
  doc.setFont('helvetica', 'normal');
  const baseSpaceW = doc.getTextWidth(' ');

  const paragraphs = (rawText || '').split(/\r?\n/);
  const visualLines: PdfVisualLine[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      visualLines.push({ tokens: [], isLastInParagraph: true, isBlank: true });
      continue;
    }

    const segments = parseBoldSegments(para);
    const words: PdfWordToken[] = [];

    for (const seg of segments) {
      doc.setFont('helvetica', seg.bold ? 'bold' : 'normal');
      const rawWords = seg.text.split(/\s+/).filter(Boolean);
      for (const w of rawWords) {
        const wWidth = doc.getTextWidth(w);
        if (wWidth <= maxW) {
          words.push({ text: w, bold: seg.bold, width: wWidth });
        } else {
          const chunks = doc.splitTextToSize(w, maxW) as string[];
          for (const chunk of chunks) {
            words.push({ text: chunk, bold: seg.bold, width: doc.getTextWidth(chunk) });
          }
        }
      }
    }

    const wrappedPara: PdfWordToken[][] = [];
    let currentLine: PdfWordToken[] = [];
    let currentWidth = 0;

    for (const token of words) {
      const needed = currentLine.length === 0 ? token.width : baseSpaceW + token.width;
      if (currentLine.length > 0 && currentWidth + needed > maxW) {
        wrappedPara.push(currentLine);
        currentLine = [token];
        currentWidth = token.width;
      } else {
        currentLine.push(token);
        currentWidth += needed;
      }
    }
    if (currentLine.length > 0) {
      wrappedPara.push(currentLine);
    }

    wrappedPara.forEach((tokens, idx) => {
      visualLines.push({
        tokens,
        isLastInParagraph: idx === wrappedPara.length - 1,
        isBlank: false,
      });
    });
  }

  return visualLines;
}

function drawJustifiedRichLinesInPdf(
  doc: jsPDF,
  visualLines: PdfVisualLine[],
  x: number,
  y: number,
  maxW: number,
  fontSize: number,
  lineHeight: number
): void {
  doc.setFontSize(fontSize);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');
  const baseSpaceW = doc.getTextWidth(' ');

  let cursorY = y + fontSize * 0.78;

  for (const line of visualLines) {
    if (line.isBlank || line.tokens.length === 0) {
      cursorY += lineHeight;
      continue;
    }

    const totalWordWidth = line.tokens.reduce((sum, t) => sum + t.width, 0);
    const gaps = line.tokens.length - 1;
    const shouldJustify = !line.isLastInParagraph && gaps > 0;
    const gapWidth = shouldJustify
      ? Math.min(baseSpaceW * 3.2, (maxW - totalWordWidth) / gaps)
      : baseSpaceW;

    let cursorX = x;
    line.tokens.forEach((token, tIdx) => {
      doc.setFont('helvetica', token.bold ? 'bold' : 'normal');
      doc.text(token.text, cursorX, cursorY);
      cursorX += token.width + (tIdx < gaps ? gapWidth : 0);
    });
    cursorY += lineHeight;
  }
}

export const InternTurnoverView: React.FC<InternTurnoverViewProps> = ({
  isOpen,
  onClose,
  tasks,
  internRoster,
  pastInactiveInterns,
  employeeNumbers,
  internDirectory = DEFAULT_INTERN_DIRECTORY,
}) => {
  const activeInterns = useMemo(
    () =>
      Array.from(new Set(internRoster.map((n) => n.trim().toUpperCase()).filter(Boolean))).sort(
        (a, b) => a.localeCompare(b)
      ),
    [internRoster]
  );

  const archivedInterns = useMemo(() => {
    const activeSet = new Set(activeInterns);
    return Array.from(
      new Set(
        pastInactiveInterns
          .map((n) => n.trim().toUpperCase())
          .filter((n) => n && n !== 'GROUP TASK' && !activeSet.has(n))
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [activeInterns, pastInactiveInterns]);

  const [savedTurnovers, setSavedTurnovers] = useState<Record<string, InternTurnoverDocument>>(
    () => loadInternTurnovers()
  );

  const [selectedIntern, setSelectedIntern] = useState<string>(
    () => activeInterns[0] || ''
  );
  const [isInternDropdownOpen, setIsInternDropdownOpen] = useState<boolean>(false);
  const [internSearchQuery, setInternSearchQuery] = useState<string>('');
  const [isTypingInternSearch, setIsTypingInternSearch] = useState<boolean>(false);
  const internDropdownRef = useRef<HTMLDivElement | null>(null);
  const internInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isInternDropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        internDropdownRef.current &&
        !internDropdownRef.current.contains(e.target as Node)
      ) {
        setIsInternDropdownOpen(false);
        setIsTypingInternSearch(false);
        setInternSearchQuery('');
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsInternDropdownOpen(false);
        setIsTypingInternSearch(false);
        setInternSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isInternDropdownOpen]);

  const filteredActiveInterns = useMemo(() => {
    const q = isTypingInternSearch ? internSearchQuery.trim().toLowerCase() : '';
    if (!q) return activeInterns;
    return activeInterns.filter((name) => {
      const profile = findInternProfile(internDirectory, name);
      const empNo = (profile?.employee_no || employeeNumbers[name] || '').toLowerCase();
      const formattedId = profile ? parseInternApgId(profile).formattedId.toLowerCase() : '';
      const fullName = (profile?.full_name || '').toLowerCase();
      return (
        name.toLowerCase().includes(q) ||
        fullName.includes(q) ||
        empNo.includes(q) ||
        formattedId.includes(q)
      );
    });
  }, [activeInterns, internDirectory, employeeNumbers, internSearchQuery, isTypingInternSearch]);

  const selectedProfile = useMemo(
    () => (selectedIntern ? findInternProfile(internDirectory, selectedIntern) : undefined),
    [internDirectory, selectedIntern]
  );

  const findSavedTurnoverForIntern = (
    map: Record<string, InternTurnoverDocument>,
    internKey: string
  ): InternTurnoverDocument | undefined => {
    const clean = internKey.trim().toUpperCase();
    if (map[clean]) return map[clean];
    const profile = findInternProfile(internDirectory, clean);
    if (profile) {
      if (map[profile.display_name.trim().toUpperCase()]) {
        return map[profile.display_name.trim().toUpperCase()];
      }
      if (map[profile.employee_no.trim().toUpperCase()]) {
        return map[profile.employee_no.trim().toUpperCase()];
      }
      const byEmpNo = Object.values(map).find(
        (doc) =>
          doc.employeeNo &&
          doc.employeeNo.trim().toUpperCase() === profile.employee_no.trim().toUpperCase()
      );
      if (byEmpNo) return byEmpNo;
    }
    return undefined;
  };

  // Current editable working document for the selected intern
  const [fullName, setFullName] = useState<string>('');
  const [role, setRole] = useState<string>('');
  const [rows, setRows] = useState<TurnoverRow[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [confirmRecompile, setConfirmRecompile] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<'docx' | 'pdf' | null>(null);

  // Close modal on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // On-demand query: fetch only the currently selected intern's historical logs (filtered by employeeNo) when Intern Turnover is open
  const compiledMeta = useMemo(() => {
    if (!isOpen || !selectedIntern) return null;
    const internLogs = queryTasksByInternHistory(
      selectedProfile?.employee_no,
      selectedProfile?.display_name || selectedIntern
    );
    const sourceLogs = internLogs.length > 0 ? internLogs : tasks;
    return compileInternTurnover(selectedIntern, sourceLogs, internDirectory);
  }, [isOpen, selectedIntern, selectedProfile, tasks, internDirectory]);

  // Sync storage on open and load saved draft (or auto-compiled rows) for the selected intern
  useEffect(() => {
    if (!isOpen) return;

    const latestSaved = loadInternTurnovers();
    setSavedTurnovers(latestSaved);

    const validIntern =
      selectedIntern && activeInterns.includes(selectedIntern)
        ? selectedIntern
        : activeInterns[0] || '';

    if (validIntern !== selectedIntern) {
      setSelectedIntern(validIntern);
      return;
    }

    if (!validIntern) {
      setFullName('');
      setRole('');
      setRows([]);
      setHasUnsavedChanges(false);
      return;
    }

    const profile = findInternProfile(internDirectory, validIntern);
    const saved = findSavedTurnoverForIntern(latestSaved, validIntern);
    if (saved) {
      const upperSavedName = saved.fullName.trim().toUpperCase();
      const isOutdatedCanonicalName =
        upperSavedName === validIntern.trim().toUpperCase() ||
        [
          'KIZZIAH ISHI DE GUERTO',
          'LORRAINE ISABEL CABIGON',
          'NARCISO LONTOC',
          'MARGAUX ZYANN DELAOG',
        ].includes(upperSavedName);
      setFullName(
        isOutdatedCanonicalName && profile?.full_name
          ? profile.full_name
          : saved.fullName || profile?.full_name || validIntern
      );
      setRole(saved.role || profile?.role || compiledMeta?.role || 'Intern Associate');
      setRows(saved.rows.map(normalizeRow));
      setHasUnsavedChanges(false);
    } else if (compiledMeta) {
      setFullName(profile?.full_name || compiledMeta.fullName);
      setRole(profile?.role || compiledMeta.role);
      setRows(compiledMeta.rows);
      setHasUnsavedChanges(false);
    }
    setConfirmRecompile(false);
    setIsInternDropdownOpen(false);
    setIsTypingInternSearch(false);
    setInternSearchQuery('');
    setSaveFeedback(null);
  }, [selectedIntern, isOpen, internDirectory]);

  const activeSavedDoc = selectedIntern
    ? findSavedTurnoverForIntern(savedTurnovers, selectedIntern)
    : undefined;

  const markDirty = () => {
    setHasUnsavedChanges(true);
    setSaveFeedback(null);
  };

  // Row mutations
  const handleUpdateJobTask = (rowId: string, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, jobTask: value } : r)));
    markDirty();
  };

  const handleUpdateTurnoverTo = (rowId: string, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, turnoverTo: value } : r)));
    markDirty();
  };

  const handleAddRow = () => {
    const newRow: TurnoverRow = {
      id: makeUid('tr'),
      jobTask: '',
      turnoverTo: '',
    };
    setRows((prev) => [...prev, newRow]);
    markDirty();
  };

  const handleDeleteRow = (rowId: string) => {
    setRows((prev) => prev.filter((r) => r.id !== rowId));
    markDirty();
  };

  // Persist customized turnover per-intern (keyed by employeeNo) so concurrent saves never overwrite each other
  const handleSaveTurnover = () => {
    if (!selectedIntern) return;
    const cleanRows: TurnoverRow[] = rows.map((r) => ({
      id: r.id,
      jobTask: r.jobTask,
      turnoverTo: r.turnoverTo,
    }));
    const empKey =
      selectedProfile?.employee_no || employeeNumbers[selectedIntern] || undefined;
    const doc: InternTurnoverDocument = {
      internKey: selectedIntern,
      employeeNo: empKey,
      fullName: fullName.trim() || selectedProfile?.full_name || selectedIntern,
      role: role.trim() || selectedProfile?.role || 'Intern Associate',
      rows: cleanRows,
      updatedAt: new Date().toISOString(),
      isSavedDraft: true,
    };
    const nextMap = {
      ...savedTurnovers,
      [selectedIntern]: doc,
      ...(empKey ? { [empKey.trim().toUpperCase()]: doc } : {}),
    };
    setSavedTurnovers(nextMap);
    const savedOk = saveInternTurnoverAtomic(doc, internDirectory);
    if (savedOk) {
      setHasUnsavedChanges(false);
      setSaveFeedback('Turnover saved');
      window.setTimeout(() => setSaveFeedback(null), 2600);
    } else {
      setSaveFeedback('Unable to save to browser storage');
    }
  };

  // Re-compile fresh from on-demand historical logs for this intern
  const handleRecompileFromLogs = () => {
    if (!selectedIntern) return;
    const internLogs = queryTasksByInternHistory(
      selectedProfile?.employee_no,
      selectedProfile?.display_name || selectedIntern
    );
    const sourceLogs = internLogs.length > 0 ? internLogs : tasks;
    const fresh = compileInternTurnover(selectedIntern, sourceLogs, internDirectory);
    setFullName(selectedProfile?.full_name || fresh.fullName);
    setRole(selectedProfile?.role || fresh.role);
    setRows(fresh.rows);
    setHasUnsavedChanges(true);
    setConfirmRecompile(false);
    setSaveFeedback('Re-compiled from historical logs — click Save Turnover to store');
  };

  // Export clean formal 2-column Word Document (.docx)
  // Left column: Justified with bold support | Right column: Horizontally & vertically centered
  const handleDownloadDocx = async () => {
    if (!selectedIntern) return;
    setIsExporting('docx');

    try {
      const displayName = (fullName || selectedIntern).trim();
      const displayRole = (role || 'Intern Associate').trim();

      const blackBorder = {
        style: BorderStyle.SINGLE,
        size: 8,
        color: '000000',
      };
      const cellBorders = {
        top: blackBorder,
        bottom: blackBorder,
        left: blackBorder,
        right: blackBorder,
      };
      const cellMargins = { top: 150, bottom: 150, left: 200, right: 200 };

      // Single Page-1 Top Title Box (Bold Name + Bold Role — NOT repeated on Page 2+)
      const headerTitleTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: 100, type: WidthType.PERCENTAGE },
                borders: {
                  top: blackBorder,
                  left: blackBorder,
                  right: blackBorder,
                  bottom: blackBorder,
                },
                margins: { top: 180, bottom: 180, left: 200, right: 200 },
                shading: { fill: 'FBF8EE', type: ShadingType.CLEAR },
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 60 },
                    children: [
                      new TextRun({
                        text: displayName,
                        bold: true,
                        size: 28,
                        font: 'Calibri',
                        color: '000000',
                      }),
                    ],
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 0 },
                    children: [
                      new TextRun({
                        text: displayRole,
                        bold: true,
                        size: 22,
                        font: 'Calibri',
                        color: '111111',
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      });

      // Row 2: 2-Column Header (50% JOB TASKS | 50% TURNOVER)
      const columnHeaderRow = new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: cellBorders,
            margins: cellMargins,
            shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'JOB TASKS',
                    bold: true,
                    size: 22,
                    font: 'Calibri',
                    color: '000000',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: cellBorders,
            margins: cellMargins,
            shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'TURNOVER',
                    bold: true,
                    size: 22,
                    font: 'Calibri',
                    color: '000000',
                  }),
                ],
              }),
            ],
          }),
        ],
      });

      // Body rows
      const dataRows = rows.map((row) => {
        const rawLines = (row.jobTask || '').split(/\r?\n/);
        const leftParagraphs: Paragraph[] = rawLines.map((line, idx) => {
          const segments = parseBoldSegments(line);
          const trimmedPlain = stripBoldMarkup(line).trim();
          const isBareUrl = /^https?:\/\/\S+$/i.test(trimmedPlain);

          return new Paragraph({
            alignment: isBareUrl ? AlignmentType.LEFT : AlignmentType.JUSTIFIED,
            spacing: {
              after: idx === rawLines.length - 1 ? 0 : 60,
              line: 276,
            },
            children:
              segments.length > 0
                ? segments.map(
                    (seg) =>
                      new TextRun({
                        text: seg.text,
                        bold: seg.bold,
                        size: 21,
                        font: 'Calibri',
                        color: '000000',
                      })
                  )
                : [new TextRun({ text: '', size: 21, font: 'Calibri' })],
          });
        });

        if (leftParagraphs.length === 0) {
          leftParagraphs.push(
            new Paragraph({ alignment: AlignmentType.JUSTIFIED, text: '' })
          );
        }

        // Right column: Horizontally & vertically centered (never exports placeholder)
        const rightLines = (row.turnoverTo || '').trim()
          ? row.turnoverTo.trim().split(/\r?\n/)
          : [''];
        const rightParagraphs = rightLines.map(
          (line, idx) =>
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: idx === rightLines.length - 1 ? 0 : 40, line: 276 },
              children: [
                new TextRun({
                  text: line,
                  size: 21,
                  font: 'Calibri',
                  color: '000000',
                }),
              ],
            })
        );

        return new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: cellBorders,
              margins: cellMargins,
              verticalAlign: VerticalAlign.TOP,
              children: leftParagraphs,
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: cellBorders,
              margins: cellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: rightParagraphs,
            }),
          ],
        });
      });

      const wordDoc = new Document({
        sections: [
          {
            properties: {
              page: {
                margin: { top: 900, right: 900, bottom: 900, left: 900 },
              },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: 'ALPHA PREMIER GROUP OF COMPANIES',
                    bold: true,
                    size: 22,
                    font: 'Calibri',
                    color: '8A650C',
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 220 },
                children: [
                  new TextRun({
                    text: 'INTERN TURNOVER DOCUMENT',
                    bold: true,
                    size: 26,
                    font: 'Calibri',
                    color: '000000',
                  }),
                ],
              }),
              headerTitleTable,
              new Paragraph({
                spacing: { before: 0, after: 0, line: 20 },
                children: [new TextRun({ text: '', size: 2 })],
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [columnHeaderRow, ...dataRows],
              }),
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(wordDoc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const filePrefix = buildInternFilePrefix(selectedIntern, employeeNumbers, internDirectory);
      const docxFilename = `${filePrefix}-Turnover.docx`;
      a.href = url;
      a.download = docxFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setSaveFeedback(`Downloaded ${docxFilename}`);
      window.setTimeout(() => setSaveFeedback(null), 2600);
    } finally {
      setIsExporting(null);
    }
  };

  // Export crisp Printable PDF (.pdf)
  // - Merged [Intern Name] & [Role] rendered ONCE on Page 1 only
  // - Repeats ONLY JOB TASKS | TURNOVER header on Page 2+
  // - Strict rowPageBreak: 'avoid' + exact precomputed heights prevent mid-row cuts & border overflow
  const handleDownloadPdf = () => {
    if (!selectedIntern) return;
    setIsExporting('pdf');

    try {
      const displayName = (fullName || selectedIntern).trim();
      const displayRole = (role || 'Intern Associate').trim();

      const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const marginX = 42;
      const tableWidth = pageWidth - marginX * 2;
      const colWidth = tableWidth / 2;

      // Top company heading (Page 1 only)
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(138, 101, 12);
      doc.text('ALPHA PREMIER GROUP OF COMPANIES', pageWidth / 2, 40, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(0, 0, 0);
      doc.text('INTERN TURNOVER DOCUMENT', pageWidth / 2, 58, { align: 'center' });

      // Single Page-1 Merged [Intern Name] & [Role] Title Box (NOT inside repeating thead)
      const titleBoxY = 72;
      const titleBoxHeight = 46;
      doc.setFillColor(251, 248, 238);
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.75);
      doc.rect(marginX, titleBoxY, tableWidth, titleBoxHeight, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.setTextColor(0, 0, 0);
      doc.text(displayName, pageWidth / 2, titleBoxY + 19, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(35, 35, 35);
      doc.text(displayRole, pageWidth / 2, titleBoxY + 35, { align: 'center' });

      // Pre-compute exact visual wrapped lines & pixel-accurate row heights for every task
      const padX = 11;
      const padTop = 10;
      const padBottom = 11;
      const bodyFontSize = 9.5;
      const bodyLineHeight = 13;
      const textMaxW = colWidth - padX * 2;

      const precomputedLayouts = rows.map((row) => {
        const rawTask = (row.jobTask || '').trim();
        const visualLines = rawTask
          ? layoutJustifiedRichLines(doc, rawTask, textMaxW, bodyFontSize)
          : [];
        const lineCount = Math.max(1, visualLines.length);
        const exactHeight = padTop + lineCount * bodyLineHeight + padBottom;
        return { visualLines, exactHeight };
      });

      const tableBody = rows.map((row) => [
        '', // Drawn manually from precomputedLayouts with exact justified rich-text metrics
        (row.turnoverTo || '').trim(),
      ]);

      autoTable(doc, {
        startY: titleBoxY + titleBoxHeight,
        margin: { left: marginX, right: marginX, top: 44, bottom: 44 },
        theme: 'grid',
        showHead: 'everyPage',
        rowPageBreak: 'avoid',
        styles: {
          font: 'helvetica',
          fontSize: bodyFontSize,
          cellPadding: { top: padTop, right: padX, bottom: padBottom, left: padX },
          lineColor: [0, 0, 0],
          lineWidth: 0.75,
          textColor: [0, 0, 0],
          valign: 'top',
          overflow: 'linebreak',
        },
        head: [
          [
            {
              content: 'JOB TASKS',
              styles: {
                halign: 'center',
                valign: 'middle',
                fontStyle: 'bold',
                fontSize: 10,
                fillColor: [243, 244, 246],
                textColor: [0, 0, 0],
                cellPadding: { top: 8, right: 10, bottom: 8, left: 10 },
              },
            },
            {
              content: 'TURNOVER',
              styles: {
                halign: 'center',
                valign: 'middle',
                fontStyle: 'bold',
                fontSize: 10,
                fillColor: [243, 244, 246],
                textColor: [0, 0, 0],
                cellPadding: { top: 8, right: 10, bottom: 8, left: 10 },
              },
            },
          ],
        ],
        body: tableBody,
        columnStyles: {
          0: { cellWidth: colWidth, valign: 'top' },
          1: { cellWidth: colWidth, halign: 'center', valign: 'middle' },
        },
        didParseCell: (data) => {
          if (data.section === 'body' && data.column.index === 0) {
            const layout = precomputedLayouts[data.row.index];
            if (layout) {
              data.cell.styles.minCellHeight = layout.exactHeight;
            }
          }
        },
        didDrawCell: (data) => {
          if (data.section === 'body' && data.column.index === 0) {
            const layout = precomputedLayouts[data.row.index];
            if (!layout || layout.visualLines.length === 0) return;
            drawJustifiedRichLinesInPdf(
              doc,
              layout.visualLines,
              data.cell.x + padX,
              data.cell.y + padTop,
              data.cell.width - padX * 2,
              bodyFontSize,
              bodyLineHeight
            );
          }
        },
      });

      const filePrefix = buildInternFilePrefix(selectedIntern, employeeNumbers, internDirectory);
      const pdfFilename = `${filePrefix}-Turnover.pdf`;
      doc.save(pdfFilename);
      setSaveFeedback(`Downloaded ${pdfFilename}`);
      window.setTimeout(() => setSaveFeedback(null), 2600);
    } finally {
      setIsExporting(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="intern-turnover-modal-title"
    >
      <div className="rounded-[18px] border border-[#D8C17E] bg-[#E7E9ED] p-[3px] shadow-2xl max-w-5xl w-full text-zinc-900">
        <div className="bg-white rounded-[14px] overflow-hidden flex flex-col max-h-[94dvh] sm:max-h-[88vh]">
          {/* Gold Top Hairline */}
          <div className="h-[3px] w-full bg-gradient-to-r from-[#8A640D] via-[#F7E297] to-[#8A640D] shrink-0" />

          {/* Modal Header Bar (Matching Weekly School Report & Download Report Modal) */}
          <div className="px-3.5 sm:px-5 py-3 sm:py-3.5 bg-obsidian-luxury border-b-2 border-[#D4AF37] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#F7E192] to-[#C29720] text-zinc-950 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-4 h-4 stroke-[2.25]" />
              </div>
              <span
                id="intern-turnover-modal-title"
                className="font-display font-bold text-xs tracking-wider text-[#F5DC86] uppercase truncate"
              >
                INTERN TURNOVER DOCUMENT
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-zinc-400 hover:text-white cursor-pointer transition-colors shrink-0 ml-2"
              title="Close"
              aria-label="Close Intern Turnover Document modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-3 sm:p-5 flex flex-col gap-2.5 sm:gap-3 text-xs overflow-hidden flex-1">
            {/* Sub-Header Controls Bar (Matching Weekly School Report) */}
            <div className="relative z-20 bg-[#FAF8F2] border border-[#E5DAB8] rounded-xl p-2.5 sm:p-3 flex flex-col md:flex-row md:flex-wrap items-stretch md:items-end justify-between gap-2.5 sm:gap-3 shrink-0">
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-end gap-2 sm:gap-2.5 flex-1 min-w-0">
                {/* Intern Name Selector (Searchable & Browseable Active Interns Dropdown) */}
                <div
                  ref={internDropdownRef}
                  className="relative w-full sm:flex-1 sm:min-w-[210px] sm:max-w-xs space-y-1"
                >
                  <label
                    htmlFor="modal-turnover-intern"
                    className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600"
                  >
                    Intern Name
                  </label>
                  <div className="relative flex items-center">
                    <input
                      ref={internInputRef}
                      id="modal-turnover-intern"
                      type="text"
                      autoComplete="off"
                      value={isTypingInternSearch ? internSearchQuery : selectedIntern}
                      onFocus={() => setIsInternDropdownOpen(true)}
                      onClick={() => setIsInternDropdownOpen(true)}
                      onChange={(e) => {
                        setIsTypingInternSearch(true);
                        setInternSearchQuery(e.target.value);
                        setIsInternDropdownOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (filteredActiveInterns.length > 0) {
                            const chosen = filteredActiveInterns[0];
                            setSelectedIntern(chosen);
                            setIsInternDropdownOpen(false);
                            setIsTypingInternSearch(false);
                            setInternSearchQuery('');
                            internInputRef.current?.blur();
                          }
                        }
                      }}
                      placeholder="Select intern or type name / Emp. No...."
                      className={`w-full pl-3 pr-14 py-1.5 rounded-lg border bg-white text-xs font-bold uppercase text-zinc-950 placeholder:normal-case placeholder:font-medium placeholder:text-zinc-400 focus:outline-hidden transition-colors ${
                        isInternDropdownOpen
                          ? 'border-[#C9A227] ring-2 ring-[#C9A227]/20'
                          : 'border-zinc-300 hover:border-[#C9A227]'
                      }`}
                    />
                    <div className="absolute right-1.5 flex items-center gap-0.5">
                      {(isTypingInternSearch ? internSearchQuery : selectedIntern) && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsTypingInternSearch(true);
                            setInternSearchQuery('');
                            setIsInternDropdownOpen(true);
                            internInputRef.current?.focus();
                          }}
                          className="p-1 text-zinc-400 hover:text-zinc-800 rounded-md transition-colors cursor-pointer"
                          title="Clear to search another intern"
                          aria-label="Clear intern search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setIsInternDropdownOpen((prev) => {
                            const next = !prev;
                            if (!next) {
                              setIsTypingInternSearch(false);
                              setInternSearchQuery('');
                            }
                            return next;
                          });
                        }}
                        className="p-1 text-zinc-500 hover:text-[#8A650C] rounded-md transition-colors cursor-pointer"
                        title="Browse active interns"
                        aria-label="Toggle active interns dropdown"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 ${
                            isInternDropdownOpen ? 'rotate-180 text-[#8A650C]' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {isInternDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-xl border border-[#D8C17E] bg-white shadow-[0_14px_34px_rgba(15,23,42,0.16)] overflow-hidden">
                      <div className="px-3 py-1.5 bg-[#FAF8F2] border-b border-[#EFE6CA] flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        <span>Active Interns ({filteredActiveInterns.length})</span>
                        <span>Click or press Enter</span>
                      </div>
                      <div className="max-h-56 overflow-y-auto p-1.5 space-y-1">
                        {filteredActiveInterns.length > 0 ? (
                          filteredActiveInterns.map((name) => {
                            const profile = findInternProfile(internDirectory, name);
                            const empNo = (
                              profile?.employee_no ||
                              employeeNumbers[name] ||
                              ''
                            ).trim();
                            const formattedEmp = empNo
                              ? formatInternApgId(parseInternApgId(profile).year, empNo)
                              : '';
                            const isSaved = Boolean(
                              findSavedTurnoverForIntern(savedTurnovers, name)
                            );
                            const isCurrent = name === selectedIntern;

                            return (
                              <button
                                key={name}
                                type="button"
                                onClick={() => {
                                  setSelectedIntern(name);
                                  setIsInternDropdownOpen(false);
                                  setIsTypingInternSearch(false);
                                  setInternSearchQuery('');
                                }}
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                                  isCurrent
                                    ? 'bg-[#FFFBEA] border border-[#D9C27C] text-zinc-950 font-bold'
                                    : 'hover:bg-[#FAF8F2] text-zinc-800 border border-transparent'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold uppercase text-zinc-950 truncate">
                                      {name}
                                    </span>
                                    {isSaved && (
                                      <span className="px-1.5 py-0.2 rounded bg-emerald-50 border border-emerald-200 text-[9px] font-bold text-emerald-700 uppercase shrink-0">
                                        Saved
                                      </span>
                                    )}
                                  </div>
                                  {profile?.full_name && (
                                    <div className="text-[10px] text-zinc-500 font-normal truncate">
                                      {profile.full_name}
                                    </div>
                                  )}
                                </div>
                                {formattedEmp && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#FAF8F2] border border-[#E5DAB8] font-mono font-bold text-[10px] text-[#8A650C] shrink-0">
                                    {formattedEmp}
                                  </span>
                                )}
                              </button>
                            );
                          })
                        ) : (
                          <div className="py-6 px-3 text-center text-xs text-zinc-500">
                            No active intern matches &ldquo;{internSearchQuery}&rdquo;.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Gold Re-compile from Logs Button (with inline confirmation if edits/draft exist) */}
                <div className="flex items-center gap-2 shrink-0">
                  {confirmRecompile ? (
                    <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-start gap-2 px-2.5 py-1.5 sm:py-1 rounded-lg bg-white border border-[#D9C27C]">
                      <span className="text-[11px] text-zinc-700 font-semibold">
                        Reset edits from logs?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleRecompileFromLogs}
                          className="px-2.5 py-1 text-[11px] font-bold text-[#F2D379] bg-[#121316] hover:bg-zinc-800 rounded-md cursor-pointer transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRecompile(false)}
                          className="px-2 py-1 text-[11px] font-semibold text-zinc-600 hover:text-zinc-950 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeSavedDoc || hasUnsavedChanges) {
                          setConfirmRecompile(true);
                        } else {
                          handleRecompileFromLogs();
                        }
                      }}
                      disabled={!selectedIntern}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-gradient-to-b from-[#E2C267] via-[#CCA43B] to-[#B5891C] hover:brightness-105 disabled:opacity-45 text-zinc-950 rounded-lg transition-all shadow-xs ring-1 ring-[#B5891C]/40 whitespace-nowrap cursor-pointer"
                      title="Re-scan all daily progress logs and rebuild major handover responsibilities"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-zinc-950 shrink-0 stroke-[2.25]" />
                      <span>Re-compile from Logs</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Subtle Status Info (Date Range, Logs Scanned, Saved / Unsaved Indicator) */}
              {compiledMeta && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-600 tabular-nums pb-0.5">
                  <span className="font-semibold text-zinc-800">{compiledMeta.dateRangeLabel}</span>
                  <span className="text-zinc-300" aria-hidden="true">
                    •
                  </span>
                  <span>{compiledMeta.totalLogsScanned} logs scanned</span>
                  <span className="text-zinc-300" aria-hidden="true">
                    •
                  </span>
                  {hasUnsavedChanges ? (
                    <span className="font-bold text-[#8A650C]">Unsaved changes</span>
                  ) : activeSavedDoc ? (
                    <span className="font-semibold text-emerald-700">
                      Saved {formatSavedTimestamp(activeSavedDoc.updatedAt)}
                    </span>
                  ) : (
                    <span className="text-zinc-500">Auto-compiled</span>
                  )}
                </div>
              )}
            </div>

            {/* Confirmation / Action Feedback Strip */}
            {saveFeedback && (
              <div className="bg-emerald-50 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-lg text-center font-semibold shrink-0">
                ✓ {saveFeedback}
              </div>
            )}

            {/* Scrollable Clean 2-Column Document Body */}
            <div className="border border-zinc-200 rounded-xl overflow-hidden flex-1 flex flex-col min-h-[180px] bg-white">
              <div className="overflow-y-auto overflow-x-auto flex-1 p-3 sm:p-6">
                {selectedIntern ? (
                  <div className="space-y-3.5">
                    {/* Clean Formal Black-Bordered Handover Sheet */}
                    <div>
                      {/* Single Top Title Block (Outside <thead> so it never repeats on Page 2+) */}
                      <div className="border-2 border-b-0 border-zinc-950 bg-[#FBF8EE] px-3 sm:px-4 py-2.5 sm:py-3 text-center">
                        <div className="space-y-0.5 max-w-xl mx-auto">
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              markDirty();
                            }}
                            placeholder="Intern's Full Name"
                            aria-label="Intern's Full Name"
                            className="w-full text-center font-display text-sm sm:text-lg font-bold text-zinc-950 bg-transparent rounded-md px-2 py-0.5 hover:bg-white/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#C9A227]/40 transition-colors"
                          />
                          <input
                            type="text"
                            value={role}
                            onChange={(e) => {
                              setRole(e.target.value);
                              markDirty();
                            }}
                            placeholder="Intern's Role / Position (e.g., IT / Marketing Associate)"
                            aria-label="Intern's Role or Position"
                            className="w-full text-center text-xs sm:text-sm font-bold text-zinc-800 bg-transparent rounded-md px-2 py-0.5 hover:bg-white/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#C9A227]/40 transition-colors"
                          />
                        </div>
                      </div>

                      {/* Mobile Stacked Formal Handover Sheet (< sm) */}
                      <div className="sm:hidden border-2 border-zinc-950 divide-y-2 divide-zinc-950 bg-white">
                        {rows.length > 0 ? (
                          rows.map((row, rowIndex) => (
                            <div key={`m-tr-${row.id}`} className="bg-white">
                              <div className="px-3 py-1.5 bg-zinc-100 border-b border-zinc-950 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold tracking-wider uppercase text-zinc-950">
                                  JOB TASK #{rowIndex + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRow(row.id)}
                                  className="print:hidden p-1 rounded-md text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                  title="Delete row"
                                  aria-label={`Delete row ${rowIndex + 1}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="px-3.5 py-3">
                                <RichJobTaskEditor
                                  value={row.jobTask}
                                  onChange={(val) => handleUpdateJobTask(row.id, val)}
                                  placeholder="Describe responsibility, or press Enter to add links or notes..."
                                  ariaLabel={`Job task ${rowIndex + 1}`}
                                />
                              </div>
                              <div className="px-3.5 py-2 bg-[#FAF8F2] border-t border-zinc-300 flex items-center gap-2">
                                <span className="text-[10px] font-bold tracking-wider uppercase text-zinc-700 shrink-0">
                                  TURNOVER:
                                </span>
                                <div className="flex-1 min-w-0">
                                  <CenteredAutoGrow
                                    value={row.turnoverTo}
                                    onChange={(val) => handleUpdateTurnoverTo(row.id, val)}
                                    placeholder="Enter name..."
                                    ariaLabel={`Turnover recipient for task ${rowIndex + 1}`}
                                  />
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="px-4 py-8 text-center text-xs text-zinc-500">
                            No handover rows yet. Tap{' '}
                            <span className="font-semibold text-zinc-800">+ Add Task Row</span>{' '}
                            below to add a responsibility.
                          </div>
                        )}
                      </div>

                      {/* Desktop & Tablet Formal 2-Column Handover Table (>= sm) */}
                      <table className="hidden sm:table w-full border-collapse border-2 border-zinc-950 table-fixed">
                        <colgroup>
                          <col className="w-1/2" />
                          <col className="w-1/2" />
                        </colgroup>
                        <thead>
                          {/* Column Headers Row: Repeats cleanly on multi-page print */}
                          <tr>
                            <th className="w-1/2 border border-zinc-950 bg-zinc-100 px-4 py-2 text-center text-xs sm:text-[13px] font-bold tracking-wider uppercase text-zinc-950">
                              JOB TASKS
                            </th>
                            <th className="w-1/2 border border-zinc-950 bg-zinc-100 px-4 py-2 text-center text-xs sm:text-[13px] font-bold tracking-wider uppercase text-zinc-950">
                              TURNOVER
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {rows.map((row, rowIndex) => (
                            <tr
                              key={row.id}
                              className="group break-inside-avoid [page-break-inside:avoid]"
                            >
                              {/* Left Column (50%): Single Clean Justified Editable Box */}
                              <td className="border border-zinc-950 px-4 py-3.5 sm:px-5 sm:py-4 align-top bg-white">
                                <RichJobTaskEditor
                                  value={row.jobTask}
                                  onChange={(val) => handleUpdateJobTask(row.id, val)}
                                  placeholder="Describe responsibility, or press Enter to add links or notes..."
                                  ariaLabel={`Job task ${rowIndex + 1}`}
                                />
                              </td>

                              {/* Right Column (50%): Horizontally & Vertically Centered Name + Hover Delete */}
                              <td className="border border-zinc-950 px-5 py-3.5 sm:px-6 sm:py-4 align-middle text-center bg-white relative">
                                <CenteredAutoGrow
                                  value={row.turnoverTo}
                                  onChange={(val) => handleUpdateTurnoverTo(row.id, val)}
                                  placeholder="Enter name..."
                                  ariaLabel={`Turnover recipient for task ${rowIndex + 1}`}
                                />

                                <button
                                  type="button"
                                  onClick={() => handleDeleteRow(row.id)}
                                  className="print:hidden absolute top-2 right-2 p-1 rounded-md text-zinc-300 hover:text-rose-600 hover:bg-rose-50 opacity-70 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                                  title="Delete row"
                                  aria-label={`Delete row ${rowIndex + 1}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}

                          {rows.length === 0 && (
                            <tr>
                              <td
                                colSpan={2}
                                className="border border-zinc-950 px-4 py-8 text-center text-xs text-zinc-500"
                              >
                                No handover rows yet. Click{' '}
                                <span className="font-semibold text-zinc-800">+ Add Task Row</span>{' '}
                                below to add a responsibility.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Minimal Row Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={handleAddRow}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-[#8A650C] bg-[#FFFBEA] hover:bg-[#F7EBC7] border border-dashed border-[#C9A227] rounded-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Add Task Row</span>
                      </button>

                      <span className="text-[11px] text-zinc-400">
                        Press Enter inside a task to add links or notes · Ctrl+B to bold selected text
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center space-y-1.5">
                    <p className="text-sm font-semibold text-zinc-800">No interns available</p>
                    <p className="text-xs text-zinc-500">
                      Add interns in the Daily Progress Report to compile and manage handover
                      documents.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer Bar (Matching Weekly School Report) */}
            <div className="pt-2.5 border-t border-zinc-200 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] text-zinc-500 truncate">
                <strong className="text-zinc-800">{selectedIntern || '—'}</strong> •{' '}
                {compiledMeta?.dateRangeLabel || 'No logs'} • {rows.length} major task
                {rows.length === 1 ? '' : 's'} compiled
              </span>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:ml-auto">
                <button
                  type="button"
                  onClick={handleSaveTurnover}
                  disabled={!selectedIntern}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold bg-[#FFFBEA] hover:bg-[#F7EBC7] disabled:opacity-45 text-[#8A650C] border border-[#D9C27C] rounded-lg transition-all cursor-pointer shadow-xs"
                >
                  {saveFeedback === 'Turnover saved' ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                  ) : (
                    <Save className="w-3.5 h-3.5 stroke-[2.25] shrink-0" />
                  )}
                  <span className="truncate">{saveFeedback === 'Turnover saved' ? 'Saved' : 'Save Turnover'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadDocx}
                  disabled={!selectedIntern || isExporting !== null}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold bg-[#121316] hover:bg-zinc-800 disabled:opacity-45 text-[#F2D379] border border-[#C9A227]/70 rounded-lg transition-all cursor-pointer shadow-xs"
                >
                  <FileText className="w-3.5 h-3.5 text-[#E5C158] shrink-0" />
                  <span className="truncate">
                    {isExporting === 'docx' ? 'Generating...' : 'Download Word (.docx)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={!selectedIntern || isExporting !== null}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold bg-gradient-to-r from-[#F7E192] via-[#D4AF37] to-[#C29720] hover:brightness-105 disabled:opacity-45 text-zinc-950 rounded-lg transition-all cursor-pointer shadow-xs ring-1 ring-[#B58B18]/45"
                >
                  <Download className="w-3.5 h-3.5 text-zinc-950 stroke-[2.25] shrink-0" />
                  <span className="truncate">{isExporting === 'pdf' ? 'Generating...' : 'Download PDF'}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 font-semibold text-xs cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
