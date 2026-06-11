import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Timetable, Teacher, Subject, Room, Section, Day, TimeSlot, TimetableCell } from '../types';

export const exportToPDF = (
  viewType: 'section' | 'teacher' | 'room',
  targetId: string,
  timetable: Timetable,
  teachers: Teacher[],
  subjects: Subject[],
  rooms: Room[],
  sections: Section[],
  timeSlots: TimeSlot[],
  days: Day[]
) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  // Get name of the target we are printing
  let targetName = '';
  if (viewType === 'section') {
    targetName = sections.find(s => s.id === targetId)?.name || 'Class Section';
  } else if (viewType === 'teacher') {
    targetName = teachers.find(t => t.id === targetId)?.name || 'Instructor';
  } else if (viewType === 'room') {
    targetName = rooms.find(r => r.id === targetId)?.name || 'Room Venue';
  }

  // Document Title
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42); // slate-800
  doc.text(`Academic Timetable Schedule`, 15, 20);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text(`Schedule Profile: ${targetName} (${viewType.toUpperCase()} VIEW)`, 15, 27);
  
  const dateStr = new Date().toLocaleDateString();
  doc.setFontSize(10);
  doc.text(`Generated: ${dateStr} | Powered by ChronosAI`, 230, 20);

  // Table Headers
  const headers = ['Period / Time', ...days];

  // Table Rows
  const periods = Array.from(new Set(timeSlots.map((s) => s.period))).sort((a, b) => a - b);
  
  const tableRows = periods.map((period) => {
    const slotTimeInfo = timeSlots.find(s => s.period === period);
    const timeStr = slotTimeInfo ? `${slotTimeInfo.startTime} - ${slotTimeInfo.endTime}` : '';
    const rowHeader = `P${period}\n(${timeStr})`;

    const rowData: string[] = [rowHeader];

    days.forEach((day) => {
      const slotKey = `${day}-${period}`;
      const timeSlot = timeSlots.find(s => s.day === day && s.period === period);

      if (timeSlot?.isBreak) {
        rowData.push(timeSlot.breakName || 'BREAK');
        return;
      }

      let cellText = 'Empty';

      if (viewType === 'section') {
        const cell = timetable[targetId]?.[slotKey];
        if (cell) {
          const sub = subjects.find(s => s.id === cell.subjectId);
          const teach = teachers.find(t => t.id === cell.teacherId);
          const rm = rooms.find(r => r.id === cell.roomId);
          cellText = `${sub?.name || 'Subject'}\nCode: ${sub?.code || 'N/A'}\nStaff: ${teach?.name || 'N/A'}\nRoom: ${rm?.name || 'N/A'}`;
        }
      } else if (viewType === 'teacher') {
        let cell: TimetableCell | null = null;
        let secId = '';
        Object.keys(timetable).forEach((sId) => {
          const c = timetable[sId][slotKey];
          if (c && c.teacherId === targetId) {
            cell = c;
            secId = sId;
          }
        });

        if (cell) {
          const sub = subjects.find(s => s.id === (cell as any).subjectId);
          const sec = sections.find(s => s.id === secId);
          const rm = rooms.find(r => r.id === (cell as any).roomId);
          cellText = `${sub?.name || 'Subject'}\nCode: ${sub?.code || 'N/A'}\nClass: ${sec?.name || 'N/A'}\nRoom: ${rm?.name || 'N/A'}`;
        }
      } else if (viewType === 'room') {
        let cell: TimetableCell | null = null;
        let secId = '';
        Object.keys(timetable).forEach((sId) => {
          const c = timetable[sId][slotKey];
          if (c && c.roomId === targetId) {
            cell = c;
            secId = sId;
          }
        });

        if (cell) {
          const sub = subjects.find(s => s.id === (cell as any).subjectId);
          const sec = sections.find(s => s.id === secId);
          const teach = teachers.find(t => t.id === (cell as any).teacherId);
          cellText = `${sub?.name || 'Subject'}\nCode: ${sub?.code || 'N/A'}\nClass: ${sec?.name || 'N/A'}\nStaff: ${teach?.name || 'N/A'}`;
        }
      }

      rowData.push(cellText);
    });

    return rowData;
  });

  // Call AutoTable
  (doc as any).autoTable({
    startY: 33,
    head: [headers],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [79, 70, 229], // indigo-600
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      fontSize: 10,
      cellPadding: 3
    },
    bodyStyles: {
      textColor: [51, 65, 85], // slate-700
      fontSize: 8,
      cellPadding: 3,
      valign: 'middle'
    },
    columnStyles: {
      0: {
        fontStyle: 'bold',
        fillColor: [248, 250, 252], // slate-50
        halign: 'center',
        width: 30
      }
    },
    styles: {
      overflow: 'linebreak'
    },
    didParseCell: (data: any) => {
      // Style break row cells
      if (data.row.index >= 0) {
        const rowData = tableRows[data.row.index];
        const isBreak = rowData[data.column.index] === 'Lunch Break' || rowData[data.column.index] === 'BREAK';
        if (isBreak) {
          data.cell.styles.fillColor = [241, 245, 249]; // slate-100
          data.cell.styles.textColor = [100, 116, 139]; // slate-500
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.halign = 'center';
        }
      }
    }
  });

  // Save the PDF
  const filename = `${targetName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_timetable.pdf`;
  doc.save(filename);
};

