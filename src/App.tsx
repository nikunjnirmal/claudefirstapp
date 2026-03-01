import { useState } from 'react';
import { useAppState } from './hooks/useAppState';
import Header from './components/Header';
import MonthCalendar from './components/Calendar/MonthCalendar';
import TeamMembersModal from './components/Modals/TeamMembersModal';
import ChoreFormModal from './components/Modals/ChoreFormModal';
import CompletionLogModal from './components/Modals/CompletionLogModal';

type Modal = 'team' | 'addChore' | 'log' | null;

export default function App() {
  const { state, addMember, removeMember, addChore, toggleComplete } = useAppState();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed

  const [activeModal, setActiveModal] = useState<Modal>(null);

  const prevMonth = () => {
    if (month === 0) { setYear((y) => y - 1); setMonth(11); }
    else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setYear((y) => y + 1); setMonth(0); }
    else setMonth((m) => m + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        onOpenTeam={() => setActiveModal('team')}
        onAddChore={() => setActiveModal('addChore')}
        onOpenLog={() => setActiveModal('log')}
      />

      <main className="flex-1">
        <MonthCalendar
          year={year}
          month={month}
          chores={state.chores}
          teamMembers={state.teamMembers}
          completions={state.completions}
          onPrevMonth={prevMonth}
          onNextMonth={nextMonth}
          onToggle={toggleComplete}
        />
      </main>

      {activeModal === 'team' && (
        <TeamMembersModal
          teamMembers={state.teamMembers}
          onAddMember={addMember}
          onRemoveMember={removeMember}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'addChore' && (
        <ChoreFormModal
          teamMembers={state.teamMembers}
          onSave={addChore}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'log' && (
        <CompletionLogModal
          completions={state.completions}
          chores={state.chores}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}
