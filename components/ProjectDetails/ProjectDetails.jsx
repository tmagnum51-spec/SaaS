'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import styles from '@/app/(protected)/projects/[id]/page.module.css';
import TaskCardProject from '@/components/TaskCardProject/TaskCardProject';
import CalendarProject from '@/components/CalendarProject/CalendarProject';
import ProjectHeader from '@/components/ProjectHeader/ProjectHeader';
import ModifyTaskModal from '@/components/modals/ModifyTaskModal';
import { canDeleteTask } from '@/app/utils/permissions';
import { useProjectTaskHandlers } from '@/app/hooks/useProjectTaskHandlers';
import { API_URL } from '@/app/service/api';

export default function ProjectDetails() {
  const { id } = useParams();
  const { user, token, loading: authLoading } = useAuth();
  const currentUserId = user?.id ?? user?._id ?? user?.userId ?? null;

  const [taskDisplay, setTaskDisplay] = useState('list');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [project, setProject] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [error, setError] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  const allowedUserIds = [
    project?.owner?.id ?? project?.ownerId,
    ...(project?.members ?? []).map(
      (member) => member?.user?.id ?? member?.userId ?? member?.id
    ),
  ].filter(Boolean);

  useEffect(() => {
    if (authLoading || !id) return;

    async function loadProjectAndTasks() {
      setLoadingTasks(true);
      setError(null);

      try {
        const [projectRes, tasksRes] = await Promise.all([
          fetch(`${API_URL}/projects/${id}`, {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
          }),
          fetch(`${API_URL}/projects/${id}/tasks`, {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
          }),
        ]);
        console.log('Project response:', projectRes);
        console.log('Tasks response:', tasksRes);

        if (!tasksRes.ok) {
          throw new Error(`Erreur serveur (${tasksRes.status})`);
        }

        if (projectRes.ok) {
          const projectJson = await projectRes.json();
          setProject(projectJson?.data?.project ?? projectJson?.data ?? null);
        }

        const json = await tasksRes.json();
        const taskList = Array.isArray(json?.data?.tasks) ? json.data.tasks : [];
        setTasks(taskList);
        console.log('Fetched tasks:', taskList);
      } catch (err) {
        console.error('Erreur chargement tâches projet :', err);
        setError('Impossible de charger les tâches du projet.');
      } finally {
        setLoadingTasks(false);
      }
    }

    loadProjectAndTasks();
  }, [id, authLoading, user?.id]);
  

  const {
    handleTaskCreated,
    handleTaskEdited,
    handleCommentAdded,
    handleDeleteTask,
  } = useProjectTaskHandlers({
    projectId: id,
    token,
    setTasks,
    setError,
  });

  if (authLoading || loadingTasks) {
    return <p className={styles.noTasks}>Chargement du projet...</p>;
  }

  if (error) {
    return <p className={styles.noTasks}>{error}</p>;
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTasks = tasks.filter((task) => {
    const statusMatch = statusFilter === 'ALL' || task.status === statusFilter;

    if (!statusMatch) return false;
    if (!normalizedQuery) return true;

    const titleMatch = task.title?.toLowerCase().includes(normalizedQuery);
    const descriptionMatch = task.description
      ?.toLowerCase()
      .includes(normalizedQuery);
    return titleMatch || descriptionMatch;
  });

  return (
    <>
      <div>
        <ProjectHeader onTaskCreated={handleTaskCreated} />
      </div>

      <div className={styles.taskBarContainer}>
        <div className={styles.taskListContainer}>
          <div className={styles.headerSection}>
            <div>
              <h2 className={styles.sectionTitle}>Tâches du projet</h2>
              <p className={styles.sectionSubtitle}>Par ordre de priorité</p>
            </div>

            <div className={styles.controlsGroup}>
              <div className={styles.toolbar}>
                <button
                  type="button"
                  onClick={() => setTaskDisplay('list')}
                  className={`${styles.button} ${
                    taskDisplay === 'list' ? styles.active : ''
                  }`}
                >
                  <span><svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="14" 
                  height="14" 
                  viewBox="0 0 24 24" fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="lucide lucide-clipboard-check preview-icon">
                    <rect width="8" height="4" x="8" y="2" rx="1" ry="1"/>
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                    <path d="m9 14 2 2 4-4"/></svg> Liste</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTaskDisplay('calendar')}
                  className={`${styles.button} ${
                    taskDisplay === 'calendar' ? styles.active : ''
                  }`}
                >
                  <span><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-calendar-range preview-icon"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M16 2v3"/><path d="M3 9h18"/><path d="M8 2v3"/><path d="M17 13h-6"/><path d="M13 17H7"/><path d="M7 13h.01"/><path d="M17 17h.01"/></svg> Calendrier</span>
                </button>
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filtrer par statut"
                className={styles.statusSelect}
              >
                <option value="ALL">Statut</option>
                <option value="TODO">À faire</option>
                <option value="IN_PROGRESS">En cours</option>
                <option value="DONE">Terminée</option>
              </select>

              <div className={styles.searchBar}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une tâche"
                  aria-label="Rechercher une tâche"
                  className={styles.searchInput}
                />
                <svg
                  className={styles.searchIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
            </div>
          </div>

          <div className={styles.content}>
            {taskDisplay === 'list' ? (
              filteredTasks.length === 0 ? (
                <p className={styles.noTasks}>
                  Aucune tâche assignée pour ce projet.
                </p>
              ) : (
                <div className={styles.cardsWrapper}>
                  {filteredTasks.map((task) => (
                    <TaskCardProject
                      key={task.id}
                      task={task}
                      projectId={id}
                      token={token ?? null}
                      currentUser={user}
                      onEdit={(taskToEdit) => setEditingTask(taskToEdit)}
                      onDelete={
                        canDeleteTask(task, project, currentUserId)
                          ? handleDeleteTask
                          : undefined
                      }
                      onCommentAdded={handleCommentAdded}
                    />
                  ))}
                </div>
              )
            ) : (
              <CalendarProject
                tasks={filteredTasks}
                onSelectTask={(taskToEdit) => setEditingTask(taskToEdit)}
                onSelectDate={(date) => {
                 
                }}
              />
            )}
          </div>
        </div>
      </div>

      <ModifyTaskModal
        isOpen={Boolean(editingTask)}
        onClose={() => setEditingTask(null)}
        projectId={id}
        task={editingTask}
        allowedUserIds={allowedUserIds}
        onTaskModified={handleTaskEdited}
      />
    </>
  );
}