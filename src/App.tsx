import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { SolverPanel } from './components/SolverPanel';
import { TimetableGrid } from './components/TimetableGrid';
import { SettingsPanel } from './components/SettingsPanel';
import { useSolver } from './hooks/useSolver';
import { exportToPDF, exportToCSV } from './utils/exportUtils';
import { 
  MOCK_TEACHERS, 
  MOCK_SUBJECTS, 
  MOCK_ROOMS, 
  MOCK_SECTIONS, 
  DEFAULT_DAYS,
  generateTimeSlots 
} from './utils/mockData';
import { Teacher, Subject, Room, Section, Day, SolverConfig, Timetable } from './types';

const LOCAL_STORAGE_KEY_PREFIX = 'chronos_ai_';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Core School Setup State
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [days] = useState<Day[]>(DEFAULT_DAYS);
  const [timeSlots] = useState(() => generateTimeSlots(DEFAULT_DAYS));

  // Solver Configuration State
  const [config, setConfig] = useState<SolverConfig>({
    populationSize: 80,
    mutationRate: 0.15,
    maxGenerations: 600,
    constraintWeights: {
      teacherConflict: 100,
      roomConflict: 100,
      teacherAvailability: 100,
      roomTypeMismatch: 100,
      teacherGaps: 5,
      subjectClustering: 4,
    },
  });

  // Timetable State (Best evolved schedule)
  const [timetable, setTimetable] = useState<Timetable>({});

  // Solver Worker Hook
  const { isSolving, progress, fitnessHistory, startSolver, stopSolver } = useSolver();

  // Load state from local storage on mount
  useEffect(() => {
    try {
      const storedTeachers = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}teachers`);
      const storedSubjects = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}subjects`);
      const storedRooms = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}rooms`);
      const storedSections = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}sections`);
      const storedConfig = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}config`);
      const storedTimetable = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX}timetable`);

      if (storedTeachers) setTeachers(JSON.parse(storedTeachers));
      if (storedSubjects) setSubjects(JSON.parse(storedSubjects));
      if (storedRooms) setRooms(JSON.parse(storedRooms));
      if (storedSections) setSections(JSON.parse(storedSections));
      if (storedConfig) setConfig(JSON.parse(storedConfig));
      if (storedTimetable) setTimetable(JSON.parse(storedTimetable));
    } catch (e) {
      console.error('Failed to load local storage state:', e);
    }
  }, []);

  // Sync state to local storage on changes
  useEffect(() => {
    if (teachers.length > 0) localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}teachers`, JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    if (subjects.length > 0) localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}subjects`, JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    if (rooms.length > 0) localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}rooms`, JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    if (sections.length > 0) localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}sections`, JSON.stringify(sections));
  }, [sections]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}config`, JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    if (Object.keys(timetable).length > 0) {
      localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX}timetable`, JSON.stringify(timetable));
    }
  }, [timetable]);

  // Handle updates stream from the solver worker
  useEffect(() => {
    if (progress && progress.timetable) {
      setTimetable(progress.timetable);
    }
  }, [progress]);

  const loadSampleData = () => {
    setTeachers(MOCK_TEACHERS);
    setSubjects(MOCK_SUBJECTS);
    setRooms(MOCK_ROOMS);
    setSections(MOCK_SECTIONS);
    setTimetable({});
    localStorage.removeItem(`${LOCAL_STORAGE_KEY_PREFIX}timetable`);
  };

  const resetAllData = () => {
    if (window.confirm('Are you sure you want to delete all configured data and generated schedules?')) {
      stopSolver();
      setTeachers([]);
      setSubjects([]);
      setRooms([]);
      setSections([]);
      setTimetable({});
      localStorage.clear();
    }
  };

  const handleStartSolver = () => {
    // Basic verification of configurations before launching worker
    if (teachers.length === 0 || subjects.length === 0 || sections.length === 0 || rooms.length === 0) {
      alert('Cannot run solver! Ensure you have at least one teacher, subject, room, and section registered.');
      return;
    }

    // Verify there are assignments made to sections
    const hasAssignments = sections.some((s) => s.assignments.length > 0);
    if (!hasAssignments) {
      alert('Cannot run solver! Assign some subjects and teachers to sections in the Data Registry tab first.');
      return;
    }

    // Switch view to watch the AI progress
    setActiveTab('solver');
    startSolver(teachers, subjects, sections, rooms, timeSlots, config);
  };

  const handlePDFExport = (viewType: 'section' | 'teacher' | 'room', targetId: string) => {
    exportToPDF(viewType, targetId, timetable, teachers, subjects, rooms, sections, timeSlots, days);
  };

  const handleCSVExport = (viewType: 'section' | 'teacher' | 'room', targetId: string) => {
    exportToCSV(viewType, targetId, timetable, teachers, subjects, rooms, sections, timeSlots, days);
  };

  const hasData = teachers.length > 0 && subjects.length > 0 && rooms.length > 0 && sections.length > 0;

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isSolving={isSolving} />

      {/* Main View Area */}
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <Dashboard
            teachers={teachers}
            setTeachers={setTeachers}
            subjects={subjects}
            setSubjects={setSubjects}
            rooms={rooms}
            setRooms={setRooms}
            sections={sections}
            setSections={setSections}
            timeSlots={timeSlots}
            days={days}
            loadSampleData={loadSampleData}
            resetAllData={resetAllData}
          />
        )}

        {activeTab === 'solver' && (
          <SolverPanel
            isSolving={isSolving}
            progress={progress}
            fitnessHistory={fitnessHistory}
            onStart={handleStartSolver}
            onStop={stopSolver}
            hasData={hasData}
          />
        )}

        {activeTab === 'timetable' && (
          <TimetableGrid
            timetable={timetable}
            setTimetable={setTimetable}
            teachers={teachers}
            subjects={subjects}
            rooms={rooms}
            sections={sections}
            timeSlots={timeSlots}
            days={days}
            onExportPDF={handlePDFExport}
            onExportCSV={handleCSVExport}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPanel config={config} setConfig={setConfig} />
        )}
      </main>
    </div>
  );
}
