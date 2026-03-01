import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import type { TeamMember } from '../../types';

interface Props {
  teamMembers: TeamMember[];
  onAddMember: (name: string) => void;
  onRemoveMember: (id: string) => void;
  onClose: () => void;
}

export default function TeamMembersModal({ teamMembers, onAddMember, onRemoveMember, onClose }: Props) {
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddMember(trimmed);
    setNewName('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdd();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Team Members</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Member list */}
        <div className="p-4 flex flex-col gap-2 max-h-80 overflow-y-auto">
          {teamMembers.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No team members yet.</p>
          ) : (
            teamMembers.map((m) => (
              <div key={m.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50">
                <div className={`w-8 h-8 rounded-full ${m.color} flex items-center justify-center text-white text-sm font-bold`}>
                  {m.name[0].toUpperCase()}
                </div>
                <span className="flex-1 text-sm font-medium text-gray-700">{m.name}</span>
                <button
                  onClick={() => onRemoveMember(m.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                  title="Remove member"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Add member */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Member name…"
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            <button
              onClick={handleAdd}
              disabled={!newName.trim()}
              className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-sm font-medium"
            >
              <Plus size={15} />
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
