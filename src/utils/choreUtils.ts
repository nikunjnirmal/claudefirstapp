import {
  getDaysInMonth,
  parseISO,
  isAfter,
  isBefore,
  isSameDay,
  format,
  getDay,
  addDays,
  startOfMonth,
  endOfMonth,
} from 'date-fns';
import type { Chore, ChoreCompletion, ChoreOccurrence, TeamMember } from '../types';

/** Format a Date to YYYY-MM-DD */
function toDateStr(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

/**
 * Count how many times `chore` occurred starting from chore.startDate
 * up to (but NOT including) the given occurrence `date`.
 * This drives the assignee rotation index.
 */
export function countOccurrencesBefore(chore: Chore, dateStr: string): number {
  const target = parseISO(dateStr);
  const start = parseISO(chore.startDate);

  if (!isAfter(target, start) && !isSameDay(target, start)) return 0;
  if (isSameDay(target, start)) return 0;

  let count = 0;

  switch (chore.recurrence) {
    case 'none':
      // only one occurrence ever, at startDate
      count = 0;
      break;

    case 'daily': {
      // count days from start up to (not including) target
      const msPerDay = 24 * 60 * 60 * 1000;
      const diff = Math.floor((target.getTime() - start.getTime()) / msPerDay);
      count = diff > 0 ? diff : 0;
      break;
    }

    case 'weekly': {
      // count matching weekdays from start up to (not including) target
      let cur = new Date(start);
      while (isBefore(cur, target)) {
        if (getDay(cur) === chore.weeklyDayOfWeek) count++;
        cur = addDays(cur, 1);
      }
      break;
    }

    case 'monthly': {
      // count months from start up to (not including) target's month
      let cur = new Date(start.getFullYear(), start.getMonth(), 1);
      const targetMonth = new Date(target.getFullYear(), target.getMonth(), 1);
      while (isBefore(cur, targetMonth)) {
        // check that day exists in that month
        const daysInM = getDaysInMonth(cur);
        if ((chore.monthlyDay ?? 1) <= daysInM) {
          const occurrence = new Date(cur.getFullYear(), cur.getMonth(), chore.monthlyDay ?? 1);
          if (!isBefore(occurrence, start)) count++;
        }
        cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
      }
      break;
    }
  }

  return count;
}

/**
 * Returns all chore occurrences for a given year/month.
 */
export function generateMonthOccurrences(
  chores: Chore[],
  teamMembers: TeamMember[],
  completions: ChoreCompletion[],
  year: number,
  month: number, // 0-indexed (0=Jan)
): ChoreOccurrence[] {
  const results: ChoreOccurrence[] = [];

  const monthStart = startOfMonth(new Date(year, month, 1));
  const monthEnd = endOfMonth(monthStart);

  for (const chore of chores) {
    const start = parseISO(chore.startDate);
    const occurrenceDates: string[] = [];

    switch (chore.recurrence) {
      case 'none': {
        // only if startDate falls in this month
        if (
          !isBefore(start, monthStart) &&
          !isAfter(start, monthEnd)
        ) {
          occurrenceDates.push(chore.startDate);
        }
        break;
      }

      case 'daily': {
        let cur = new Date(Math.max(start.getTime(), monthStart.getTime()));
        while (!isAfter(cur, monthEnd)) {
          occurrenceDates.push(toDateStr(cur));
          cur = addDays(cur, 1);
        }
        break;
      }

      case 'weekly': {
        // find first matching weekday in month on/after start
        let cur = new Date(Math.max(start.getTime(), monthStart.getTime()));
        // advance to the correct day of week
        while (getDay(cur) !== chore.weeklyDayOfWeek) {
          cur = addDays(cur, 1);
          if (isAfter(cur, monthEnd)) break;
        }
        while (!isAfter(cur, monthEnd)) {
          occurrenceDates.push(toDateStr(cur));
          cur = addDays(cur, 7);
        }
        break;
      }

      case 'monthly': {
        const day = chore.monthlyDay ?? 1;
        const daysInM = getDaysInMonth(monthStart);
        if (day <= daysInM) {
          const occurrence = new Date(year, month, day);
          if (!isBefore(occurrence, start) && !isAfter(occurrence, monthEnd)) {
            occurrenceDates.push(toDateStr(occurrence));
          }
        }
        break;
      }
    }

    for (const dateStr of occurrenceDates) {
      const occurrenceCount = countOccurrencesBefore(chore, dateStr);
      let assignee: TeamMember | null = null;

      if (chore.assignedMemberIds.length > 0) {
        const idx = occurrenceCount % chore.assignedMemberIds.length;
        const memberId = chore.assignedMemberIds[idx];
        assignee = teamMembers.find((m) => m.id === memberId) ?? null;
      }

      const completion = completions.find(
        (c) => c.choreId === chore.id && c.date === dateStr,
      ) ?? null;

      results.push({
        date: dateStr,
        chore,
        assignee,
        isComplete: completion !== null,
        completion,
      });
    }
  }

  return results;
}

/** Group occurrences by date string */
export function groupByDate(
  occurrences: ChoreOccurrence[],
): Record<string, ChoreOccurrence[]> {
  const map: Record<string, ChoreOccurrence[]> = {};
  for (const occ of occurrences) {
    if (!map[occ.date]) map[occ.date] = [];
    map[occ.date].push(occ);
  }
  return map;
}
