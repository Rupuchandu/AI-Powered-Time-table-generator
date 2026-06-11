import { Teacher, Subject, Room, Section, Timetable, SolverConfig, TimetableCell, Day, TimeSlot } from '../types';

// Polyfill for self in case we run in environments that need it
const ctx: Worker = self as any;

interface Individual {
  // Map of sectionId -> array of length numActiveSlots
  schedule: { [sectionId: string]: (TimetableCell | null)[] };
  fitness: number;
  penalties: {
    teacherConflict: number;
    roomConflict: number;
    teacherAvailability: number;
    roomTypeMismatch: number;
    teacherGaps: number;
    subjectClustering: number;
  };
  totalConflicts: number;
  conflictDetails: string[];
}

// Help state
let teachers: Teacher[] = [];
let subjects: Subject[] = [];
let sections: Section[] = [];
let rooms: Room[] = [];
let activeSlots: { day: Day; period: number }[] = [];
let config: SolverConfig;

// Setup room categories for fast retrieval during initialization/mutation
let lectureRooms: Room[] = [];
let labRooms: Room[] = [];

// Listen for messages from the main thread
ctx.addEventListener('message', (event) => {
  const { type, data } = event.data;

  if (type === 'START') {
    teachers = data.teachers;
    subjects = data.subjects;
    sections = data.sections;
    rooms = data.rooms;
    config = data.config;

    // Filter out break slots to schedule only active slots
    const allSlots: TimeSlot[] = data.timeSlots;
    activeSlots = allSlots
      .filter((slot) => !slot.isBreak)
      .map((slot) => ({ day: slot.day, period: slot.period }));

    lectureRooms = rooms.filter((r) => r.type === 'Lecture');
    labRooms = rooms.filter((r) => r.type === 'Lab');

    runSolver();
  }
});

