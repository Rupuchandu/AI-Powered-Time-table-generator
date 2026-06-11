import { Teacher, Subject, Room, Section, Day, TimeSlot } from '../types';

export const DEFAULT_DAYS: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const DEFAULT_TIME_SLOTS: TimeSlot[] = [
  { day: 'Monday', period: 1, startTime: '09:00', endTime: '10:00' },
  { day: 'Monday', period: 2, startTime: '10:00', endTime: '11:00' },
  { day: 'Monday', period: 3, startTime: '11:15', endTime: '12:15' },
  { day: 'Monday', period: 4, startTime: '12:15', endTime: '01:15', isBreak: true, breakName: 'Lunch Break' },
  { day: 'Monday', period: 5, startTime: '02:00', endTime: '03:00' },
  { day: 'Monday', period: 6, startTime: '03:00', endTime: '04:00' },
];

// Replicate slots for all days dynamically
export const generateTimeSlots = (days: Day[]): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const baseSlots = [
    { period: 1, startTime: '09:00', endTime: '10:00' },
    { period: 2, startTime: '10:00', endTime: '11:00' },
    { period: 3, startTime: '11:15', endTime: '12:15' },
    { period: 4, startTime: '12:15', endTime: '01:15', isBreak: true, breakName: 'Lunch Break' },
    { period: 5, startTime: '02:00', endTime: '03:00' },
    { period: 6, startTime: '03:00', endTime: '04:00' },
  ];

  days.forEach(day => {
    baseSlots.forEach(base => {
      slots.push({
        day,
        ...base
      });
    });
  });

  return slots;
};

export const MOCK_TEACHERS: Teacher[] = [
  { id: 't1', name: 'Prof. Alan Turing', maxHoursPerWeek: 16, unavailableSlots: ['Monday-1', 'Wednesday-1'] },
  { id: 't2', name: 'Prof. Grace Hopper', maxHoursPerWeek: 16, unavailableSlots: ['Friday-5', 'Friday-6'] },
  { id: 't3', name: 'Dr. Ada Lovelace', maxHoursPerWeek: 20, unavailableSlots: ['Tuesday-2', 'Tuesday-3'] },
  { id: 't4', name: 'Dr. Richard Feynman', maxHoursPerWeek: 12, unavailableSlots: ['Thursday-5', 'Thursday-6'] },
  { id: 't5', name: 'Dr. Katherine Johnson', maxHoursPerWeek: 18, unavailableSlots: ['Monday-5', 'Monday-6'] },
  { id: 't6', name: 'Prof. Claude Shannon', maxHoursPerWeek: 14, unavailableSlots: ['Wednesday-5', 'Wednesday-6'] },
  { id: 't7', name: 'Dr. Tim Berners-Lee', maxHoursPerWeek: 16, unavailableSlots: ['Thursday-1', 'Thursday-2'] },
  { id: 't8', name: 'Prof. Barbara Liskov', maxHoursPerWeek: 16, unavailableSlots: [] }
];

export const MOCK_SUBJECTS: Subject[] = [
  { id: 's1', name: 'Data Structures & Algorithms', code: 'CSE-101', weeklyPeriods: 4, requiredRoomType: 'Lecture' },
  { id: 's2', name: 'Operating Systems', code: 'CSE-102', weeklyPeriods: 3, requiredRoomType: 'Lecture' },
  { id: 's3', name: 'Database Management Systems', code: 'CSE-103', weeklyPeriods: 3, requiredRoomType: 'Lecture' },
  { id: 's4', name: 'Machine Learning', code: 'CSE-104', weeklyPeriods: 4, requiredRoomType: 'Lecture' },
  { id: 's5', name: 'Computer Networks', code: 'CSE-105', weeklyPeriods: 3, requiredRoomType: 'Lecture' },
  { id: 's6', name: 'Theory of Computation', code: 'CSE-106', weeklyPeriods: 3, requiredRoomType: 'Lecture' },
  { id: 's7', name: 'Software Engineering', code: 'CSE-107', weeklyPeriods: 2, requiredRoomType: 'Lecture' },
  { id: 's8', name: 'DSA Practical Lab', code: 'CSE-101L', weeklyPeriods: 2, requiredRoomType: 'Lab' },
  { id: 's9', name: 'DBMS Practical Lab', code: 'CSE-103L', weeklyPeriods: 2, requiredRoomType: 'Lab' },
  { id: 's10', name: 'Network Programming Lab', code: 'CSE-105L', weeklyPeriods: 2, requiredRoomType: 'Lab' }
];

export const MOCK_ROOMS: Room[] = [
  { id: 'r1', name: 'Lecture Hall 101', capacity: 60, type: 'Lecture' },
  { id: 'r2', name: 'Lecture Hall 102', capacity: 60, type: 'Lecture' },
  { id: 'r3', name: 'Seminar Room 201', capacity: 40, type: 'Lecture' },
  { id: 'r4', name: 'Advanced Computing Lab 1', capacity: 30, type: 'Lab' },
  { id: 'r5', name: 'Network Systems Lab 2', capacity: 30, type: 'Lab' }
];

export const MOCK_SECTIONS: Section[] = [
  {
    id: 'sec1',
    name: 'CS-A (3rd Year)',
    assignments: [
      { subjectId: 's1', teacherId: 't1' }, // DSA - Turing
      { subjectId: 's2', teacherId: 't2' }, // OS - Hopper
      { subjectId: 's3', teacherId: 't3' }, // DBMS - Lovelace
      { subjectId: 's5', teacherId: 't7' }, // Networks - Berners-Lee
      { subjectId: 's6', teacherId: 't6' }, // TOC - Shannon
      { subjectId: 's8', teacherId: 't1' }, // DSA Lab - Turing
      { subjectId: 's9', teacherId: 't3' }  // DBMS Lab - Lovelace
    ]
  },
  {
    id: 'sec2',
    name: 'CS-B (3rd Year)',
    assignments: [
      { subjectId: 's1', teacherId: 't8' }, // DSA - Liskov
      { subjectId: 's2', teacherId: 't2' }, // OS - Hopper
      { subjectId: 's3', teacherId: 't5' }, // DBMS - Johnson
      { subjectId: 's4', teacherId: 't4' }, // ML - Feynman
      { subjectId: 's7', teacherId: 't6' }, // SE - Shannon
      { subjectId: 's8', teacherId: 't8' }, // DSA Lab - Liskov
      { subjectId: 's10', teacherId: 't7' } // Net Lab - Berners-Lee
    ]
  },
  {
    id: 'sec3',
    name: 'AI & DS (4th Year)',
    assignments: [
      { subjectId: 's4', teacherId: 't4' }, // ML - Feynman
      { subjectId: 's3', teacherId: 't3' }, // DBMS - Lovelace
      { subjectId: 's5', teacherId: 't7' }, // Networks - Berners-Lee
      { subjectId: 's6', teacherId: 't6' }, // TOC - Shannon
      { subjectId: 's1', teacherId: 't1' }, // DSA - Turing
      { subjectId: 's9', teacherId: 't3' }, // DBMS Lab - Lovelace
      { subjectId: 's10', teacherId: 't7' } // Net Lab - Berners-Lee
    ]
  }
];
