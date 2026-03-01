import { Users, Plus, ClipboardList } from 'lucide-react';

interface Props {
  onOpenTeam: () => void;
  onAddChore: () => void;
  onOpenLog: () => void;
}

export default function Header({ onOpenTeam, onAddChore, onOpenLog }: Props) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-xl">🏢</span>
        <h1 className="text-xl font-bold text-gray-800">Office Chores</h1>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenTeam}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <Users size={16} />
          Team
        </button>
        <button
          onClick={onAddChore}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus size={16} />
          Add Chore
        </button>
        <button
          onClick={onOpenLog}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ClipboardList size={16} />
          Log
        </button>
      </div>
    </header>
  );
}
