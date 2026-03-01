import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, getDaysInMonth, startOfMonth, getDay } from 'date-fns';
import type { Chore, ChoreCompletion, TeamMember } from '../../types';
import { generateMonthOccurrences, groupByDate } from '../../utils/choreUtils';
import CalendarCell from './CalendarCell';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface Props {
  year: number;
  month: number; // 0-indexed
  chores: Chore[];
  teamMembers: TeamMember[];
  completions: ChoreCompletion[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToggle: (choreId: string, date: string, assigneeName?: string) => void;
}

export default function MonthCalendar({
  year,
  month,
  chores,
  teamMembers,
  completions,
  onPrevMonth,
  onNextMonth,
  onToggle,
}: Props) {
  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');

  const firstDay = startOfMonth(new Date(year, month, 1));
  const startDow = getDay(firstDay); // 0=Sun
  const daysInMonth = getDaysInMonth(firstDay);

  const occurrences = generateMonthOccurrences(chores, teamMembers, completions, year, month);
  const byDate = groupByDate(occurrences);

  // Build grid cells: leading empty + numbered days
  const cells: Array<{ day: number | null; dateStr: string | null }> = [];
  for (let i = 0; i < startDow; i++) cells.push({ day: null, dateStr: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, dateStr });
  }

  const monthLabel = format(new Date(year, month, 1), 'MMMM yyyy');

  return (
    <div className="flex flex-col gap-0">
      {/* Month navigation */}
      <div className="flex items-center justify-center gap-4 py-3 bg-white border-b border-gray-200">
        <button
          onClick={onPrevMonth}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-lg font-semibold text-gray-800 w-44 text-center">{monthLabel}</h2>
        <button
          onClick={onNextMonth}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Next month"
        >
          <ChevronRight size={20} className="text-gray-600" />
        </button>
      </div>

      {/* Day-of-week header */}
      <div className="grid grid-cols-7 bg-gray-100 border-b border-gray-200">
        {DAY_LABELS.map((label) => (
          <div key={label} className="text-center text-xs font-semibold text-gray-500 py-2">
            {label}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {cells.map((cell, idx) => (
          <CalendarCell
            key={idx}
            day={cell.day}
            isToday={cell.dateStr === todayStr}
            occurrences={cell.dateStr ? (byDate[cell.dateStr] ?? []) : []}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
}
