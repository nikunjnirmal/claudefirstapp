import { X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import type { Chore, ChoreCompletion } from '../../types';

interface Props {
  completions: ChoreCompletion[];
  chores: Chore[];
  onClose: () => void;
}

export default function CompletionLogModal({ completions, chores, onClose }: Props) {
  const getChoreTitle = (choreId: string) =>
    chores.find((c) => c.id === choreId)?.title ?? '(deleted chore)';

  const sorted = [...completions].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Completion Log</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Table */}
        <div className="overflow-y-auto flex-1">
          {sorted.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-12">No completions yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="text-left px-4 py-2.5 font-medium text-gray-500 text-xs uppercase tracking-wide">Chore</th>
                  <th className="text-left px-4 py-2.5 font-medium text-gray-500 text-xs uppercase tracking-wide">Occurrence Date</th>
                  <th className="text-left px-4 py-2.5 font-medium text-gray-500 text-xs uppercase tracking-wide">Completed By</th>
                  <th className="text-left px-4 py-2.5 font-medium text-gray-500 text-xs uppercase tracking-wide">Completed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sorted.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-800">{getChoreTitle(c.choreId)}</td>
                    <td className="px-4 py-2.5 text-gray-600">
                      {format(parseISO(c.date), 'MMM d, yyyy')}
                    </td>
                    <td className="px-4 py-2.5 text-gray-600">{c.completedByName ?? '—'}</td>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">
                      {format(parseISO(c.completedAt), 'MMM d, yyyy HH:mm')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {sorted.length > 0 && (
          <div className="p-3 border-t border-gray-100 text-right">
            <span className="text-xs text-gray-400">{sorted.length} completion{sorted.length !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
    </div>
  );
}