export const exportToCSV = (
  viewType: 'section' | 'teacher' | 'room',
  targetId: string,
  timetable: Timetable,
  teachers: Teacher[],
  subjects: Subject[],
  rooms: Room[],
  sections: Section[],
  timeSlots: TimeSlot[],
  days: Day[]
) => {
  // Get name of the target
  let targetName = '';
  if (viewType === 'section') {
    targetName = sections.find(s => s.id === targetId)?.name || 'Class Section';
  } else if (viewType === 'teacher') {
    targetName = teachers.find(t => t.id === targetId)?.name || 'Instructor';
  } else if (viewType === 'room') {
    targetName = rooms.find(r => r.id === targetId)?.name || 'Room Venue';
  }

  // Headers
  const csvContent: string[][] = [
    [`Academic Timetable Schedule - ${targetName} (${viewType.toUpperCase()} VIEW)`],
    [],
    ['Period/Time', ...days]
  ];

  const periods = Array.from(new Set(timeSlots.map((s) => s.period))).sort((a, b) => a - b);

  periods.forEach((period) => {
    const slotTimeInfo = timeSlots.find(s => s.period === period);
    const timeStr = slotTimeInfo ? `${slotTimeInfo.startTime}-${slotTimeInfo.endTime}` : '';
    const rowHeader = `Period ${period} (${timeStr})`;
    
    const rowData: string[] = [rowHeader];

    days.forEach((day) => {
      const slotKey = `${day}-${period}`;
      const timeSlot = timeSlots.find(s => s.day === day && s.period === period);

      if (timeSlot?.isBreak) {
        rowData.push(timeSlot.breakName || 'BREAK');
        return;
      }

      let cellText = 'Empty';

      if (viewType === 'section') {
        const cell = timetable[targetId]?.[slotKey];
        if (cell) {
          const sub = subjects.find(s => s.id === cell.subjectId);
          const teach = teachers.find(t => t.id === cell.teacherId);
          const rm = rooms.find(r => r.id === cell.roomId);
          cellText = `${sub?.code || 'N/A'}: ${sub?.name || 'Subject'} (${teach?.name || 'N/A'}, Room ${rm?.name || 'N/A'})`;
        }
      } else if (viewType === 'teacher') {
        let cell: TimetableCell | null = null;
        let secId = '';
        Object.keys(timetable).forEach((sId) => {
          const c = timetable[sId][slotKey];
          if (c && c.teacherId === targetId) {
            cell = c;
            secId = sId;
          }
        });

        if (cell) {
          const sub = subjects.find(s => s.id === (cell as any).subjectId);
          const sec = sections.find(s => s.id === secId);
          const rm = rooms.find(r => r.id === (cell as any).roomId);
          cellText = `${sub?.code || 'N/A'}: ${sub?.name || 'Subject'} (Class: ${sec?.name || 'N/A'}, Room ${rm?.name || 'N/A'})`;
        }
      } else if (viewType === 'room') {
        let cell: TimetableCell | null = null;
        let secId = '';
        Object.keys(timetable).forEach((sId) => {
          const c = timetable[sId][slotKey];
          if (c && c.roomId === targetId) {
            cell = c;
            secId = sId;
          }
        });

        if (cell) {
          const sub = subjects.find(s => s.id === (cell as any).subjectId);
          const sec = sections.find(s => s.id === secId);
          const teach = teachers.find(t => t.id === (cell as any).teacherId);
          cellText = `${sub?.code || 'N/A'}: ${sub?.name || 'Subject'} (Class: ${sec?.name || 'N/A'}, Staff: ${teach?.name || 'N/A'})`;
        }
      }

      // Escape quotes for CSV format compatibility
      rowData.push(`"${cellText.replace(/"/g, '""')}"`);
    });

    csvContent.push(rowData);
  });

  const csvString = csvContent.map((row) => row.join(',')).join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  
  const filename = `${targetName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_timetable.csv`;
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
