import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  CheckSquare,
  Clock,
  Square,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { TaskRecord, TaskStatus } from '../types';
import { MONTH_NAMES } from '../data/defaultTasks';

export interface PersonTaskGroup {
  groupKey: string;
  year: number;
  month: number;
  day: number;
  person: string;
  tasks: TaskRecord[];
}

interface TaskTableProps {
  groupedTasks: PersonTaskGroup[];
  visibleTasks: TaskRecord[];
  selectedDay: number | 'all';
  selectedMonth: number;
  selectedYear: number;
  editingId: string | null;
  editingText: string;
  setEditingId: (id: string | null) => void;
  setEditingText: (text: string) => void;
  handleSaveInlineEdit: (taskId: string) => void;
  handleAddDetailBullet: (taskId: string, text: string) => void;
  handleRemoveDetailBullet: (taskId: string, index: number) => void;
  handleToggleDetailItem: (taskId: string, index: number) => void;
  handleEditDetailItem: (taskId: string, index: number, newText: string) => void;
  handleUpdateDetails: (taskId: string, newDetails: string[]) => void;
  handleUpdateTime: (taskId: string, time: string) => void;
  handleAdjustCount: (taskId: string, field: 'listingsCount' | 'inquiriesCount', delta: number) => void;
  handleSetCount: (taskId: string, field: 'listingsCount' | 'inquiriesCount', val: number) => void;
  handleUpdateStatus: (taskId: string, status: TaskStatus) => void;
  handleDeleteTask: (taskId: string) => void;
  handleRemovePersonFromDay: (personName: string, year: number, month: number, day: number) => void;
  hasPersonLoggedWork: (personName: string, year: number, month: number, day: number) => boolean;
  handleUpdatePersonName: (oldName: string, newName: string, day: number) => void;
  handleAddTaskForPerson: (personName: string, day: number, rawText: string) => void;
  newTaskInputs: Record<string, string>;
  setNewTaskInputs: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  isListingRow: (t: TaskRecord, group: PersonTaskGroup) => boolean;
}

