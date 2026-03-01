export interface TeamMember {
  id: string;
  name: string;
  color: string; // tailwind bg color class
}

export interface Chore {
  id: string;
  title: string;
  description?: string;
  startDate: string; // YYYY-MM-DD
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
  weeklyDayOfWeek?: number; // 0=Sun … 6=Sat
  monthlyDay?: number; // 1–31
  assignedMemberIds: string[]; // rotation order
}

export interface ChoreCompletion {
  id: string;
  choreId: string;
  date: string; // YYYY-MM-DD occurrence date
  completedAt: string; // ISO timestamp
  completedByName?: string;
}

export interface AppState {
  teamMembers: TeamMember[];
  chores: Chore[];
  completions: ChoreCompletion[];
}

export interface ChoreOccurrence {
  date: string; // YYYY-MM-DD
  chore: Chore;
  assignee: TeamMember | null;
  isComplete: boolean;
  completion: ChoreCompletion | null;
}
