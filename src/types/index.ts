export type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface TimeSlot {
  day: Day;
  period: number; // 1-indexed (e.g. 1 to 6)
  startTime: string; // e.g. "09:00"
  endTime: string; // e.g. "10:00"
  isBreak?: boolean;
  breakName?: string;
}

export interface Teacher {
  id: string;
  name: string;
  maxHoursPerWeek: number;
  unavailableSlots: string[]; // array of "Day-Period" strings, e.g. ["Monday-1", "Friday-4"]
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  weeklyPeriods: number;
  requiredRoomType: 'Lecture' | 'Lab';
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  type: 'Lecture' | 'Lab';
}

export interface SubjectAssignment {
  subjectId: string;
  teacherId: string;
}

export interface Section {
  id: string;
  name: string;
  assignments: SubjectAssignment[];
}

export interface TimetableCell {
  sectionId: string;
  subjectId: string;
  teacherId: string;
  roomId: string;
}

// Map of "sectionId" -> { "day-period" -> cell }
// e.g. { "sec-1": { "Monday-1": { sectionId: "sec-1", subjectId: "sub-1", teacherId: "teach-1", roomId: "room-1" } } }
export interface Timetable {
  [sectionId: string]: {
    [dayPeriod: string]: TimetableCell;
  };
}

export interface SolverConfig {
  populationSize: number;
  mutationRate: number;
  maxGenerations: number;
  constraintWeights: {
    teacherConflict: number;
    roomConflict: number;
    teacherAvailability: number;
    roomTypeMismatch: number;
    teacherGaps: number;
    subjectClustering: number;
  };
}

export interface SolverProgress {
  generation: number;
  fitness: number;
  totalConflicts: number;
  conflicts: string[];
  timetable: Timetable;
  isFinished: boolean;
}
