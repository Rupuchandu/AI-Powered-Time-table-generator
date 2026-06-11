import React, { useState } from 'react';
import { 
  Eye, 
  AlertCircle,
  HelpCircle,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import { 
  Timetable, 
  Teacher, 
  Subject, 
  Room, 
  Section, 
  Day, 
  TimeSlot, 
  TimetableCell 
} from '../types';

interface TimetableGridProps {
  timetable: Timetable;
  setTimetable: React.Dispatch<React.SetStateAction<Timetable>>;
  teachers: Teacher[];
  subjects: Subject[];
  rooms: Room[];
  sections: Section[];
  timeSlots: TimeSlot[];
  days: Day[];
  onExportPDF: (viewType: 'section' | 'teacher' | 'room', targetId: string) => void;
  onExportCSV: (viewType: 'section' | 'teacher' | 'room', targetId: string) => void;
}

type ViewType = 'section' | 'teacher' | 'room';

export const TimetableGrid: React.FC<TimetableGridProps> = ({
  timetable,
  setTimetable,
  teachers,
  subjects,
  rooms,
  sections,
  timeSlots,
  days,
  onExportPDF,
  onExportCSV
}) => {
  const [viewType, setViewType] = useState<ViewType>('section');
  const [selectedTargetId, setSelectedTargetId] = useState<string>('');

  // Drag and Drop State
  const [draggedSlot, setDraggedSlot] = useState<{ sectionId: string; slotKey: string } | null>(null);

  // Set default target ID when viewType changes
  React.useEffect(() => {
    if (viewType === 'section' && sections.length > 0) {
      setSelectedTargetId(sections[0].id);
    } else if (viewType === 'teacher' && teachers.length > 0) {
      setSelectedTargetId(teachers[0].id);
    } else if (viewType === 'room' && rooms.length > 0) {
      setSelectedTargetId(rooms[0].id);
    } else {
      setSelectedTargetId('');
    }
  }, [viewType, sections, teachers, rooms]);

  const periods = Array.from(new Set(timeSlots.map((s) => s.period))).sort((a, b) => a - b);

  // 1. Synchronous Live Conflict Checker
  // Computes conflicts for a specific slot to render warning outlines and messages
  const checkConflictsForCell = (slotKey: string, cell: TimetableCell | null, sectionId: string): string[] => {
    if (!cell) return [];
    const conflicts: string[] = [];

    // Check availability & mismatches

    const teacher = teachers.find(t => t.id === cell.teacherId);
    const subject = subjects.find(s => s.id === cell.subjectId);
    const room = rooms.find(r => r.id === cell.roomId);

    // A. Teacher Availability
    if (teacher && teacher.unavailableSlots.includes(slotKey)) {
      conflicts.push(`${teacher.name} is marked Unavailable in this slot.`);
    }

    // B. Room Type Mismatch
    if (subject && room && subject.requiredRoomType !== room.type) {
      conflicts.push(`Room Mismatch: ${subject.name} requires a ${subject.requiredRoomType} (Assigned to ${room.name} (${room.type})).`);
    }

    // C. Teacher Double Booking
    // Scan all sections in this slot key
    Object.keys(timetable).forEach((secId) => {
      if (secId === sectionId) return; // skip self
      const otherCell = timetable[secId][slotKey];
      if (otherCell && otherCell.teacherId === cell.teacherId) {
        const otherSec = sections.find(s => s.id === secId);
        conflicts.push(`Teacher Double-Booked: ${teacher ? teacher.name : 'Teacher'} is also scheduled for ${otherSec ? otherSec.name : 'another section'} in this slot.`);
      }
    });

    // D. Room Double Booking
    Object.keys(timetable).forEach((secId) => {
      if (secId === sectionId) return;
      const otherCell = timetable[secId][slotKey];
      if (otherCell && otherCell.roomId === cell.roomId) {
        const otherSec = sections.find(s => s.id === secId);
        conflicts.push(`Room Double-Booked: ${room ? room.name : 'Room'} is also occupied by ${otherSec ? otherSec.name : 'another section'} in this slot.`);
      }
    });

    return conflicts;
  };

  // 2. Drag & Drop Handlers (Only enabled in Section View)
  const handleDragStart = (e: React.DragEvent, sectionId: string, slotKey: string) => {
    setDraggedSlot({ sectionId, slotKey });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetSlotKey: string) => {
    e.preventDefault();
    if (!draggedSlot) return;

    const { sectionId, slotKey: sourceSlotKey } = draggedSlot;

    // Retrieve cells
    const sourceCell = timetable[sectionId]?.[sourceSlotKey] || null;
    const targetCell = timetable[sectionId]?.[targetSlotKey] || null;

    // Clone timetable and perform swap
    const updatedTimetable = { ...timetable };
    if (!updatedTimetable[sectionId]) updatedTimetable[sectionId] = {};

    if (sourceCell) {
      updatedTimetable[sectionId][targetSlotKey] = { ...sourceCell };
    } else {
      delete updatedTimetable[sectionId][targetSlotKey];
    }

    if (targetCell) {
      updatedTimetable[sectionId][sourceSlotKey] = { ...targetCell };
    } else {
      delete updatedTimetable[sectionId][sourceSlotKey];
    }

    setTimetable(updatedTimetable);
    setDraggedSlot(null);
  };

  // 3. Grid Cell Fetchers based on View Type
  const getCellData = (day: Day, period: number): {
    cell: TimetableCell | null;
    label1: string; // Title e.g. Subject Name / Section Name
    label2: string; // Subtitle e.g. Teacher Name
    label3: string; // Venue e.g. Room Name
    sectionId: string;
    isBreak: boolean;
    breakName?: string;
    conflicts: string[];
  } => {
    const slotKey = `${day}-${period}`;
    const timeSlot = timeSlots.find(s => s.day === day && s.period === period);

    if (timeSlot?.isBreak) {
      return {
        cell: null,
        label1: timeSlot.breakName || 'Break',
        label2: '',
        label3: '',
        sectionId: '',
        isBreak: true,
        conflicts: []
      };
    }

    // A. SECTION VIEW
    if (viewType === 'section') {
      const cell = timetable[selectedTargetId]?.[slotKey] || null;
      const sub = subjects.find(s => s.id === cell?.subjectId);
      const teach = teachers.find(t => t.id === cell?.teacherId);
      const rm = rooms.find(r => r.id === cell?.roomId);
      const conflicts = checkConflictsForCell(slotKey, cell, selectedTargetId);

      return {
        cell,
        label1: sub ? `${sub.name} (${sub.code})` : '',
        label2: teach ? teach.name : '',
        label3: rm ? rm.name : '',
        sectionId: selectedTargetId,
        isBreak: false,
        conflicts
      };
    }

    // B. TEACHER VIEW
    if (viewType === 'teacher') {
      // Find where this teacher is teaching in this slot key
      let cell: TimetableCell | null = null;
      let sectionId = '';
      
      Object.keys(timetable).forEach((secId) => {
        const c = timetable[secId][slotKey];
        if (c && c.teacherId === selectedTargetId) {
          cell = c;
          sectionId = secId;
        }
      });

      const sub = subjects.find(s => s.id === cell?.subjectId);
      const sec = sections.find(s => s.id === sectionId);
      const rm = rooms.find(r => r.id === cell?.roomId);
      const conflicts = checkConflictsForCell(slotKey, cell, sectionId);

      return {
        cell,
        label1: sub ? `${sub.name} (${sub.code})` : '',
        label2: sec ? sec.name : '',
        label3: rm ? rm.name : '',
        sectionId,
        isBreak: false,
        conflicts
      };
    }

    // C. ROOM VIEW
    if (viewType === 'room') {
      // Find where this room is booked in this slot key
      let cell: TimetableCell | null = null;
      let sectionId = '';
      
      Object.keys(timetable).forEach((secId) => {
        const c = timetable[secId][slotKey];
        if (c && c.roomId === selectedTargetId) {
          cell = c;
          sectionId = secId;
        }
      });

      const sub = subjects.find(s => s.id === cell?.subjectId);
      const sec = sections.find(s => s.id === sectionId);
      const teach = teachers.find(t => t.id === cell?.teacherId);
      const conflicts = checkConflictsForCell(slotKey, cell, sectionId);

      return {
        cell,
        label1: sub ? `${sub.name} (${sub.code})` : '',
        label2: sec ? sec.name : '',
        label3: teach ? teach.name : '',
        sectionId,
        isBreak: false,
        conflicts
      };
    }

    return {
      cell: null,
      label1: '',
      label2: '',
      label3: '',
      sectionId: '',
      isBreak: false,
      conflicts: []
    };
  };

  const getSubjectColor = (subjectCode: string) => {
    if (!subjectCode) return 'transparent';
    // Generate a stable color based on subject code
    let hash = 0;
    for (let i = 0; i < subjectCode.length; i++) {
      hash = subjectCode.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash % 360);
    return `hsl(${h}, 55%, 20%)`;
  };

  const hasTimetable = Object.keys(timetable).some(
    (key) => Object.keys(timetable[key]).length > 0
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Schedule Visualization Grid
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Browse compiled schedules or drag and drop classes to fine-tune arrangements manually.
          </p>
        </div>

        {hasTimetable && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={() => onExportPDF(viewType, selectedTargetId)}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-sm)' }}
            >
              <FileText size={16} /> Export PDF Report
            </button>
            <button
              onClick={() => onExportCSV(viewType, selectedTargetId)}
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-sm)' }}
            >
              <FileSpreadsheet size={16} /> Export CSV
            </button>
          </div>
        )}
      </div>

      {!hasTimetable ? (
        <div className="glass-card" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center', gap: '1rem' }}>
          <Eye size={48} />
          <div>
            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: 600 }}>No Schedule Generated</h3>
            <p style={{ maxWidth: '400px', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              Head over to the **AI Solver Engine** tab, click "Start AI Solver" to compute the optimization matrix, and return here to browse the timetable.
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Selector bar */}
          <div className="glass-card" style={{ padding: '1rem 1.5rem', display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
            
            {/* View Type Toggle */}
            <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--bg-tertiary)', padding: '0.25rem', borderRadius: 'var(--radius-sm)' }}>
              {(['section', 'teacher', 'room'] as ViewType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setViewType(type)}
                  style={{
                    padding: '0.4rem 1rem',
                    background: viewType === type ? 'var(--accent-indigo)' : 'transparent',
                    color: viewType === type ? '#fff' : 'var(--text-secondary)',
                    border: 'none',
                    borderRadius: '4px',
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    textTransform: 'capitalize'
                  }}
                  className="btn"
                >
                  By {type}
                </button>
              ))}
            </div>

            {/* Target Select Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Select {viewType === 'section' ? 'Class cohort' : viewType === 'teacher' ? 'Instructor' : 'Venue'}:
              </span>
              <select
                value={selectedTargetId}
                onChange={(e) => setSelectedTargetId(e.target.value)}
                className="form-select"
                style={{ width: '220px', padding: '0.4rem 0.8rem' }}
              >
                {viewType === 'section' &&
                  sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                {viewType === 'teacher' &&
                  teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                {viewType === 'room' &&
                  rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.type})
                    </option>
                  ))}
              </select>
            </div>

            {/* Hint */}
            {viewType === 'section' && (
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <HelpCircle size={14} color="var(--accent-cyan)" />
                <span>Drag and drop cards in the grid below to manually swap scheduling slots.</span>
              </div>
            )}
          </div>

          {/* Grid Layout Table */}
          <div className="glass-card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '8px', minWidth: '800px' }}>
              <thead>
                <tr>
                  <th style={{ 
                    padding: '0.75rem', 
                    width: '100px', 
                    background: 'rgba(255,255,255,0.01)', 
                    border: '1px solid var(--border-glass)', 
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-secondary)',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}>
                    Period
                  </th>
                  {days.map((day) => (
                    <th 
                      key={day} 
                      style={{ 
                        padding: '0.75rem', 
                        background: 'rgba(255,255,255,0.01)', 
                        border: '1px solid var(--border-glass)', 
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--text-primary)',
                        fontWeight: 700,
                        fontSize: '0.9rem'
                      }}
                    >
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {periods.map((period) => {
                  // Find any time slot matching this period number to show times
                  const slotTimeInfo = timeSlots.find(s => s.period === period);
                  const timeStr = slotTimeInfo ? `${slotTimeInfo.startTime} - ${slotTimeInfo.endTime}` : '';

                  return (
                    <tr key={period}>
                      {/* Period Header */}
                      <td style={{ 
                        padding: '0.75rem', 
                        textAlign: 'center',
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--border-glass)',
                        borderRadius: 'var(--radius-sm)',
                        verticalAlign: 'middle'
                      }}>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>P{period}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{timeStr}</div>
                      </td>

                      {/* Day Cells */}
                      {days.map((day) => {
                        const {
                          cell,
                          label1,
                          label2,
                          label3,
                          sectionId,
                          isBreak,
                          breakName,
                          conflicts
                        } = getCellData(day, period);

                        const slotKey = `${day}-${period}`;

                        if (isBreak) {
                          return (
                            <td 
                              key={day}
                              colSpan={1}
                              style={{
                                padding: '0.5rem',
                                background: 'rgba(255, 255, 255, 0.02)',
                                border: '1px dashed var(--border-glass)',
                                borderRadius: 'var(--radius-sm)',
                                textAlign: 'center',
                                verticalAlign: 'middle',
                                color: 'var(--text-muted)',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: '2px'
                              }}
                            >
                              {breakName || 'Break'}
                            </td>
                          );
                        }

                        const hasConflicts = conflicts.length > 0;
                        const cardBg = cell ? getSubjectColor(cell.subjectId) : 'transparent';
                        const isDraggable = viewType === 'section' && cell !== null;

                        return (
                          <td 
                            key={day}
                            onDragOver={viewType === 'section' ? handleDragOver : undefined}
                            onDrop={viewType === 'section' ? (e) => handleDrop(e, slotKey) : undefined}
                            style={{
                              padding: '0',
                              height: '96px',
                              width: '16%',
                              background: 'rgba(255,255,255,0.01)',
                              border: hasConflicts ? '1.5px solid var(--color-error)' : '1px solid var(--border-glass)',
                              borderRadius: 'var(--radius-sm)',
                              position: 'relative',
                              transition: 'all 0.2s ease',
                              verticalAlign: 'top'
                            }}
                          >
                            {cell ? (
                              <div
                                draggable={isDraggable}
                                onDragStart={isDraggable ? (e) => handleDragStart(e, sectionId, slotKey) : undefined}
                                style={{
                                  padding: '0.75rem',
                                  height: '100%',
                                  background: cardBg,
                                  borderRadius: 'calc(var(--radius-sm) - 1px)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'space-between',
                                  cursor: isDraggable ? 'grab' : 'default',
                                  position: 'relative',
                                  overflow: 'hidden',
                                  transition: 'transform 0.15s ease'
                                }}
                                className={isDraggable ? 'pulse-glow-hover' : ''}
                              >
                                {/* Glow Accent Strip */}
                                <div style={{
                                  position: 'absolute',
                                  left: 0,
                                  top: 0,
                                  bottom: 0,
                                  width: '3px',
                                  background: hasConflicts ? 'var(--color-error)' : 'var(--accent-cyan)'
                                }} />

                                {/* Subject Code & Info */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingLeft: '4px' }}>
                                  <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#fff', letterSpacing: '0.3px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '85%' }}>
                                    {label1}
                                  </div>
                                  
                                  {/* Conflict Icon */}
                                  {hasConflicts && (
                                    <div 
                                      title={conflicts.join('\n')}
                                      style={{ color: 'var(--color-error)', animation: 'pulse-glow 1.5s infinite ease-in-out', display: 'flex', alignItems: 'center' }}
                                    >
                                      <AlertCircle size={14} />
                                    </div>
                                  )}
                                </div>

                                {/* Label 2 (Instructor / Class Name) */}
                                <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.7)', fontWeight: 500, paddingLeft: '4px' }}>
                                  {label2}
                                </div>

                                {/* Venue / Room */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingLeft: '4px' }}>
                                  <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.3rem', background: 'rgba(255, 255, 255, 0.1)', color: '#fff', borderRadius: '3px', fontWeight: 600 }}>
                                    {label3}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              // Empty state slot container
                              <div style={{
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'rgba(255,255,255,0.03)',
                                fontSize: '0.75rem',
                                fontWeight: 500
                              }}>
                                Empty Slot
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
