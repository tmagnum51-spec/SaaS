import styles from './CalendarProject.module.css';
import { useCalendarNavigation } from '@/app/hooks/useCalendarNavigation';
import { useCalendarTasks } from '@/app/hooks/useCalendarTasks';

const STATUS_META = {
  TODO: { label: 'À faire', className: styles.todo },
  IN_PROGRESS: { label: 'En cours', className: styles.inProgress },
  DONE: { label: 'Terminé', className: styles.done },
};

const WEEKDAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function formatCellDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function CalendarProject({
  tasks = [],
  onSelectTask,
  onSelectDate,
}) {
  const {
    currentDate,
    todayKey,
    selectedDayKey,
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
  } = useCalendarNavigation();

  const { tasksByDate, getSegmentsForWeek } = useCalendarTasks(tasks);
  const selectedDayTasks = tasksByDate.get(selectedDayKey) ?? [];

  const getStatusMeta = (status) => {
    const normalized = String(status ?? 'TODO').toUpperCase();
    return STATUS_META[normalized] ?? STATUS_META.TODO;
  };

  const renderContinuousBar = (seg, keyPrefix) => {
    const meta = getStatusMeta(seg.task.status);
    return (
      <button
        key={`${keyPrefix}-${seg.task.id ?? seg.startCol}-${seg.row}`}
        type="button"
        className={`${styles.continuousBar} ${meta.className} ${
          seg.continuesLeft ? styles.continuesLeft : ''
        } ${seg.continuesRight ? styles.continuesRight : ''}`}
        style={{
          gridColumn: `${seg.startCol} / span ${seg.span}`,
          gridRow: seg.row + 1,
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectTask?.(seg.task);
        }}
        title={`${seg.task.title} — ${meta.label}`}
      >
        <span className={styles.taskBarTitle}>
          {seg.continuesLeft ? `‹ ${seg.task.title}` : seg.task.title}
        </span>
        {seg.continuesRight && (
          <span className={styles.continueArrow}>›</span>
        )}
      </button>
    );
  };

  return (
    <div className={styles.calendarContainer}>
      <div className={styles.toolbar}>
        <div className={styles.leftControls}>
          <div className={styles.arrowGroup} role="group" aria-label="Navigation période">
            <button
              type="button"
              className={styles.iconBtn}
              onClick={goPrev}
              aria-label="Période précédente"
              title="Précédent"
            >
              ‹
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={goNext}
              aria-label="Période suivante"
              title="Suivant"
            >
              ›
            </button>
          </div>

          <button type="button" className={styles.todayBtn} onClick={goToday}>
            Aujourd&apos;hui
          </button>
        </div>

        <div className={styles.centerControl}>
          <select
            aria-label="Sélectionner le mois"
            className={styles.monthSelect}
            value={monthIndex}
            onChange={(e) => selectMonth(e.target.value)}
          >
            {monthOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label} {year}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.rightControls} role="group" aria-label="Échelle d'affichage">
          <button
            type="button"
            className={`${styles.zoomBtn} ${viewMode === 'day' ? styles.zoomBtnActive : ''}`}
            onClick={() => setViewMode('day')}
          >
            Jour
          </button>
          <button
            type="button"
            className={`${styles.zoomBtn} ${viewMode === 'week' ? styles.zoomBtnActive : ''}`}
            onClick={() => setViewMode('week')}
          >
            Semaine
          </button>
          <button
            type="button"
            className={`${styles.zoomBtn} ${viewMode === 'month' ? styles.zoomBtnActive : ''}`}
            onClick={() => setViewMode('month')}
          >
            Mois
          </button>
        </div>
      </div>

      {viewMode === 'month' && (
        <div className={styles.monthGridWrapper}>
          <div className={styles.weekdaysRow}>
            {WEEKDAYS_FR.map((dayName) => (
              <div key={dayName} className={styles.weekdayHeader}>
                {dayName}
              </div>
            ))}
          </div>

          <div className={styles.weeksList}>
            {monthWeeks.map((weekDaysRow, weekIdx) => {
              const weekSegments = getSegmentsForWeek(weekDaysRow);

              return (
                <div key={weekIdx} className={styles.weekRow}>
                  <div className={styles.weekDaysBackground}>
                    {weekDaysRow.map(({ date, isCurrentMonth }, dayIdx) => {
                      const key = formatCellDateKey(date);
                      const isToday = key === todayKey;

                      return (
                        <div
                          key={`${key}-${dayIdx}`}
                          className={`${styles.dayCell} ${
                            !isCurrentMonth ? styles.outsideMonth : ''
                          } ${isToday ? styles.todayCell : ''}`}
                          onClick={() => onSelectDate?.(date)}
                        >
                          <div className={styles.dayHeader}>
                            <span
                              className={`${styles.dayNumber} ${
                                isToday ? styles.todayNumber : ''
                              }`}
                            >
                              {date.getDate()}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className={styles.weekBarsOverlay}>
                    {weekSegments.map((seg) =>
                      renderContinuousBar(seg, `m-${weekIdx}`)
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {viewMode === 'week' && (
        <div className={styles.weekViewWrapper}>
          <div className={styles.weekViewDays}>
            {weekDays.map((date) => {
              const key = formatCellDateKey(date);
              const isToday = key === todayKey;

              return (
                <div
                  key={key}
                  className={`${styles.weekViewCol} ${isToday ? styles.todayCell : ''}`}
                  onClick={() => onSelectDate?.(date)}
                >
                  <div className={styles.weekViewColHeader}>
                    <span className={styles.weekdayHeader}>
                      {date.toLocaleDateString('fr-FR', { weekday: 'short' })}
                    </span>
                    <span
                      className={`${styles.dayNumber} ${
                        isToday ? styles.todayNumber : ''
                      }`}
                    >
                      {date.getDate()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.weekViewBars}>
            {getSegmentsForWeek(weekDays).map((seg) =>
              renderContinuousBar(seg, 'w')
            )}
          </div>
        </div>
      )}

      {viewMode === 'day' && (
        <div className={styles.dayViewPanel}>
          <div className={styles.dayViewTitle}>
            {currentDate.toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </div>

          {selectedDayTasks.length > 0 ? (
            <div className={styles.dayViewBars}>
              {selectedDayTasks.map((task, taskIdx) => {
                const meta = getStatusMeta(task.status);
                return (
                  <button
                    key={task.id ?? `${selectedDayKey}-${taskIdx}`}
                    type="button"
                    className={`${styles.taskBar} ${styles.taskBarLarge} ${meta.className}`}
                    onClick={() => onSelectTask?.(task)}
                  >
                    <span className={styles.taskBarTitle}>{task.title}</span>
                    <span className={styles.taskBarStatus}>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className={styles.emptyDayText}>Aucune tâche prévue pour cette journée.</p>
          )}
        </div>
      )}
    </div>
  );
}