export const TaskTable: React.FC<TaskTableProps> = React.memo(({
  groupedTasks,
  visibleTasks,
  selectedDay,
  selectedMonth,
  selectedYear,
  editingId,
  editingText,
  setEditingId,
  setEditingText,
  handleSaveInlineEdit,
  handleRemoveDetailBullet,
  handleToggleDetailItem,
  handleUpdateDetails,
  handleUpdateTime,
  handleAdjustCount,
  handleSetCount,
  handleUpdateStatus,
  handleDeleteTask,
  handleRemovePersonFromDay,
  hasPersonLoggedWork,
  handleUpdatePersonName,
  handleAddTaskForPerson,
  newTaskInputs,
  setNewTaskInputs,
  isListingRow,
}) => {
  // Inline checklist item being edited: `${taskId}::${index}`
  const [editingItemKey, setEditingItemKey] = useState<string | null>(null);
  const [editingItemText, setEditingItemText] = useState<string>('');
  const [confirmRemoveGroupKey, setConfirmRemoveGroupKey] = useState<string | null>(null);
  const itemInputRef = useRef<HTMLInputElement | null>(null);
  const addTextareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  useEffect(() => {
    if (editingItemKey && itemInputRef.current) {
      itemInputRef.current.focus();
    }
  }, [editingItemKey]);

  // Auto-resize helper for clean Google Docs-style textareas
  const autoResize = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  // Start or append a blank checklist item on any task and focus it immediately
  const handleStartOrAddChecklistItem = (task: TaskRecord) => {
    const current = task.details || [];
    const nextIndex = current.length;
    handleUpdateDetails(task.id, [...current, '']);
    setEditingItemKey(`${task.id}::${nextIndex}`);
    setEditingItemText('');
  };

  // Save a checklist item's text cleanly
  const commitChecklistItem = (task: TaskRecord, index: number, value: string, removeIfEmpty = false) => {
    const current = task.details || [];
    const existing = current[index] || '';
    const isDone = existing.startsWith('[x] ') || existing.startsWith('[X] ');
    const trimmed = value.trim();

    if (!trimmed && removeIfEmpty) {
      handleUpdateDetails(
        task.id,
        current.filter((_, i) => i !== index)
      );
      return;
    }

    const updated = current.map((item, i) => {
      if (i !== index) return item;
      return isDone ? `[x] ${trimmed}` : trimmed;
    });
    handleUpdateDetails(task.id, updated);
  };

  // Handle Enter / Backspace / Paste inside a checklist item (Google Docs style)
  const handleChecklistKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    task: TaskRecord,
    index: number
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const current = task.details || [];
      const existing = current[index] || '';
      const isDone = existing.startsWith('[x] ') || existing.startsWith('[X] ');
      const trimmed = editingItemText.trim();

      const updated = [...current];
      updated[index] = isDone ? `[x] ${trimmed}` : trimmed;
      // Insert new blank ☐ item right below current line
      updated.splice(index + 1, 0, '');
      handleUpdateDetails(task.id, updated);
      setEditingItemKey(`${task.id}::${index + 1}`);
      setEditingItemText('');
    } else if (e.key === 'Backspace' && editingItemText === '') {
      e.preventDefault();
      const current = task.details || [];
      const updated = current.filter((_, i) => i !== index);
      handleUpdateDetails(task.id, updated);

      if (index > 0) {
        const prevText = (updated[index - 1] || '').replace(/^\[[xX]\]\s*/, '');
        setEditingItemKey(`${task.id}::${index - 1}`);
        setEditingItemText(prevText);
      } else {
        setEditingItemKey(null);
      }
    } else if (e.key === 'Escape') {
      commitChecklistItem(task, index, editingItemText, true);
      setEditingItemKey(null);
    }
  };

  // Support pasting multiple lines directly into a checklist item
  const handleChecklistPaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    task: TaskRecord,
    index: number
  ) => {
    const pasted = e.clipboardData.getData('text');
    if (!pasted.includes('\n')) return;

    e.preventDefault();
    const lines = pasted
      .split('\n')
      .map((l) => l.replace(/^(?:☐|☑|\[\s?\]|[-*•])\s*/, '').trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const current = task.details || [];
    const updated = [...current];
    updated.splice(index, 1, ...lines);
    handleUpdateDetails(task.id, updated);
    setEditingItemKey(null);
  };

  // Insert a ☐ checklist line inside the + Add task textarea
  const handleInsertChecklistLineInNewTask = (groupKey: string) => {
    const currentVal = newTaskInputs[groupKey] || '';
    const nextVal = currentVal
      ? currentVal.endsWith('\n')
        ? `${currentVal}☐ `
        : `${currentVal}\n☐ `
      : 'Posting\n☐ ';

    setNewTaskInputs((prev) => ({ ...prev, [groupKey]: nextVal }));

    setTimeout(() => {
      const el = addTextareaRefs.current[groupKey];
      if (el) {
        el.focus();
        autoResize(el);
        el.setSelectionRange(nextVal.length, nextVal.length);
      }
    }, 0);
  };

  return (
    <div className="bg-white">
      {/* Mobile & Portrait Tablet Card View (< lg) */}
      <div className="lg:hidden divide-y divide-zinc-200/80">
        {groupedTasks.length > 0 ? (
          groupedTasks.map((group, groupIdx) => {
            const prevGroup = groupIdx > 0 ? groupedTasks[groupIdx - 1] : null;
            const showDayDivider =
              selectedDay === 'all' && (!prevGroup || prevGroup.day !== group.day);
            const weekdayLabel = new Date(
              group.year,
              group.month - 1,
              group.day
            ).toLocaleDateString('en-US', { weekday: 'long' });

            return (
              <React.Fragment key={`mobile-${group.groupKey}`}>
                {showDayDivider && (
                  <div className="py-2 px-3.5 bg-gradient-to-r from-[#FDF8E7] via-[#F9EFC9] to-[#FDF8E7] text-[11px] font-display font-bold text-[#7A5908] border-y border-[#D4AF37]/70 shadow-[inset_4px_0_0_#C9A227] uppercase tracking-wider">
                    {MONTH_NAMES[group.month - 1]} {group.day}, {group.year}
                    <span className="text-[#C59B22] mx-1.5">·</span>
                    <span className="text-zinc-800">{weekdayLabel}</span>
                  </div>
                )}

                <div className="border-b-2 border-b-[#DFC67A]/80 shadow-[inset_4px_0_0_#C9A227] bg-white">
                  {/* Intern Card Header */}
                  <div className="px-3.5 py-2.5 bg-[#FAFAF8] border-b border-zinc-200/80 flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={group.person}
                      onChange={(e) =>
                        handleUpdatePersonName(group.person, e.target.value, group.day)
                      }
                      className="font-display font-bold text-xs uppercase tracking-wider text-zinc-950 bg-transparent hover:bg-[#EFE7CF]/60 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#C9A227] rounded-lg px-2 py-1 min-w-0 flex-1 cursor-pointer transition-colors"
                      title="Click to rename intern"
                    />

                    {confirmRemoveGroupKey === group.groupKey ? (
                      <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1 text-[10px] shrink-0">
                        <span className="font-semibold text-rose-800">Remove?</span>
                        <button
                          type="button"
                          onClick={() => {
                            handleRemovePersonFromDay(
                              group.person,
                              group.year,
                              group.month,
                              group.day
                            );
                            setConfirmRemoveGroupKey(null);
                          }}
                          className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveGroupKey(null)}
                          className="px-1.5 py-0.5 rounded bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200 font-semibold cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            hasPersonLoggedWork(
                              group.person,
                              group.year,
                              group.month,
                              group.day
                            )
                          ) {
                            setConfirmRemoveGroupKey(group.groupKey);
                          } else {
                            handleRemovePersonFromDay(
                              group.person,
                              group.year,
                              group.month,
                              group.day
                            );
                          }
                        }}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                        title={`Remove ${group.person} from this day's list`}
                        aria-label={`Remove ${group.person} from this day's list`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Intern Task Cards List */}
                  <div className="divide-y divide-zinc-100">
                    {group.tasks.map((t) => {
                      const isListing = isListingRow(t, group);
                      const hasDetails = Boolean(t.details && t.details.length > 0);
                      const isChecklistTask =
                        hasDetails ||
                        t.task.toLowerCase().includes('post') ||
                        t.task.toLowerCase().includes('drive');
                      const lowerTask = t.task.toLowerCase();
                      const isDefaultListingTask =
                        /\blook(?:ing)?\s+for\b/.test(lowerTask) &&
                        (lowerTask.includes('listing') || lowerTask.includes('inquir'));

                      return (
                        <div key={`m-${t.id}`} className="px-3.5 py-3 space-y-2.5 text-xs">
                          {/* Task Title + Checklist */}
                          <div className="space-y-1.5">
                            {editingId === t.id ? (
                              <div className="flex items-start gap-2">
                                <span className="text-[#C59B22] font-bold leading-5">•</span>
                                <textarea
                                  rows={1}
                                  value={editingText}
                                  ref={(el) => autoResize(el)}
                                  onChange={(e) => {
                                    setEditingText(e.target.value);
                                    autoResize(e.target);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                                      e.preventDefault();
                                      handleSaveInlineEdit(t.id);
                                    }
                                    if (e.key === 'Escape') {
                                      setEditingId(null);
                                    }
                                  }}
                                  onBlur={() => handleSaveInlineEdit(t.id)}
                                  autoFocus
                                  className="w-full text-xs px-2 py-1 rounded-lg border border-[#C59B22] bg-white text-zinc-950 focus:outline-hidden focus:ring-2 focus:ring-[#D4AF37]/25 resize-none overflow-hidden leading-5"
                                />
                                <button
                                  type="button"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    handleSaveInlineEdit(t.id);
                                  }}
                                  className="p-1.5 bg-zinc-950 text-[#F3D77A] rounded-lg cursor-pointer shrink-0 hover:bg-zinc-800"
                                  title="Save"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-start gap-2">
                                <span className="text-[#C59B22] font-bold leading-5">•</span>
                                <span
                                  onClick={() => {
                                    setEditingId(t.id);
                                    setEditingText(t.task);
                                  }}
                                  className="text-zinc-900 font-medium cursor-pointer flex-1 leading-5 whitespace-pre-line break-words"
                                  title="Tap to edit"
                                >
                                  {t.task}
                                </span>
                                {!isChecklistTask && (
                                  <button
                                    type="button"
                                    onClick={() => handleStartOrAddChecklistItem(t)}
                                    className="text-[10px] font-semibold text-[#8A670E] bg-[#FDF7E3] hover:bg-[#F5E6B8] border border-[#D4AF37]/40 px-1.5 py-0.5 rounded cursor-pointer shrink-0"
                                    title="Add checklist item"
                                  >
                                    + ☐
                                  </button>
                                )}
                              </div>
                            )}

                            {(hasDetails || isChecklistTask) && (
                              <ul className="pl-4 space-y-1.5 text-xs text-zinc-800">
                                {(t.details || []).map((d, dIdx) => {
                                  const isDone = d.startsWith('[x] ') || d.startsWith('[X] ');
                                  const cleanText = d.replace(/^\[[xX]\]\s*/, '');
                                  const itemKey = `${t.id}::${dIdx}`;
                                  const isEditingThisItem = editingItemKey === itemKey;

                                  return (
                                    <li key={dIdx} className="flex items-start gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleToggleDetailItem(t.id, dIdx)}
                                        className="mt-0.5 text-zinc-500 hover:text-[#9A7410] cursor-pointer shrink-0"
                                        title={isDone ? 'Uncheck' : 'Check'}
                                      >
                                        {isDone ? (
                                          <CheckSquare className="w-4 h-4 text-emerald-600" />
                                        ) : (
                                          <Square className="w-4 h-4 text-zinc-400" />
                                        )}
                                      </button>

                                      {isEditingThisItem ? (
                                        <input
                                          ref={itemInputRef}
                                          type="text"
                                          value={editingItemText}
                                          placeholder="Type item..."
                                          onChange={(e) => setEditingItemText(e.target.value)}
                                          onKeyDown={(e) => handleChecklistKeyDown(e, t, dIdx)}
                                          onPaste={(e) => handleChecklistPaste(e, t, dIdx)}
                                          onBlur={() => {
                                            commitChecklistItem(t, dIdx, editingItemText, true);
                                            setEditingItemKey(null);
                                          }}
                                          className="flex-1 min-w-0 text-xs px-1 py-0 bg-white text-zinc-950 placeholder:text-zinc-400 border-b border-[#C59B22] focus:outline-hidden leading-5"
                                        />
                                      ) : (
                                        <span
                                          onClick={() => {
                                            setEditingItemKey(itemKey);
                                            setEditingItemText(cleanText);
                                          }}
                                          className={`flex-1 min-w-0 cursor-pointer leading-5 min-h-[20px] break-words ${
                                            isDone ? 'line-through text-zinc-400' : 'text-zinc-800'
                                          }`}
                                        >
                                          {cleanText || (
                                            <span className="text-zinc-400 italic">Empty item...</span>
                                          )}
                                        </span>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() => handleRemoveDetailBullet(t.id, dIdx)}
                                        className="text-zinc-400 hover:text-rose-600 p-1 cursor-pointer shrink-0"
                                        title="Remove"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </li>
                                  );
                                })}

                                <li>
                                  <button
                                    type="button"
                                    onClick={() => handleStartOrAddChecklistItem(t)}
                                    className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 py-0.5 cursor-pointer text-[11px]"
                                  >
                                    <Square className="w-3.5 h-3.5 text-zinc-400" />
                                    <span>Add item...</span>
                                  </button>
                                </li>
                              </ul>
                            )}
                          </div>

                          {/* Listings & Inquiries Steppers (only on Listing Row) */}
                          {isListing && (
                            <div className="grid grid-cols-2 gap-2 pt-0.5">
                              <div className="bg-[#FAF8F2] border border-[#E6D9B5]/80 rounded-xl px-2.5 py-2 flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                                  Listings
                                </span>
                                <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-white overflow-hidden">
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustCount(t.id, 'listingsCount', -1)}
                                    className="w-7 h-7 bg-[#F7F6F3] hover:bg-zinc-200 text-zinc-700 font-bold text-xs flex items-center justify-center cursor-pointer"
                                    title="Decrease (-1)"
                                  >
                                    −
                                  </button>
                                  <input
                                    type="number"
                                    min={0}
                                    value={t.listingsCount ?? 0}
                                    onChange={(e) =>
                                      handleSetCount(
                                        t.id,
                                        'listingsCount',
                                        parseInt(e.target.value, 10)
                                      )
                                    }
                                    className="w-9 text-center font-mono tabular-nums font-bold text-zinc-950 text-xs bg-white py-1 border-x border-zinc-200/80 focus:outline-hidden focus:bg-[#FDF8E7]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustCount(t.id, 'listingsCount', 1)}
                                    className="w-7 h-7 bg-gradient-to-b from-[#E5C56B] via-[#CCA43B] to-[#B5891C] hover:brightness-105 text-zinc-950 font-bold text-xs flex items-center justify-center cursor-pointer"
                                    title="Increase (+1)"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              <div className="bg-[#FAF8F2] border border-[#E6D9B5]/80 rounded-xl px-2.5 py-2 flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                                  Inquiries
                                </span>
                                <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-white overflow-hidden">
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustCount(t.id, 'inquiriesCount', -1)}
                                    className="w-7 h-7 bg-[#F7F6F3] hover:bg-zinc-200 text-zinc-700 font-bold text-xs flex items-center justify-center cursor-pointer"
                                    title="Decrease (-1)"
                                  >
                                    −
                                  </button>
                                  <input
                                    type="number"
                                    min={0}
                                    value={t.inquiriesCount ?? 0}
                                    onChange={(e) =>
                                      handleSetCount(
                                        t.id,
                                        'inquiriesCount',
                                        parseInt(e.target.value, 10)
                                      )
                                    }
                                    className="w-9 text-center font-mono tabular-nums font-bold text-zinc-950 text-xs bg-white py-1 border-x border-zinc-200/80 focus:outline-hidden focus:bg-[#FDF8E7]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustCount(t.id, 'inquiriesCount', 1)}
                                    className="w-7 h-7 bg-gradient-to-b from-[#E5C56B] via-[#CCA43B] to-[#B5891C] hover:brightness-105 text-zinc-950 font-bold text-xs flex items-center justify-center cursor-pointer"
                                    title="Increase (+1)"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Time, Status & Delete Control Row */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            <div className="relative flex items-center flex-1 min-w-[130px] max-w-[200px]">
                              {!t.time && (
                                <Clock className="w-3 h-3 text-zinc-400 absolute left-2.5 pointer-events-none" />
                              )}
                              <input
                                type="text"
                                value={t.time || ''}
                                onChange={(e) => handleUpdateTime(t.id, e.target.value)}
                                placeholder="Set time"
                                className={`text-[11px] font-mono tabular-nums text-zinc-900 bg-[#FAF9F6] border border-zinc-200/90 focus:bg-white focus:outline-hidden focus:border-[#C59B22] rounded-lg py-1 w-full placeholder:font-sans placeholder:text-zinc-400 ${
                                  !t.time ? 'pl-7 pr-2' : 'px-2.5'
                                }`}
                              />
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <select
                                value={t.status || 'In progress'}
                                onChange={(e) =>
                                  handleUpdateStatus(t.id, e.target.value as TaskStatus)
                                }
                                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-hidden transition-colors ${
                                  t.status === 'Completed'
                                    ? 'bg-[#EDFBF4] text-emerald-700 border-emerald-300/90'
                                    : t.status === 'Blocked'
                                    ? 'bg-rose-50 text-rose-700 border-rose-300/90'
                                    : 'bg-[#FFFDF4] text-[#8E6910] border-[#DFC67A]'
                                }`}
                              >
                                <option value="In progress" className="bg-white text-zinc-950">
                                  In progress
                                </option>
                                <option value="Blocked" className="bg-white text-zinc-950">
                                  Blocked
                                </option>
                                <option value="Completed" className="bg-white text-zinc-950">
                                  Completed
                                </option>
                              </select>

                              {!isDefaultListingTask && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTask(t.id)}
                                  className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Delete task"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Mobile Add Task Bar */}
                    <div className="px-3.5 py-2.5 bg-[#FDFCF9]">
                      <div className="flex items-start gap-2">
                        <span className="text-[#C59B22] font-bold leading-6">•</span>
                        <textarea
                          rows={1}
                          placeholder="Add Task..."
                          value={newTaskInputs[group.groupKey] || ''}
                          onChange={(e) => {
                            setNewTaskInputs((prev) => ({
                              ...prev,
                              [group.groupKey]: e.target.value,
                            }));
                            autoResize(e.target);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                              e.preventDefault();
                              const text = newTaskInputs[group.groupKey] || '';
                              if (!text.trim()) return;
                              handleAddTaskForPerson(group.person, group.day, text);
                              setNewTaskInputs((prev) => ({ ...prev, [group.groupKey]: '' }));
                              e.currentTarget.style.height = 'auto';
                            }
                          }}
                          style={!(newTaskInputs[group.groupKey]) ? { height: 'auto' } : undefined}
                          className="flex-1 min-w-0 text-xs px-2 py-1 rounded-lg border border-transparent hover:border-[#D4AF37]/50 focus:border-[#C59B22] focus:bg-white bg-transparent text-zinc-900 placeholder:text-zinc-500 focus:outline-hidden resize-none overflow-hidden leading-5"
                        />
                        {(newTaskInputs[group.groupKey] || '').trim() && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleInsertChecklistLineInNewTask(group.groupKey)}
                              className="px-2 py-1 text-[11px] font-medium bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 rounded-lg transition-colors cursor-pointer"
                              title="Add checklist item line (☐)"
                            >
                              + ☐
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const text = newTaskInputs[group.groupKey] || '';
                                if (!text.trim()) return;
                                handleAddTaskForPerson(group.person, group.day, text);
                                setNewTaskInputs((prev) => ({ ...prev, [group.groupKey]: '' }));
                              }}
                              className="px-2.5 py-1 text-[11px] font-bold bg-gradient-to-r from-[#F7E192] via-[#D4AF37] to-[#C29720] hover:brightness-105 text-zinc-950 ring-1 ring-[#B58B18]/45 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                            >
                              <Plus className="w-3 h-3 text-zinc-950 stroke-[2.25]" />
                              <span>Add</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })
        ) : (
          <div className="py-10 px-4 text-center text-zinc-600">
            <div className="max-w-md mx-auto space-y-1">
              <p className="font-display font-semibold text-zinc-900 text-xs">
                No interns logged for {MONTH_NAMES[selectedMonth - 1]}{' '}
                {selectedDay !== 'all' ? `Day ${selectedDay}, ` : ''}
                {selectedYear}.
              </p>
              <p className="text-[11px] text-zinc-500">
                Use <strong>Add Intern (Present in Office)</strong> above to add interns.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Desktop 7-Column Executive Table (>= lg) */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#121316] text-[#EED078] font-display font-semibold text-[11px] uppercase tracking-wider border-b-[3px] border-[#C9A227]">
              <th className="py-3.5 px-3.5 w-36 min-w-[134px] text-center align-middle border-r border-white/10">
                Intern Name
              </th>
              <th className="py-3.5 px-4 min-w-[270px] text-center align-middle border-r border-white/10">
                Task Description
              </th>
              <th className="py-3.5 px-3 w-44 min-w-[165px] text-center align-middle border-r border-white/10">
                Time
              </th>
              <th className="py-3.5 px-2 text-center align-middle w-24 border-r border-white/10">
                Listings
              </th>
              <th className="py-3.5 px-2 text-center align-middle w-24 border-r border-white/10">
                Inquiries
              </th>
              <th className="py-3.5 px-3 text-center align-middle w-32 border-r border-white/10">
                Status
              </th>
              <th className="py-3.5 px-2 text-center align-middle w-11">
                Del
              </th>
            </tr>
          </thead>
          <tbody>
            {groupedTasks.length > 0 ? (
              groupedTasks.map((group, groupIdx) => {
                const totalGroupRows = group.tasks.length + 1;
                const prevGroup = groupIdx > 0 ? groupedTasks[groupIdx - 1] : null;
                const showDayDivider =
                  selectedDay === 'all' && (!prevGroup || prevGroup.day !== group.day);
                const weekdayLabel = new Date(
                  group.year,
                  group.month - 1,
                  group.day
                ).toLocaleDateString('en-US', { weekday: 'long' });

                return (
                  <React.Fragment key={group.groupKey}>
                    {showDayDivider && (
                      <tr className="bg-gradient-to-r from-[#FDF8E7] via-[#F9EFC9] to-[#FDF8E7]">
                        <td
                          colSpan={7}
                          className="py-2 px-4 text-[11px] font-display font-bold text-[#7A5908] border-y border-[#D4AF37]/70 shadow-[inset_4px_0_0_#C9A227] uppercase tracking-wider"
                        >
                          {MONTH_NAMES[group.month - 1]} {group.day}, {group.year}
                          <span className="text-[#C59B22] mx-1.5">·</span>
                          <span className="text-zinc-800">{weekdayLabel}</span>
                        </td>
                      </tr>
                    )}
                    {group.tasks.map((t, taskIdx) => {
                      const isListing = isListingRow(t, group);
                      const prevRowIsListing =
                        taskIdx > 0 ? isListingRow(group.tasks[taskIdx - 1], group) : false;
                      // Compute how many consecutive non-listing rows (including the Add Task row at index group.tasks.length) merge together
                      let blankRowSpan = 0;
                      let blankReachesGroupBottom = false;
                      if (!isListing && (taskIdx === 0 || prevRowIsListing)) {
                        let cursor = taskIdx;
                        while (cursor < group.tasks.length && !isListingRow(group.tasks[cursor], group)) {
                          blankRowSpan++;
                          cursor++;
                        }
                        if (cursor === group.tasks.length) {
                          blankRowSpan++; // Include the Add Task... row
                          blankReachesGroupBottom = true;
                        }
                      }
                      const hasDetails = Boolean(t.details && t.details.length > 0);
                      const isChecklistTask =
                        hasDetails ||
                        t.task.toLowerCase().includes('post') ||
                        t.task.toLowerCase().includes('drive');
                      const lowerTask = t.task.toLowerCase();
                      const isDefaultListingTask =
                        /\blook(?:ing)?\s+for\b/.test(lowerTask) &&
                        (lowerTask.includes('listing') || lowerTask.includes('inquir'));

                      return (
                        <tr
                          key={t.id}
                          className="bg-white transition-colors align-top border-b border-zinc-200/70"
                        >
                          {/* Assigned Person cell - pixel-flush inset gold vertical bar + subtle off-white accent */}
                          {taskIdx === 0 && (
                            <td
                              rowSpan={totalGroupRows}
                              className="relative group/person py-3.5 pl-3.5 pr-2.5 font-bold text-zinc-950 shadow-[inset_4px_0_0_#C9A227] border-r border-r-zinc-200/70 border-b-2 border-b-[#DFC67A]/80 bg-[#FAFAF8] align-middle text-center select-none w-36 min-w-[134px]"
                            >
                              {confirmRemoveGroupKey !== group.groupKey && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (
                                      hasPersonLoggedWork(
                                        group.person,
                                        group.year,
                                        group.month,
                                        group.day
                                      )
                                    ) {
                                      setConfirmRemoveGroupKey(group.groupKey);
                                    } else {
                                      handleRemovePersonFromDay(
                                        group.person,
                                        group.year,
                                        group.month,
                                        group.day
                                      );
                                    }
                                  }}
                                  className="absolute top-1.5 right-1.5 p-0.5 rounded-md text-zinc-400 opacity-45 group-hover/person:opacity-100 focus:opacity-100 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                                  title={`Remove ${group.person} from this day's list`}
                                  aria-label={`Remove ${group.person} from this day's list`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}

                              <input
                                type="text"
                                value={group.person}
                                onChange={(e) =>
                                  handleUpdatePersonName(group.person, e.target.value, group.day)
                                }
                                className="font-display font-bold text-xs uppercase tracking-wider text-zinc-950 bg-transparent hover:bg-[#EFE7CF]/60 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#C9A227] rounded-lg px-1.5 py-1 w-full text-center cursor-pointer transition-colors"
                                title="Click to rename intern"
                              />

                              {confirmRemoveGroupKey === group.groupKey && (
                                <div className="mt-1.5 flex flex-col items-center gap-1 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1.5 text-[10px]">
                                  <span className="font-semibold text-rose-800 leading-tight">
                                    Remove from day?
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleRemovePersonFromDay(
                                          group.person,
                                          group.year,
                                          group.month,
                                          group.day
                                        );
                                        setConfirmRemoveGroupKey(null);
                                      }}
                                      className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer transition-colors"
                                    >
                                      Remove
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmRemoveGroupKey(null)}
                                      className="px-1.5 py-0.5 rounded bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200 font-semibold cursor-pointer transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              )}
                            </td>
                          )}

                          {/* Task Description & Google Docs-style Checklist */}
                          <td className="py-2.5 px-4 min-w-[270px] border-r border-zinc-200/70 group/cell">
                            <div className="space-y-1">
                              {/* Task Line */}
                              {editingId === t.id ? (
                                <div className="flex items-start gap-2">
                                  <span className="text-[#C59B22] font-bold leading-5">•</span>
                                  <textarea
                                    rows={1}
                                    value={editingText}
                                    ref={(el) => autoResize(el)}
                                    onChange={(e) => {
                                      setEditingText(e.target.value);
                                      autoResize(e.target);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                                        e.preventDefault();
                                        handleSaveInlineEdit(t.id);
                                      }
                                      if (e.key === 'Escape') {
                                        setEditingId(null);
                                      }
                                    }}
                                    onBlur={() => handleSaveInlineEdit(t.id)}
                                    autoFocus
                                    className="w-full text-xs px-2 py-0.5 rounded-lg border border-[#C59B22] bg-white text-zinc-950 focus:outline-hidden focus:ring-2 focus:ring-[#D4AF37]/25 resize-none overflow-hidden leading-5"
                                  />
                                  <button
                                    type="button"
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      handleSaveInlineEdit(t.id);
                                    }}
                                    className="p-1 bg-zinc-950 text-[#F3D77A] rounded-lg cursor-pointer shrink-0 hover:bg-zinc-800"
                                    title="Save"
                                  >
                                    <Check className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-start gap-2">
                                  <span className="text-[#C59B22] font-bold leading-5">•</span>
                                  <span
                                    onClick={() => {
                                      setEditingId(t.id);
                                      setEditingText(t.task);
                                    }}
                                    className="text-zinc-900 font-medium hover:underline decoration-[#C59B22] underline-offset-2 cursor-pointer flex-1 leading-5 whitespace-pre-line"
                                    title="Click to edit"
                                  >
                                    {t.task}
                                  </span>
                                  {!isChecklistTask && (
                                    <button
                                      type="button"
                                      onClick={() => handleStartOrAddChecklistItem(t)}
                                      className="opacity-0 group-hover/cell:opacity-100 focus:opacity-100 text-[10px] font-semibold text-[#8A670E] bg-[#FDF7E3] hover:bg-[#F5E6B8] border border-[#D4AF37]/40 px-1.5 py-0.5 rounded transition-opacity cursor-pointer shrink-0"
                                      title="Add checklist item"
                                    >
                                      + ☐
                                    </button>
                                  )}
                                </div>
                              )}

                              {/* Checklist Items (☐) */}
                              {(hasDetails || isChecklistTask) && (
                                <ul className="pl-5 space-y-1 text-xs text-zinc-800">
                                  {(t.details || []).map((d, dIdx) => {
                                    const isDone = d.startsWith('[x] ') || d.startsWith('[X] ');
                                    const cleanText = d.replace(/^\[[xX]\]\s*/, '');
                                    const itemKey = `${t.id}::${dIdx}`;
                                    const isEditingThisItem = editingItemKey === itemKey;

                                    return (
                                      <li
                                        key={dIdx}
                                        className="flex items-start gap-2 group/item"
                                      >
                                        <button
                                          type="button"
                                          onClick={() => handleToggleDetailItem(t.id, dIdx)}
                                          className="mt-0.5 text-zinc-500 hover:text-[#9A7410] cursor-pointer shrink-0"
                                          title={isDone ? 'Uncheck' : 'Check'}
                                        >
                                          {isDone ? (
                                            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                                          ) : (
                                            <Square className="w-3.5 h-3.5 text-zinc-400" />
                                          )}
                                        </button>

                                        {isEditingThisItem ? (
                                          <input
                                            ref={itemInputRef}
                                            type="text"
                                            value={editingItemText}
                                            placeholder="Type item..."
                                            onChange={(e) => setEditingItemText(e.target.value)}
                                            onKeyDown={(e) => handleChecklistKeyDown(e, t, dIdx)}
                                            onPaste={(e) => handleChecklistPaste(e, t, dIdx)}
                                            onBlur={() => {
                                              commitChecklistItem(t, dIdx, editingItemText, true);
                                              setEditingItemKey(null);
                                            }}
                                            className="flex-1 text-xs px-1 py-0 bg-white text-zinc-950 placeholder:text-zinc-400 border-b border-[#C59B22] focus:outline-hidden leading-5"
                                          />
                                        ) : (
                                          <span
                                            onClick={() => {
                                              setEditingItemKey(itemKey);
                                              setEditingItemText(cleanText);
                                            }}
                                            className={`flex-1 cursor-pointer leading-5 min-h-[20px] ${
                                              isDone ? 'line-through text-zinc-400' : 'text-zinc-800'
                                            }`}
                                            title="Click to edit (Enter adds next ☐)"
                                          >
                                            {cleanText || <span className="text-zinc-400 italic">Empty item...</span>}
                                          </span>
                                        )}

                                        <button
                                          type="button"
                                          onClick={() => handleRemoveDetailBullet(t.id, dIdx)}
                                          className="opacity-0 group-hover/item:opacity-100 text-zinc-400 hover:text-rose-600 p-0.5 cursor-pointer shrink-0 transition-opacity"
                                          title="Remove"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </li>
                                    );
                                  })}

                                  {/* Subtle clickable blank ☐ line */}
                                  <li>
                                    <button
                                      type="button"
                                      onClick={() => handleStartOrAddChecklistItem(t)}
                                      className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 py-0.5 cursor-pointer text-[11px] group/addline"
                                      title="Add checklist item"
                                    >
                                      <Square className="w-3.5 h-3.5 text-zinc-400 group-hover/addline:text-[#9A7410]" />
                                      <span>Add item...</span>
                                    </button>
                                  </li>
                                </ul>
                              )}
                            </div>
                          </td>

                          {/* Time */}
                          <td className="py-2.5 px-3 w-44 min-w-[165px] font-mono text-zinc-800 whitespace-nowrap border-r border-zinc-200/70 align-middle">
                            <div className="relative flex items-center">
                              {!t.time && (
                                <Clock className="w-3 h-3 text-zinc-400 absolute left-2 pointer-events-none" />
                              )}
                              <input
                                type="text"
                                value={t.time || ''}
                                onChange={(e) => handleUpdateTime(t.id, e.target.value)}
                                placeholder="Set time"
                                className={`text-xs font-mono tabular-nums text-zinc-900 bg-transparent hover:bg-zinc-100 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#C59B22] rounded-lg py-1 w-full min-w-[150px] placeholder:font-sans placeholder:text-zinc-400 ${
                                  !t.time ? 'pl-6 pr-2' : 'px-2'
                                }`}
                                title="Click to edit time"
                              />
                            </div>
                          </td>

                          {/* Listings & Inquiries: Steppers on the Listing task row; single merged BLANK cell across columns & rows below */}
                          {isListing ? (
                            <>
                              <td className="py-2.5 px-2 text-center whitespace-nowrap w-24 border-r border-zinc-200/70 align-middle">
                                <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-white overflow-hidden">
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustCount(t.id, 'listingsCount', -1)}
                                    className="w-6 h-6 bg-[#F7F6F3] hover:bg-zinc-200 text-zinc-700 font-bold text-xs flex items-center justify-center transition-colors cursor-pointer"
                                    title="Decrease (-1)"
                                  >
                                    −
                                  </button>
                                  <input
                                    type="number"
                                    min={0}
                                    value={t.listingsCount ?? 0}
                                    onChange={(e) =>
                                      handleSetCount(t.id, 'listingsCount', parseInt(e.target.value, 10))
                                    }
                                    className="w-9 text-center font-mono tabular-nums font-bold text-zinc-950 text-xs bg-white py-0.5 border-x border-zinc-200/80 focus:outline-hidden focus:bg-[#FDF8E7]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustCount(t.id, 'listingsCount', 1)}
                                    className="w-6 h-6 bg-gradient-to-b from-[#E5C56B] via-[#CCA43B] to-[#B5891C] hover:brightness-105 text-zinc-950 font-bold text-xs flex items-center justify-center transition-all cursor-pointer"
                                    title="Increase (+1)"
                                  >
                                    +
                                  </button>
                                </div>
                              </td>
                              <td className="py-2.5 px-2 text-center whitespace-nowrap w-24 border-r border-zinc-200/70 align-middle">
                                <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-white overflow-hidden">
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustCount(t.id, 'inquiriesCount', -1)}
                                    className="w-6 h-6 bg-[#F7F6F3] hover:bg-zinc-200 text-zinc-700 font-bold text-xs flex items-center justify-center transition-colors cursor-pointer"
                                    title="Decrease (-1)"
                                  >
                                    −
                                  </button>
                                  <input
                                    type="number"
                                    min={0}
                                    value={t.inquiriesCount ?? 0}
                                    onChange={(e) =>
                                      handleSetCount(t.id, 'inquiriesCount', parseInt(e.target.value, 10))
                                    }
                                    className="w-9 text-center font-mono tabular-nums font-bold text-zinc-950 text-xs bg-white py-0.5 border-x border-zinc-200/80 focus:outline-hidden focus:bg-[#FDF8E7]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustCount(t.id, 'inquiriesCount', 1)}
                                    className="w-6 h-6 bg-gradient-to-b from-[#E5C56B] via-[#CCA43B] to-[#B5891C] hover:brightness-105 text-zinc-950 font-bold text-xs flex items-center justify-center transition-all cursor-pointer"
                                    title="Increase (+1)"
                                  >
                                    +
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : blankRowSpan > 0 ? (
                            <td
                              colSpan={2}
                              rowSpan={blankRowSpan}
                              className={`border-r border-zinc-200/70 bg-white ${
                                blankReachesGroupBottom ? 'border-b-2 border-b-[#DFC67A]/80' : 'border-b border-b-zinc-200/70'
                              }`}
                            ></td>
                          ) : null}

                          {/* Status */}
                          <td className="py-2.5 px-2 text-center whitespace-nowrap w-32 border-r border-zinc-200/70 align-middle">
                            <select
                              value={t.status || 'In progress'}
                              onChange={(e) => handleUpdateStatus(t.id, e.target.value as TaskStatus)}
                              className={`text-[11px] font-semibold px-3 py-1 rounded-full border cursor-pointer focus:outline-hidden transition-colors ${
                                t.status === 'Completed'
                                  ? 'bg-[#EDFBF4] text-emerald-700 border-emerald-300/90'
                                  : t.status === 'Blocked'
                                  ? 'bg-rose-50 text-rose-700 border-rose-300/90'
                                  : 'bg-[#FFFDF4] text-[#8E6910] border-[#DFC67A]'
                              }`}
                            >
                              <option value="In progress" className="bg-white text-zinc-950">In progress</option>
                              <option value="Blocked" className="bg-white text-zinc-950">Blocked</option>
                              <option value="Completed" className="bg-white text-zinc-950">Completed</option>
                            </select>
                          </td>

                          {/* Delete */}
                          <td className="py-2.5 px-2 text-center whitespace-nowrap w-11 align-middle">
                            {!isDefaultListingTask && (
                              <button
                                onClick={() => handleDeleteTask(t.id)}
                                className="p-1 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="Delete task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    {/* Slim Add Task row */}
                    <tr
                      key={`${group.groupKey}-add-task-row`}
                      className="bg-white transition-colors border-b-2 border-b-[#DFC67A]/80"
                    >
                      <td className="py-2 px-4 border-r border-zinc-200/70">
                        <div className="flex items-start gap-2">
                          <span className="text-[#C59B22] font-bold leading-6">•</span>
                          <textarea
                            ref={(el) => {
                              addTextareaRefs.current[group.groupKey] = el;
                            }}
                            rows={1}
                            placeholder="Add Task..."
                            value={newTaskInputs[group.groupKey] || ''}
                            onChange={(e) => {
                              setNewTaskInputs((prev) => ({
                                ...prev,
                                [group.groupKey]: e.target.value,
                              }));
                              autoResize(e.target);
                            }}
                            onKeyDown={(e) => {
                              // Enter simply moves to next line; Ctrl+Enter submits
                              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                                e.preventDefault();
                                const text = newTaskInputs[group.groupKey] || '';
                                if (!text.trim()) return;
                                handleAddTaskForPerson(group.person, group.day, text);
                                setNewTaskInputs((prev) => ({ ...prev, [group.groupKey]: '' }));
                                e.currentTarget.style.height = 'auto';
                              }
                            }}
                            style={!(newTaskInputs[group.groupKey]) ? { height: 'auto' } : undefined}
                            className="flex-1 text-xs px-2 py-1 rounded-lg border border-transparent hover:border-[#D4AF37]/50 focus:border-[#C59B22] focus:bg-white bg-transparent text-zinc-900 placeholder:text-zinc-500 focus:outline-hidden resize-none overflow-hidden leading-5"
                          />
                          {(newTaskInputs[group.groupKey] || '').trim() && (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleInsertChecklistLineInNewTask(group.groupKey)}
                                className="px-2 py-1 text-[11px] font-medium bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 rounded-lg transition-colors cursor-pointer"
                                title="Add checklist item line (☐)"
                              >
                                + ☐
                              </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const text = newTaskInputs[group.groupKey] || '';
                                    if (!text.trim()) return;
                                    handleAddTaskForPerson(group.person, group.day, text);
                                    setNewTaskInputs((prev) => ({ ...prev, [group.groupKey]: '' }));
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-bold bg-gradient-to-r from-[#F7E192] via-[#D4AF37] to-[#C29720] hover:brightness-105 text-zinc-950 ring-1 ring-[#B58B18]/45 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                                >
                                  <Plus className="w-3 h-3 text-zinc-950 stroke-[2.25]" />
                                  <span>Add</span>
                                </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="border-r border-zinc-200/70"></td>
                      {(group.tasks.length === 0 ||
                        isListingRow(group.tasks[group.tasks.length - 1], group)) && (
                        <td colSpan={2} className="border-r border-zinc-200/70"></td>
                      )}
                      <td className="border-r border-zinc-200/70"></td>
                      <td></td>
                    </tr>
                  </React.Fragment>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="py-12 text-center text-zinc-600">
                  <div className="max-w-md mx-auto space-y-1">
                    <p className="font-display font-semibold text-zinc-900 text-xs">
                      No interns logged for {MONTH_NAMES[selectedMonth - 1]} {selectedDay !== 'all' ? `Day ${selectedDay}, ` : ''}{selectedYear}.
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Use <strong>Add Intern (Present in Office)</strong> above to add interns.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer: Obsidian & Gold Executive Summary Strip */}
      <div className="bg-[#121316] px-4 py-2.5 border-t-[3px] border-[#C9A227] flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-300 font-mono tabular-nums gap-1">
        <div>
          Total: <strong className="text-white">{visibleTasks.length}</strong> tasks ({groupedTasks.length} {groupedTasks.length === 1 ? 'intern' : 'interns'})
        </div>
        <div className="flex items-center gap-4">
          <span>
            Listings:{' '}
            <strong className="text-[#F5DC86]">
              {visibleTasks.reduce((a, b) => a + (b.listingsCount || 0), 0)}
            </strong>
          </span>
          <span className="text-zinc-600" aria-hidden="true">|</span>
          <span>
            Inquiries:{' '}
            <strong className="text-[#F5DC86]">
              {visibleTasks.reduce((a, b) => a + (b.inquiriesCount || 0), 0)}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
});
