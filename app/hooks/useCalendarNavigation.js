import { useMemo, useState } from 'react';

function toDateKey(dateInput) {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date, amount) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

function getMonthWeeks(year, monthIndex) {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const lastOfMonth = new Date(year, monthIndex + 1, 0);

  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = addDays(firstOfMonth, -startOffset);

  const endOffset = 6 - ((lastOfMonth.getDay() + 6) % 7);
  const gridEnd = addDays(lastOfMonth, endOffset);

  const weeks = [];
  let cursor = new Date(gridStart);

  while (cursor <= gridEnd) {
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(cursor, i);
      weekDays.push({
        date: d,
        isCurrentMonth: d.getMonth() === monthIndex && d.getFullYear() === year,
      });
    }
    weeks.push(weekDays);
    cursor = addDays(cursor, 7);
  }

  return weeks;
}

export function useCalendarNavigation() {
  const today = new Date();
  const todayKey = toDateKey(today);

  const [currentDate, setCurrentDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [viewMode, setViewMode] = useState('month'); // 'day' | 'week' | 'month'

  const year = currentDate.getFullYear();
  const monthIndex = currentDate.getMonth();

  const monthOptions = useMemo(() => {
    return Array.from({ length: 12 }, (_, idx) => {
      const label = new Date(year, idx, 1).toLocaleDateString('fr-FR', {
        month: 'long',
      });
      return {
        value: idx,
        label: label.charAt(0).toUpperCase() + label.slice(1),
      };
    });
  }, [year]);

  const monthWeeks = useMemo(
    () => getMonthWeeks(year, monthIndex),
    [year, monthIndex]
  );

  const weekDays = useMemo(() => {
    const now = new Date();
    const base =
      viewMode === 'month'
        ? new Date(year, monthIndex, now.getDate())
        : currentDate;
    const mondayOffset = (base.getDay() + 6) % 7;
    const monday = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() - mondayOffset
    );
    return Array.from({ length: 7 }, (_, i) =>
      new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
    );
  }, [currentDate, viewMode, year, monthIndex]);

  const goPrev = () => {
    setCurrentDate((prev) => {
      if (viewMode === 'day') {
        return new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 1);
      }
      if (viewMode === 'week') {
        return new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7);
      }
      return new Date(prev.getFullYear(), prev.getMonth() - 1, 1);
    });
  };

  const goNext = () => {
    setCurrentDate((prev) => {
      if (viewMode === 'day') {
        return new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 1);
      }
      if (viewMode === 'week') {
        return new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7);
      }
      return new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
    });
  };

  const goToday = () => {
    const now = new Date();
    setCurrentDate(
      viewMode === 'month'
        ? new Date(now.getFullYear(), now.getMonth(), 1)
        : now
    );
  };

  const selectMonth = (nextMonthIndex) => {
    setCurrentDate(new Date(year, Number(nextMonthIndex), 1));
  };

  return {
    currentDate,
    todayKey,
    selectedDayKey: toDateKey(currentDate),
    viewMode,
    setViewMode,
    year,
    monthIndex,
    monthOptions,
    monthWeeks,
    weekDays,
    goPrev,
    goNext,
    goToday,
    selectMonth,
  };
}