import type { ChoreOccurrence } from '../../types';
import ChoreChip from './ChoreChip';

interface Props {
  day: number | null; // null = empty padding cell
  isToday: boolean;
  occurrences: ChoreOccurrence[];
  onToggle: (choreId: string, date: string, assigneeName?: string) => void;
}

export default function CalendarCell({ day, isToday, occurrences, onToggle }: Props) {
  if (day === null) {
    return <div className="bg-gray-50 border border-gray-100 min-h-24" />;
  }

  return (
    <div className={`border border-gray-200 min-h-24 p-1 flex flex-col gap-0.5 ${isToday ? 'bg-blue-50' : 'bg-white'}`}>
      <span
        className={`
          text-xs font-semibold self-end w-6 h-6 flex items-center justify-center rounded-full
          ${isToday ? 'bg-blue-500 text-white' : 'text-gray-500'}
        `}
      >
        {day}
      </span>
      <div className="flex flex-col gap-0.5 mt-0.5">
        {occurrences.map((occ) => (
          <ChoreChip
            key={`${occ.chore.id}-${occ.date}`}
            occurrence={occ}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
}
