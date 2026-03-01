import { Check } from 'lucide-react';
import type { ChoreOccurrence } from '../../types';

interface Props {
  occurrence: ChoreOccurrence;
  onToggle: (choreId: string, date: string, assigneeName?: string) => void;
}

export default function ChoreChip({ occurrence, onToggle }: Props) {
  const { chore, assignee, isComplete, date } = occurrence;

  const bgColor = assignee?.color ?? 'bg-gray-400';

  const handleClick = () => {
    onToggle(chore.id, date, assignee?.name);
  };

  return (
    <button
      onClick={handleClick}
      title={`${chore.title}${assignee ? ` — ${assignee.name}` : ''}${chore.description ? `\n${chore.description}` : ''}`}
      className={`
        w-full text-left px-1.5 py-0.5 rounded-full text-xs font-medium
        flex items-center gap-1 transition-all cursor-pointer
        ${bgColor} text-white
        ${isComplete ? 'opacity-40' : 'opacity-100 hover:opacity-80'}
      `}
    >
      {isComplete && <Check size={10} className="shrink-0" />}
      <span className={`truncate ${isComplete ? 'line-through' : ''}`}>
        {chore.title}
        {assignee && (
          <span className="ml-1 font-normal opacity-80">
            {assignee.name.split(' ')[0]}
          </span>
        )}
      </span>
    </button>
  );
}
