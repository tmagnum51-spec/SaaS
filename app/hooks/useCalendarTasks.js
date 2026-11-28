import { useCallback, useMemo } from 'react';

function startOfDay(dateInput) {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function toLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function useCalendarTasks(tasks = []) {
  const tasksByDate = useMemo(() => {
    const map = new Map();

    for (const task of tasks) {
      const end = startOfDay(task.dueDate);
      if (!end) continue;

      const rawStart = startOfDay(task.createdAt);
      const start = rawStart && rawStart <= end ? rawStart : end;

      const cursor = new Date(start);
      while (cursor <= end) {
        const key = toLocalDateKey(cursor);
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(task);
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    return map;
  }, [tasks]);

  const getSegmentsForWeek = useCallback(
    (weekDaysRow) => {
      if (!Array.isArray(weekDaysRow) || weekDaysRow.length < 7) return [];

      const firstRaw = weekDaysRow[0]?.date ?? weekDaysRow[0];
      const lastRaw = weekDaysRow[6]?.date ?? weekDaysRow[6];
      const weekStart = startOfDay(firstRaw);
      const weekEnd = startOfDay(lastRaw);
      if (!weekStart || !weekEnd) return [];

      const rawSegments = [];

      for (const task of tasks) {
        const taskEnd = startOfDay(task.dueDate);
        if (!taskEnd) continue;

        const rawStart = startOfDay(task.createdAt);
        const taskStart = rawStart && rawStart <= taskEnd ? rawStart : taskEnd;

        if (taskEnd < weekStart || taskStart > weekEnd) continue;

        const clampedStart = taskStart > weekStart ? taskStart : weekStart;
        const clampedEnd = taskEnd < weekEnd ? taskEnd : weekEnd;

        const startIndex = Math.round((clampedStart - weekStart) / 86400000);
        const endIndex = Math.round((clampedEnd - weekStart) / 86400000);

        rawSegments.push({
          task,
          startIndex,
          endIndex,
          startCol: startIndex + 1,
          span: endIndex - startIndex + 1,
          continuesLeft: taskStart < weekStart,
          continuesRight: taskEnd > weekEnd,
        });
      }

      // Trie par début puis par durée décroissante pour un empilement propre
      rawSegments.sort((a, b) => {
        if (a.startIndex !== b.startIndex) return a.startIndex - b.startIndex;
        return b.span - a.span;
      });

      // Assigne une ligne (row 0, 1, 2...) sans chevauchement horizontal
      const rowEndIndices = [];
      return rawSegments.map((seg) => {
        let assignedRow = rowEndIndices.findIndex((endIdx) => endIdx < seg.startIndex);
        if (assignedRow === -1) {
          assignedRow = rowEndIndices.length;
          rowEndIndices.push(seg.endIndex);
        } else {
          rowEndIndices[assignedRow] = seg.endIndex;
        }
        return {
          ...seg,
          row: assignedRow,
        };
      });
    },
    [tasks]
  );

  return {
    tasksByDate,
    getSegmentsForWeek,
  };
}