// Helper: Shuffle array in place
function shuffle<T>(array: T[]): T[] {
  let currentIndex = array.length;
  while (currentIndex !== 0) {
    const randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

// Helper: Pick a random room of a given type
function getRandomRoom(type: 'Lecture' | 'Lab'): Room | null {
  const roomList = type === 'Lab' ? labRooms : lectureRooms;
  if (roomList.length === 0) return null;
  return roomList[Math.floor(Math.random() * roomList.length)];
}

// Generate a random schedule for a single section
function generateSectionSchedule(section: Section): (TimetableCell | null)[] {
  const slots: (TimetableCell | null)[] = [];

  // Compile list of required subject slots
  section.assignments.forEach((assignment) => {
    const subject = subjects.find((s) => s.id === assignment.subjectId);
    if (!subject) return;

    for (let i = 0; i < subject.weeklyPeriods; i++) {
      // Pick a placeholder room first (will be randomized)
      const room = getRandomRoom(subject.requiredRoomType);
      slots.push({
        sectionId: section.id,
        subjectId: subject.id,
        teacherId: assignment.teacherId,
        roomId: room ? room.id : '',
      });
    }
  });

  // Fill remaining slots with null to match the active slots length
  while (slots.length < activeSlots.length) {
    slots.push(null);
  }

  // If we have more required periods than slots, truncate (should be checked in UI config validation)
  if (slots.length > activeSlots.length) {
    slots.length = activeSlots.length;
  }

  // Shuffle the slots
  return shuffle(slots);
}

// Initialize population
function initializePopulation(size: number): Individual[] {
  const population: Individual[] = [];
  for (let i = 0; i < size; i++) {
    const schedule: { [sectionId: string]: (TimetableCell | null)[] } = {};
    sections.forEach((section) => {
      schedule[section.id] = generateSectionSchedule(section);
    });
    population.push(evaluateIndividual(schedule));
  }
  return population;
}

// Evaluate fitness and count conflicts
function evaluateIndividual(schedule: { [sectionId: string]: (TimetableCell | null)[] }): Individual {
  let teacherConflict = 0;
  let roomConflict = 0;
  let teacherAvailability = 0;
  let roomTypeMismatch = 0;
  let teacherGaps = 0;
  let subjectClustering = 0;

  const conflictDetails: string[] = [];

  const numSlots = activeSlots.length;

  // 1. Check slot-based conflicts (Teacher conflict, Room conflict, Teacher Availability, Room Type Mismatch)
  for (let s = 0; s < numSlots; s++) {
    const slot = activeSlots[s];
    const slotKey = `${slot.day}-${slot.period}`;

    const teachersInSlot: { [teacherId: string]: string[] } = {}; // teacherId -> sectionNames
    const roomsInSlot: { [roomId: string]: string[] } = {}; // roomId -> sectionNames

    sections.forEach((section) => {
      const cell = schedule[section.id][s];
      if (!cell) return;

      const teacher = teachers.find((t) => t.id === cell.teacherId);
      const subject = subjects.find((sub) => sub.id === cell.subjectId);
      const room = rooms.find((r) => r.id === cell.roomId);

      // A. Teacher Availability Check
      if (teacher && teacher.unavailableSlots.includes(slotKey)) {
        teacherAvailability++;
        conflictDetails.push(
          `Teacher Availability: ${teacher.name} is scheduled for ${section.name} on ${slot.day} Period ${slot.period} but is marked Unavailable.`
        );
      }

      // B. Room Type Mismatch Check
      if (subject && room) {
        if (subject.requiredRoomType !== room.type) {
          roomTypeMismatch++;
          conflictDetails.push(
            `Room Mismatch: ${subject.name} (requires ${subject.requiredRoomType}) is scheduled in ${room.name} (${room.type}) for ${section.name} on ${slot.day} Period ${slot.period}.`
          );
        }
      }

      // C. Collect teachers in this slot for conflict check
      if (cell.teacherId) {
        if (!teachersInSlot[cell.teacherId]) {
          teachersInSlot[cell.teacherId] = [];
        }
        teachersInSlot[cell.teacherId].push(section.name);
      }

      // D. Collect rooms in this slot for conflict check
      if (cell.roomId) {
        if (!roomsInSlot[cell.roomId]) {
          roomsInSlot[cell.roomId] = [];
        }
        roomsInSlot[cell.roomId].push(section.name);
      }
    });

    // Check for double bookings in the current slot
    Object.keys(teachersInSlot).forEach((teacherId) => {
      const assignedSections = teachersInSlot[teacherId];
      if (assignedSections.length > 1) {
        const teacher = teachers.find((t) => t.id === teacherId);
        const name = teacher ? teacher.name : 'Unknown';
        teacherConflict += assignedSections.length - 1;
        conflictDetails.push(
          `Teacher Conflict: ${name} is double-booked on ${slot.day} Period ${slot.period} for sections: ${assignedSections.join(', ')}.`
        );
      }
    });

    Object.keys(roomsInSlot).forEach((roomId) => {
      const assignedSections = roomsInSlot[roomId];
      if (assignedSections.length > 1) {
        const room = rooms.find((r) => r.id === roomId);
        const name = room ? room.name : 'Unknown';
        roomConflict += assignedSections.length - 1;
        conflictDetails.push(
          `Room Conflict: Room ${name} is double-booked on ${slot.day} Period ${slot.period} for sections: ${assignedSections.join(', ')}.`
        );
      }
    });
  }

  // 2. Check Section-based Soft Constraints (Subject Clustering)
  sections.forEach((section) => {
    const secSchedule = schedule[section.id];

    // Check subject clustering per day
    const daySubjects: { [day: string]: { [subjectId: string]: number[] } } = {};

    for (let s = 0; s < numSlots; s++) {
      const slot = activeSlots[s];
      const cell = secSchedule[s];
      if (!cell) continue;

      if (!daySubjects[slot.day]) {
        daySubjects[slot.day] = {};
      }
      if (!daySubjects[slot.day][cell.subjectId]) {
        daySubjects[slot.day][cell.subjectId] = [];
      }
      daySubjects[slot.day][cell.subjectId].push(slot.period);
    }

    Object.keys(daySubjects).forEach((day) => {
      const subjectsInDay = daySubjects[day];
      Object.keys(subjectsInDay).forEach((subId) => {
        const periods = subjectsInDay[subId].sort((a, b) => a - b);
        if (periods.length > 1) {
          // Check if there are non-consecutive periods of the same subject on the same day
          let consecutive = true;
          for (let p = 0; p < periods.length - 1; p++) {
            if (periods[p + 1] - periods[p] > 1) {
              consecutive = false;
              break;
            }
          }
          if (!consecutive) {
            subjectClustering++;
            const subject = subjects.find((sub) => sub.id === subId);
            const subName = subject ? subject.name : 'Unknown';
            conflictDetails.push(
              `Subject Clustering (Soft): ${section.name} has non-consecutive classes of ${subName} on ${day} (Periods ${periods.join(', ')}).`
            );
          }
        }
      });
    });
  });

  // 3. Check Teacher-based Soft Constraints (Teacher schedule gaps)
  teachers.forEach((teacher) => {
    // Collect teacher's active slots grouped by day
    const teacherDays: { [day: string]: number[] } = {};

    sections.forEach((section) => {
      const secSchedule = schedule[section.id];
      for (let s = 0; s < numSlots; s++) {
        const slot = activeSlots[s];
        const cell = secSchedule[s];
        if (cell && cell.teacherId === teacher.id) {
          if (!teacherDays[slot.day]) {
            teacherDays[slot.day] = [];
          }
          if (!teacherDays[slot.day].includes(slot.period)) {
            teacherDays[slot.day].push(slot.period);
          }
        }
      }
    });

    Object.keys(teacherDays).forEach((day) => {
      const periods = teacherDays[day].sort((a, b) => a - b);
      if (periods.length > 1) {
        // Calculate gaps between first and last period of teaching
        const start = periods[0];
        const end = periods[periods.length - 1];
        let gaps = 0;
        for (let p = start + 1; p < end; p++) {
          if (!periods.includes(p)) {
            gaps++;
          }
        }
        if (gaps > 0) {
          teacherGaps += gaps;
          conflictDetails.push(
            `Teacher Gaps (Soft): ${teacher.name} has ${gaps} period gap(s) in their teaching schedule on ${day}.`
          );
        }
      }
    });
  });

  // Calculate total penalty weighted
  const w = config.constraintWeights;
  const penalty =
    teacherConflict * w.teacherConflict +
    roomConflict * w.roomConflict +
    teacherAvailability * w.teacherAvailability +
    roomTypeMismatch * w.roomTypeMismatch +
    teacherGaps * w.teacherGaps +
    subjectClustering * w.subjectClustering;

  const totalConflicts = teacherConflict + roomConflict + teacherAvailability + roomTypeMismatch;

  // Fitness calculation (higher is better, ranges 0 to 1)
  const fitness = 1.0 / (1.0 + penalty);

  return {
    schedule,
    fitness,
    penalties: {
      teacherConflict,
      roomConflict,
      teacherAvailability,
      roomTypeMismatch,
      teacherGaps,
      subjectClustering,
    },
    totalConflicts,
    conflictDetails,
  };
}

// Convert chromosome layout into the target Timetable type for UI
function buildTimetableResult(schedule: { [sectionId: string]: (TimetableCell | null)[] }): Timetable {
  const timetable: Timetable = {};

  sections.forEach((section) => {
    timetable[section.id] = {};
    const secSchedule = schedule[section.id];
    for (let s = 0; s < activeSlots.length; s++) {
      const slot = activeSlots[s];
      const cell = secSchedule[s];
      if (cell) {
        const slotKey = `${slot.day}-${slot.period}`;
        timetable[section.id][slotKey] = cell;
      }
    }
  });

  return timetable;
}

// Genetic Crossover: Uniform Crossover at Section Level
function crossover(parent1: Individual, parent2: Individual): Individual {
  const childSchedule: { [sectionId: string]: (TimetableCell | null)[] } = {};

  sections.forEach((section) => {
    // 50% chance to inherit section schedule from parent1, 50% from parent2
    if (Math.random() < 0.5) {
      childSchedule[section.id] = [...parent1.schedule[section.id]];
    } else {
      childSchedule[section.id] = [...parent2.schedule[section.id]];
    }
  });

  return evaluateIndividual(childSchedule);
}

// Genetic Mutation
function mutate(individual: Individual, rate: number): Individual {
  const mutatedSchedule: { [sectionId: string]: (TimetableCell | null)[] } = {};

  sections.forEach((section) => {
    const slots = [...individual.schedule[section.id]];

    if (Math.random() < rate) {
      // Choose a mutation type
      const mutationType = Math.random();

      if (mutationType < 0.6) {
        // Swap Mutation: Swap two slots in this section
        const idx1 = Math.floor(Math.random() * slots.length);
        const idx2 = Math.floor(Math.random() * slots.length);
        if (idx1 !== idx2) {
          const temp = slots[idx1];
          slots[idx1] = slots[idx2];
          slots[idx2] = temp;
        }
      } else {
        // Room Mutation: Find a non-empty slot and change its room to another valid room of same type
        const nonNullIndices = slots
          .map((cell, idx) => (cell !== null ? idx : -1))
          .filter((idx) => idx !== -1);

        if (nonNullIndices.length > 0) {
          const randomIdx = nonNullIndices[Math.floor(Math.random() * nonNullIndices.length)];
          const cell = slots[randomIdx];

          if (cell) {
            const subject = subjects.find((s) => s.id === cell.subjectId);
            if (subject) {
              const newRoom = getRandomRoom(subject.requiredRoomType);
              if (newRoom) {
                slots[randomIdx] = {
                  ...cell,
                  roomId: newRoom.id,
                };
              }
            }
          }
        }
      }
    }

    mutatedSchedule[section.id] = slots;
  });

  return evaluateIndividual(mutatedSchedule);
}

// Tournament selection
function selectParent(population: Individual[], k = 5): Individual {
  let best: Individual = population[Math.floor(Math.random() * population.length)];
  for (let i = 1; i < k; i++) {
    const ind = population[Math.floor(Math.random() * population.length)];
    if (ind.fitness > best.fitness) {
      best = ind;
    }
  }
  return best;
}

// Main Solver Loop
function runSolver() {
  let population = initializePopulation(config.populationSize);
  population.sort((a, b) => b.fitness - a.fitness);

  let bestIndividual = population[0];
  let generation = 0;
  let sameFitnessCount = 0;
  let lastFitness = 0;

  let isStopping = false;

  // Handle messages to control Solver mid-run
  const controlHandler = (e: MessageEvent) => {
    const { type } = e.data;
    if (type === 'STOP') {
      isStopping = true;
      ctx.removeEventListener('message', controlHandler);
    }
  };
  ctx.addEventListener('message', controlHandler);

  const maxGen = config.maxGenerations;
  const eliteSize = Math.max(1, Math.floor(config.populationSize * 0.05)); // 5% elite

  function step() {
    if (isStopping || generation >= maxGen || bestIndividual.fitness === 1.0) {
      // Finish
      ctx.postMessage({
        type: 'SUCCESS',
        data: {
          generation,
          fitness: bestIndividual.fitness,
          totalConflicts: bestIndividual.totalConflicts,
          conflicts: bestIndividual.conflictDetails,
          timetable: buildTimetableResult(bestIndividual.schedule),
          isFinished: true,
        },
      });
      return;
    }

    const nextPopulation: Individual[] = [];

    // 1. Elitism: Keep top solutions
    for (let i = 0; i < eliteSize; i++) {
      nextPopulation.push(population[i]);
    }

    // 2. Generate remaining population through crossover & mutation
    while (nextPopulation.length < config.populationSize) {
      const parent1 = selectParent(population);
      const parent2 = selectParent(population);
      let child = crossover(parent1, parent2);
      child = mutate(child, config.mutationRate);
      nextPopulation.push(child);
    }

    population = nextPopulation;
    population.sort((a, b) => b.fitness - a.fitness);
    bestIndividual = population[0];
    generation++;

    // Check if convergence stalled (early stopping if fitness doesn't improve for 300 generations and we have a very good fitness)
    if (bestIndividual.fitness === lastFitness) {
      sameFitnessCount++;
    } else {
      sameFitnessCount = 0;
      lastFitness = bestIndividual.fitness;
    }

    // Post progress every 10 generations (or if optimal reached) to throttle communication overhead
    if (generation % 10 === 0 || bestIndividual.fitness === 1.0) {
      ctx.postMessage({
        type: 'PROGRESS',
        data: {
          generation,
          fitness: bestIndividual.fitness,
          totalConflicts: bestIndividual.totalConflicts,
          conflicts: bestIndividual.conflictDetails.slice(0, 15), // cap displayed conflicts in progress
          timetable: buildTimetableResult(bestIndividual.schedule),
          isFinished: false,
        },
      });
    }

    // Yield control to Web Worker event loop to handle potential 'STOP' message
    setTimeout(step, 0);
  }

  // Start evolution loop
  step();
}
