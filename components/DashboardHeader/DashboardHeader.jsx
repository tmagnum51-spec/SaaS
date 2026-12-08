'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './DashboardHeader.module.css';
import TaskList from '../TaskList/TaskList';
import TaskKanban from '../TaskKanban/TaskKanban';
import CreateProjectModal from '../modals/CreateProjectModal';
import { useAuth } from '@/app/context/AuthContext';

export default function DashboardHeader({ tasks, projects }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [taskDisplay, setTaskDisplay] = useState('list');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fullName = user?.name || null;

  const projectsMap = Object.fromEntries(
    (projects || []).map((project) => [String(project.id), project.name])
  );

  const handleProjectCreated = () => {
    router.push('/projects');
    router.refresh();
  };

  return (
    <>
      <div className={styles.dashboardContainer}>
        <div className={styles.headerTop}>
          <div>
            <h1 className={styles.DashboardTitle}>Tableau de bord</h1>
            <h2 className={styles.welcomeTitle}>
              Bonjour {fullName}, voici un aperçu de vos projets et tâches
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className={styles.openButton}
          >
            + Créer un projet
          </button>

          <CreateProjectModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onProjectCreated={handleProjectCreated}
          />
        </div>      
      
      <div className={styles.toolbar}>
        <button
            onClick={() => setTaskDisplay('list')}
            className={`${styles.button} ${taskDisplay === 'list' ? styles.active : ''}`}>
            Liste
        </button>
        <button 
            onClick={() => setTaskDisplay('kanban')}
            className={`${styles.button} ${taskDisplay === 'kanban' ? styles.active : ''}`}>
            Kanban
        </button>
      </div>

      <div className={styles.content}>
        {/* On affiche uniquement TaskList en attendant de créer le Kanban */}
        {taskDisplay === 'list' ? (
          <TaskList 
          tasks={tasks}
          projectsMap={projectsMap}
          />
        ) : (
          (
          <TaskKanban 
          tasks={tasks} 
          projectsMap={projectsMap}
          />
        )
        )}
        </div>
      </div>
    </>
  );
}