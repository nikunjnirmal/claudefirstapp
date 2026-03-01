import { useState } from 'react';
import { X, GripVertical } from 'lucide-react';
import type { Chore, TeamMember } from '../../types';
import { format } from 'date-fns';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface Props {
  chore?: Chore; // undefined = new chore
  teamMembers: TeamMember[];
  onSave: (chore: Omit<Chore, 'id'>) => void;
  onClose: () => void;
}

export default function ChoreFormModal({ chore, teamMembers, onSave, onClose }: Props) {
  const today = format(new Date(), 'yyyy-MM-dd');

  const [title, setTitle] = useState(chore?.title ?? '');
  const [description, setDescription] = useState(chore?.description ?? '');
  const [startDate, setStartDate] = useState(chore?.startDate ?? today);
  const [recurrence, setRecurrence] = useState<Chore['recurrence']>(chore?.recurrence ?? 'weekly');
  const [weeklyDayOfWeek, setWeeklyDayOfWeek] = useState(chore?.weeklyDayOfWeek ?? 1);
  const [monthlyDay, setMonthlyDay] = useState(chore?.monthlyDay ?? 1);
  const [assignedMemberIds, setAssignedMemberIds] = useState<string[]>(
    chore?.assignedMemberIds ?? teamMembers.map((m) => m.id),
  );
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const toggleMember = (id: string) => {
    setAssignedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
  };

  // Drag-to-reorder for assignee rotation
  const handleDragStart = (idx: number) => setDragIdx(idx);
  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    setAssignedMemberIds((prev) => {
      const arr = [...prev];
      const [moved] = arr.splice(dragIdx, 1);
      arr.splice(idx, 0, moved);
      return arr;
    });
    setDragIdx(idx);
  };
  const handleDragEnd = () => setDragIdx(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      startDate,
      recurrence,
      weeklyDayOfWeek: recurrence === 'weekly' ? weeklyDayOfWeek : undefined,
      monthlyDay: recurrence === 'monthly' ? monthlyDay : undefined,
      assignedMemberIds,
    });
    onClose();
  };

  const assignedMembersOrdered = assignedMemberIds
    .map((id) => teamMembers.find((m) => m.id === id))
    .filter(Boolean) as TeamMember[];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">{chore ? 'Edit Chore' : 'New Chore'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 overflow-y-auto">
          {/* Title */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Clean break room"
              required
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Additional details…"
              rows={2}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Start date */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Recurrence */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Recurrence</label>
            <select
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as Chore['recurrence'])}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="none">One-time</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          {/* Weekly config */}
          {recurrence === 'weekly' && (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Day of Week</label>
              <select
                value={weeklyDayOfWeek}
                onChange={(e) => setWeeklyDayOfWeek(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {DAY_NAMES.map((name, idx) => (
                  <option key={idx} value={idx}>{name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Monthly config */}
          {recurrence === 'monthly' && (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Day of Month</label>
              <input
                type="number"
                min={1}
                max={31}
                value={monthlyDay}
                onChange={(e) => setMonthlyDay(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-24"
              />
            </div>
          )}

          {/* Assignees */}
          {teamMembers.length > 0 && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">
                Assignee Rotation
                <span className="ml-1 text-xs text-gray-400">(drag to reorder)</span>
              </label>

              {/* All members as checkboxes */}
              <div className="flex flex-wrap gap-2">
                {teamMembers.map((m) => {
                  const selected = assignedMemberIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMember(m.id)}
                      className={`
                        px-2.5 py-1 rounded-full text-xs font-medium transition-all
                        ${selected ? `${m.color} text-white` : 'bg-gray-100 text-gray-500'}
                      `}
                    >
                      {m.name}
                    </button>
                  );
                })}
              </div>

              {/* Rotation order (draggable) */}
              {assignedMembersOrdered.length > 1 && (
                <div className="flex flex-col gap-1 mt-1">
                  <p className="text-xs text-gray-400">Rotation order:</p>
                  {assignedMembersOrdered.map((m, idx) => (
                    <div
                      key={m.id}
                      draggable
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={(e) => handleDragOver(e, idx)}
                      onDragEnd={handleDragEnd}
                      className="flex items-center gap-2 p-1.5 bg-gray-50 rounded-lg cursor-grab active:cursor-grabbing"
                    >
                      <GripVertical size={14} className="text-gray-400" />
                      <div className={`w-5 h-5 rounded-full ${m.color} flex items-center justify-center text-white text-xs font-bold`}>
                        {m.name[0].toUpperCase()}
                      </div>
                      <span className="text-xs text-gray-700">{m.name}</span>
                      <span className="ml-auto text-xs text-gray-400">#{idx + 1}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {teamMembers.length === 0 && (
            <p className="text-xs text-gray-400">Add team members first to assign this chore.</p>
          )}
        </form>

        {/* Footer */}
        <div className="flex gap-2 p-4 border-t border-gray-200 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {chore ? 'Save Changes' : 'Add Chore'}
          </button>
        </div>
      </div>
    </div>
  );
}
