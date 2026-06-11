import React, { useState } from 'react';
import { 
  UserPlus, 
  BookOpen, 
  Home, 
  Users, 
  Trash2, 
  Plus,
  RefreshCw,
  Clock
} from 'lucide-react';
import { Teacher, Subject, Room, Section, Day, TimeSlot } from '../types';

interface DashboardProps {
  teachers: Teacher[];
  setTeachers: React.Dispatch<React.SetStateAction<Teacher[]>>;
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
  rooms: Room[];
  setRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  sections: Section[];
  setSections: React.Dispatch<React.SetStateAction<Section[]>>;
  timeSlots: TimeSlot[];
  days: Day[];
  loadSampleData: () => void;
  resetAllData: () => void;
}

type SubTab = 'teachers' | 'subjects' | 'rooms' | 'sections';

export const Dashboard: React.FC<DashboardProps> = ({
  teachers,
  setTeachers,
  subjects,
  setSubjects,
  rooms,
  setRooms,
  sections,
  setSections,
  timeSlots,
  days,
  loadSampleData,
  resetAllData
}) => {
  const [subTab, setSubTab] = useState<SubTab>('teachers');

  // New Entity States
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherMaxHours, setNewTeacherMaxHours] = useState(16);
  const [selectedTeacherForAvailability, setSelectedTeacherForAvailability] = useState<string | null>(null);

  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjCode, setNewSubjCode] = useState('');
  const [newSubjPeriods, setNewSubjPeriods] = useState(3);
  const [newSubjRoomType, setNewSubjRoomType] = useState<'Lecture' | 'Lab'>('Lecture');

  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomCapacity, setNewRoomCapacity] = useState(60);
  const [newRoomType, setNewRoomType] = useState<'Lecture' | 'Lab'>('Lecture');

  const [newSecName, setNewSecName] = useState('');
  const [activeSecIdForAssignments, setActiveSecIdForAssignments] = useState<string | null>(null);
  const [assignmentSubjId, setAssignmentSubjId] = useState('');
  const [assignmentTeachId, setAssignmentTeachId] = useState('');

  // 1. Teachers Actions
  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName.trim()) return;
    const newTeacher: Teacher = {
      id: `teach-${Date.now()}`,
      name: newTeacherName.trim(),
      maxHoursPerWeek: Number(newTeacherMaxHours),
      unavailableSlots: []
    };
    setTeachers([...teachers, newTeacher]);
    setNewTeacherName('');
  };

  const handleDeleteTeacher = (id: string) => {
    setTeachers(teachers.filter((t) => t.id !== id));
    if (selectedTeacherForAvailability === id) {
      setSelectedTeacherForAvailability(null);
    }
    // Clean up references in sections
    setSections(
      sections.map((sec) => ({
        ...sec,
        assignments: sec.assignments.filter((as) => as.teacherId !== id)
      }))
    );
  };

  const toggleAvailability = (teacherId: string, slotKey: string) => {
    setTeachers(
      teachers.map((t) => {
        if (t.id !== teacherId) return t;
        const exists = t.unavailableSlots.includes(slotKey);
        const newSlots = exists
          ? t.unavailableSlots.filter((s) => s !== slotKey)
          : [...t.unavailableSlots, slotKey];
        return { ...t, unavailableSlots: newSlots };
      })
    );
  };

  // 2. Subject Actions
  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjName.trim() || !newSubjCode.trim()) return;
    const newSubject: Subject = {
      id: `subj-${Date.now()}`,
      name: newSubjName.trim(),
      code: newSubjCode.trim().toUpperCase(),
      weeklyPeriods: Number(newSubjPeriods),
      requiredRoomType: newSubjRoomType
    };
    setSubjects([...subjects, newSubject]);
    setNewSubjName('');
    setNewSubjCode('');
  };

  const handleDeleteSubject = (id: string) => {
    setSubjects(subjects.filter((s) => s.id !== id));
    // Clean up references in sections
    setSections(
      sections.map((sec) => ({
        ...sec,
        assignments: sec.assignments.filter((as) => as.subjectId !== id)
      }))
    );
  };

  // 3. Room Actions
  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    const newRoom: Room = {
      id: `room-${Date.now()}`,
      name: newRoomName.trim(),
      capacity: Number(newRoomCapacity),
      type: newRoomType
    };
    setRooms([...rooms, newRoom]);
    setNewRoomName('');
  };

  const handleDeleteRoom = (id: string) => {
    setRooms(rooms.filter((r) => r.id !== id));
  };

  // 4. Section Actions
  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSecName.trim()) return;
    const newSec: Section = {
      id: `sec-${Date.now()}`,
      name: newSecName.trim(),
      assignments: []
    };
    setSections([...sections, newSec]);
    setNewSecName('');
    setActiveSecIdForAssignments(newSec.id);
  };

  const handleDeleteSection = (id: string) => {
    setSections(sections.filter((s) => s.id !== id));
    if (activeSecIdForAssignments === id) {
      setActiveSecIdForAssignments(null);
    }
  };

  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSecIdForAssignments || !assignmentSubjId || !assignmentTeachId) return;

    // Check if subject is already assigned in this section
    const sec = sections.find((s) => s.id === activeSecIdForAssignments);
    if (!sec) return;

    const exists = sec.assignments.some((as) => as.subjectId === assignmentSubjId);
    if (exists) {
      alert('This subject is already assigned to this section!');
      return;
    }

    setSections(
      sections.map((s) => {
        if (s.id !== activeSecIdForAssignments) return s;
        return {
          ...s,
          assignments: [
            ...s.assignments,
            { subjectId: assignmentSubjId, teacherId: assignmentTeachId }
          ]
        };
      })
    );
    setAssignmentSubjId('');
    setAssignmentTeachId('');
  };

  const handleDeleteAssignment = (sectionId: string, subjectId: string) => {
    setSections(
      sections.map((s) => {
        if (s.id !== sectionId) return s;
        return {
          ...s,
          assignments: s.assignments.filter((as) => as.subjectId !== subjectId)
        };
      })
    );
  };

  // Extract non-break periods
  const activePeriods = Array.from(
    new Set(timeSlots.filter((s) => !s.isBreak).map((s) => s.period))
  ).sort((a, b) => a - b);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Registry Top Header */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap',
          gap: '1rem' 
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Resource Data Registry
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Set up the educational infrastructure: classes, staff, courses, and venues.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={loadSampleData} 
            className="btn btn-primary"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.6rem 1.2rem', 
              borderRadius: 'var(--radius-sm)' 
            }}
          >
            <RefreshCw size={16} /> Load Demo Data
          </button>
          <button 
            onClick={resetAllData} 
            className="btn btn-secondary"
            style={{ 
              padding: '0.6rem 1.2rem', 
              borderRadius: 'var(--radius-sm)' 
            }}
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Configuration Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
        {(['teachers', 'subjects', 'rooms', 'sections'] as SubTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setSubTab(tab)}
            style={{
              padding: '0.6rem 1.2rem',
              background: subTab === tab ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
              color: subTab === tab ? 'var(--accent-indigo)' : 'var(--text-secondary)',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 600,
              fontSize: '0.9rem',
              textTransform: 'capitalize',
              transition: 'all 0.2s ease',
              borderBottom: subTab === tab ? '2px solid var(--accent-indigo)' : '2px solid transparent'
            }}
            className="btn"
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        
        {/* 1. TEACHERS REGISTRY */}
        {subTab === 'teachers' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem' }}>
            {/* Left Column: Form & List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <UserPlus size={18} color="var(--accent-indigo)" /> Add Instructor
              </h3>
              
              <form onSubmit={handleAddTeacher} style={{ display: 'flex', gap: '0.75rem' }}>
                <div style={{ flex: 1 }}>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Alan Turing"
                    value={newTeacherName}
                    onChange={(e) => setNewTeacherName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
                <div style={{ width: '100px' }}>
                  <input
                    type="number"
                    min="1"
                    max="40"
                    placeholder="Hours/wk"
                    value={newTeacherMaxHours}
                    onChange={(e) => setNewTeacherMaxHours(Number(e.target.value))}
                    className="form-input"
                    title="Max teaching periods per week"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '0 1.2rem', borderRadius: 'var(--radius-sm)' }}>
                  <Plus size={18} />
                </button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {teachers.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem' }}>No instructors registered yet.</p>
                ) : (
                  teachers.map((t) => (
                    <div 
                      key={t.id} 
                      onClick={() => setSelectedTeacherForAvailability(t.id)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.75rem 1rem',
                        background: selectedTeacherForAvailability === t.id ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                        border: selectedTeacherForAvailability === t.id ? '1px solid var(--accent-indigo)' : '1px solid var(--border-glass)',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{t.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.75rem', marginTop: '0.2rem' }}>
                          <span>Max: {t.maxHoursPerWeek} hrs/wk</span>
                          <span style={{ color: t.unavailableSlots.length > 0 ? 'var(--color-warning)' : 'var(--text-muted)' }}>
                            Blocked Slots: {t.unavailableSlots.length}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTeacher(t.id);
                        }} 
                        style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
                        className="btn"
                      >
                        <Trash2 size={16} hover-color="var(--color-error)" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Column: Interactive Availability Calendar */}
            <div style={{ borderLeft: '1px solid var(--border-glass)', paddingLeft: '2.5rem' }}>
              {selectedTeacherForAvailability ? (
                (() => {
                  const teacher = teachers.find(t => t.id === selectedTeacherForAvailability);
                  if (!teacher) return null;
                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Clock size={18} color="var(--accent-cyan)" /> Schedule Availability
                        </h3>
                        <p style={{ color: 'var(--accent-cyan)', fontSize: '0.85rem', marginTop: '0.2rem', fontWeight: 500 }}>
                          Instructor: {teacher.name}
                        </p>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                          Click grid slots to mark them as unavailable (red) for this teacher.
                        </p>
                      </div>

                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                          <thead>
                            <tr>
                              <th style={{ padding: '0.5rem', textAlign: 'left', borderBottom: '1px solid var(--border-glass)' }}>Day</th>
                              {activePeriods.map((p) => (
                                <th key={p} style={{ padding: '0.5rem', textAlign: 'center', borderBottom: '1px solid var(--border-glass)' }}>P{p}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {days.map((day) => (
                              <tr key={day} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.02)' }}>
                                <td style={{ padding: '0.5rem', fontWeight: 500, color: 'var(--text-secondary)' }}>{day}</td>
                                {activePeriods.map((p) => {
                                  const slotKey = `${day}-${p}`;
                                  const isBlocked = teacher.unavailableSlots.includes(slotKey);
                                  return (
                                    <td key={p} style={{ padding: '0.25rem', textAlign: 'center' }}>
                                      <button
                                        onClick={() => toggleAvailability(teacher.id, slotKey)}
                                        style={{
                                          width: '100%',
                                          height: '32px',
                                          background: isBlocked ? 'rgba(239, 68, 68, 0.25)' : 'rgba(16, 185, 129, 0.1)',
                                          border: isBlocked ? '1px solid var(--color-error)' : '1px solid rgba(16, 185, 129, 0.3)',
                                          color: isBlocked ? 'var(--color-error)' : 'var(--color-success)',
                                          borderRadius: '4px',
                                          fontSize: '0.75rem',
                                          fontWeight: 600,
                                          transition: 'all 0.15s ease'
                                        }}
                                        className="btn"
                                      >
                                        {isBlocked ? 'NO' : 'OK'}
                                      </button>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center', gap: '0.5rem' }}>
                  <Clock size={32} />
                  <div>Select an instructor on the left to schedule their weekly slot availability constraints.</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. SUBJECTS REGISTRY */}
        {subTab === 'subjects' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2.5rem' }}>
            {/* Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BookOpen size={18} color="var(--accent-indigo)" /> Register Course
              </h3>
              
              <form onSubmit={handleAddSubject} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="form-label">Subject Code</label>
                  <input
                    type="text"
                    placeholder="e.g. CSE-101"
                    value={newSubjCode}
                    onChange={(e) => setNewSubjCode(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Subject Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Data Structures"
                    value={newSubjName}
                    onChange={(e) => setNewSubjName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Periods / Week</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={newSubjPeriods}
                      onChange={(e) => setNewSubjPeriods(Number(e.target.value))}
                      className="form-input"
                      required
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Room Requirement</label>
                    <select
                      value={newSubjRoomType}
                      onChange={(e) => setNewSubjRoomType(e.target.value as 'Lecture' | 'Lab')}
                      className="form-select"
                    >
                      <option value="Lecture">Lecture Hall</option>
                      <option value="Lab">Practical Lab</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem', borderRadius: 'var(--radius-sm)', marginTop: '0.5rem' }}>
                  Add Subject
                </button>
              </form>
            </div>

            {/* List */}
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem' }}>Subject Registry Catalogue</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {subjects.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', gridColumn: 'span 2', textAlign: 'center', padding: '2rem' }}>No subjects registered.</p>
                ) : (
                  subjects.map((s) => (
                    <div 
                      key={s.id}
                      style={{
                        padding: '1rem',
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--border-glass)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '1rem'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.75rem', padding: '0.15rem 0.4rem', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--accent-indigo)', borderRadius: '4px', fontWeight: 600 }}>
                            {s.code}
                          </span>
                          <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', background: s.requiredRoomType === 'Lab' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.05)', color: s.requiredRoomType === 'Lab' ? 'var(--accent-cyan)' : 'var(--text-secondary)', borderRadius: '4px', fontWeight: 500 }}>
                            {s.requiredRoomType}
                          </span>
                        </div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: '0.5rem', minHeight: '40px' }}>{s.name}</div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.04)', paddingTop: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{s.weeklyPeriods} periods/wk</span>
                        <button 
                          onClick={() => handleDeleteSubject(s.id)}
                          style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
                          className="btn"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. ROOMS REGISTRY */}
        {subTab === 'rooms' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2.5rem' }}>
            {/* Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Home size={18} color="var(--accent-indigo)" /> Register Classroom
              </h3>
              
              <form onSubmit={handleAddRoom} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="form-label">Room Identifier / Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Lecture Hall 101"
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Seating Capacity</label>
                    <input
                      type="number"
                      min="10"
                      max="200"
                      value={newRoomCapacity}
                      onChange={(e) => setNewRoomCapacity(Number(e.target.value))}
                      className="form-input"
                      required
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Room Type</label>
                    <select
                      value={newRoomType}
                      onChange={(e) => setNewRoomType(e.target.value as 'Lecture' | 'Lab')}
                      className="form-select"
                    >
                      <option value="Lecture">Lecture Hall</option>
                      <option value="Lab">Practical Lab</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem', borderRadius: 'var(--radius-sm)', marginTop: '0.5rem' }}>
                  Add Room
                </button>
              </form>
            </div>

            {/* List */}
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem' }}>Venue Assets</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {rooms.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', gridColumn: 'span 2', textAlign: 'center', padding: '2rem' }}>No rooms registered.</p>
                ) : (
                  rooms.map((r) => (
                    <div 
                      key={r.id}
                      style={{
                        padding: '1rem',
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--border-glass)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{r.name}</div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.3rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', borderRadius: '3px' }}>
                            Cap: {r.capacity}
                          </span>
                          <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.3rem', background: r.type === 'Lab' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(99,102,241,0.15)', color: r.type === 'Lab' ? 'var(--accent-cyan)' : 'var(--accent-indigo)', borderRadius: '3px', fontWeight: 600 }}>
                            {r.type}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteRoom(r.id)}
                        style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
                        className="btn"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4. SECTIONS (CLASSES) REGISTRY */}
        {subTab === 'sections' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '2.5rem' }}>
            {/* Section Creation & List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Users size={18} color="var(--accent-indigo)" /> Register Class/Section
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                  Sections represent student cohorts (e.g. "CSE Section A").
                </p>
              </div>

              <form onSubmit={handleAddSection} style={{ display: 'flex', gap: '0.75rem' }}>
                <input
                  type="text"
                  placeholder="e.g. CS-A (3rd Year)"
                  value={newSecName}
                  onChange={(e) => setNewSecName(e.target.value)}
                  className="form-input"
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0 1.2rem', borderRadius: 'var(--radius-sm)' }}>
                  <Plus size={18} />
                </button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '320px', overflowY: 'auto' }}>
                {sections.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem' }}>No student sections registered.</p>
                ) : (
                  sections.map((s) => (
                    <div 
                      key={s.id} 
                      onClick={() => setActiveSecIdForAssignments(s.id)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.75rem 1rem',
                        background: activeSecIdForAssignments === s.id ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                        border: activeSecIdForAssignments === s.id ? '1px solid var(--accent-indigo)' : '1px solid var(--border-glass)',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{s.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                          Assigned subjects: {s.assignments.length}
                        </div>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSection(s.id);
                        }} 
                        style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
                        className="btn"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Assignments Panel */}
            <div style={{ borderLeft: '1px solid var(--border-glass)', paddingLeft: '2.5rem' }}>
              {activeSecIdForAssignments ? (
                (() => {
                  const section = sections.find(s => s.id === activeSecIdForAssignments);
                  if (!section) return null;
                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Course & Instructor Allocations</h3>
                        <p style={{ color: 'var(--accent-cyan)', fontSize: '0.85rem', marginTop: '0.2rem', fontWeight: 500 }}>
                          Section: {section.name}
                        </p>
                      </div>

                      {/* Assignment Creator Form */}
                      <form onSubmit={handleAddAssignment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(255,255,255,0.01)', border: '1px dashed var(--border-glass)', padding: '1.25rem', borderRadius: 'var(--radius-sm)' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                          <div style={{ flex: 1 }}>
                            <label className="form-label">Subject</label>
                            <select
                              value={assignmentSubjId}
                              onChange={(e) => setAssignmentSubjId(e.target.value)}
                              className="form-select"
                              required
                            >
                              <option value="">-- Select Subject --</option>
                              {subjects.map((sub) => (
                                <option key={sub.id} value={sub.id}>
                                  {sub.name} ({sub.code})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div style={{ flex: 1 }}>
                            <label className="form-label">Instructor</label>
                            <select
                              value={assignmentTeachId}
                              onChange={(e) => setAssignmentTeachId(e.target.value)}
                              className="form-select"
                              required
                            >
                              <option value="">-- Select Teacher --</option>
                              {teachers.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
                          Assign Subject
                        </button>
                      </form>

                      {/* Assignments List */}
                      <div>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>Active Section Curriculum</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '220px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                          {section.assignments.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1.5rem' }}>No subjects assigned to this section yet.</p>
                          ) : (
                            section.assignments.map((as) => {
                              const sub = subjects.find(s => s.id === as.subjectId);
                              const teach = teachers.find(t => t.id === as.teacherId);
                              return (
                                <div 
                                  key={as.subjectId}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '0.6rem 0.8rem',
                                    background: 'rgba(255,255,255,0.01)',
                                    border: '1px solid var(--border-glass)',
                                    borderRadius: '4px',
                                    fontSize: '0.85rem'
                                  }}
                                >
                                  <div>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{sub ? sub.name : 'Unknown'}</span>
                                    <span style={{ color: 'var(--text-muted)', margin: '0 0.5rem' }}>|</span>
                                    <span style={{ color: 'var(--accent-indigo)', fontWeight: 500 }}>{teach ? teach.name : 'Unknown'}</span>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.75rem' }}>({sub ? sub.weeklyPeriods : 0} Periods)</span>
                                  </div>
                                  <button
                                    onClick={() => handleDeleteAssignment(section.id, as.subjectId)}
                                    style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
                                    className="btn"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center', gap: '0.5rem' }}>
                  <Users size={32} />
                  <div>Select a class section on the left to allocate subjects and teachers.</div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
