'use client'
import { getInitials } from '@/app/utils/getInitials';
import styles from './ProjectsList.module.css';
import Link from 'next/link';
import { useProjectHandlers } from '@/app/hooks/useProjectTaskHandlers';
import ProjectHeader from '../ProjectHeader/ProjectHeader';
import ProjectsHeader from '../ProjectsHeader/ProjectsHeader';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';


export default function ProjectsList({ projects }) {
  const router = useRouter();
  const [projectList, setProjectList] = useState(projects);
  const [error, setError] = useState(null);
  const {handleProjectCreated} = useProjectHandlers({setProjects:setProjectList, setError,})

  useEffect(() => {
    router.refresh();
  }, [router]);

  useEffect(() => {
    setProjectList(projects);
  }, [projects]);

if (error) {
    return (
      <>
        <ProjectsHeader onProjectCreated={handleProjectCreated} />
        <p className={styles.noTasks}>{error}</p>
      </>
    );
  }
  if (projectList === undefined) {
    return (
      <>
      
        <ProjectsHeader onProjectCreated={handleProjectCreated} />
        <p className={styles.noTasks}>Chargement des projets...</p>
      </>
    );
  }
  if (!Array.isArray(projectList) || projectList.length === 0) {
    return (
      <>
      
        <ProjectsHeader onProjectCreated={handleProjectCreated} />
        <div className={styles.emptyState}>
        <p className={styles.noTasks}>Aucun projet</p>
        </div>
      </>
    );
  }
  // 2. Si on arrive ici, c'est qu'il y a des projets : on affiche la liste normalement
  return (
    <>
    <ProjectsHeader onProjectCreated={handleProjectCreated} /> 
    <div className={styles.projectscontainer}>
      <div className={styles.projectsGrid}>
        {projectList.map((project) => {
          // Exemple de calcul ou valeurs par défaut si les tâches ne sont pas encore gérées dans l'API projets
          
          const totalTasks = project.totalTasks ?? 0;
          const completedTasks = project.completedTasks ?? 0;
          const progressPercentage = totalTasks > 0
  ? Math.round((completedTasks / totalTasks) * 100)
  : 0;;

          return (
            <Link 
            key={project.id}
            href={`/projects/${project.id}`} 
            className={styles.projectCard}>
              <div className={styles.cardContent}>
                
                {/* En-tête : Titre et Description */}
                <div className={styles.headerSection}>
                  <h3 className={styles.projectTitle}>{project.name}</h3>
                  <p className={styles.projectDescription}>{project.description}</p>
                </div>

                {/* Section Progression */}
                <div className={styles.progressSection}>
                  <div className={styles.progressHeader}>
                    <span>Progression</span>
                    <span>{progressPercentage}%</span>
                  </div>
                  <div className={styles.progressBarBackground}>
                    <div 
                      className={styles.progressBarFill} 
                      style={{ width: `${progressPercentage}%` }}
                    ></div>
                  </div>
                  <span className={styles.tasksCountText}>
                    {completedTasks}/{totalTasks} tâches terminées
                  </span>
                </div>

              

                {/* Pied de carte : Équipe et Membres / Rôles */}
                <div className={styles.cardFooter}>
                  <div className={styles.teamLabel}>
                  <span><svg width="12" height="11" viewBox="0 0 12 11" fill="none" xmlns="http://www.w3.org/2000/svg">

<path d="M7.52637 6.94727C9.78424 6.94727 11.579 8.74215 11.5791 11H3.47363C3.47372 8.74222 5.2686 6.94738 7.52637 6.94727ZM3.87891 5.21094C4.11047 5.73187 4.45811 6.19468 4.86328 6.54199C3.99485 7.06305 3.2998 7.81614 2.89453 8.68457H0C0 6.77405 1.56313 5.21099 3.47363 5.21094H3.87891ZM7.52637 0.579102C9.12507 0.579102 10.4208 1.87494 10.4209 3.47363C10.4209 5.07238 9.12511 6.36816 7.52637 6.36816C5.92769 6.36809 4.63184 5.07233 4.63184 3.47363C4.63189 1.87499 5.92772 0.579177 7.52637 0.579102ZM3.47363 0C3.99467 0 4.45802 0.173434 4.86328 0.462891C3.99488 1.15761 3.47367 2.25787 3.47363 3.47363C3.47363 3.8789 3.53167 4.28446 3.64746 4.63184H3.47363C2.19994 4.63182 1.1582 3.58913 1.1582 2.31543C1.15843 1.04192 2.20008 1.19628e-05 3.47363 0Z" fill="#6B7280"/>

</svg>  Équipe ({project.members ? project.members.length : 0})</span>
                  </div>
                  <div className={styles.membersList}>
                    {/* Propriétaire */}
                    <div className={styles.InitialsBadgeOwner}>
                      <span className={styles.avatarOwnerInitials}>
                        {getInitials(project.owner?.name)}
                      </span>
                    </div>
                    <div className={styles.memberBadgeOwner}>
                      <span className={styles.roleText}>Propriétaire</span>
                    </div>

                    {/* Autres membres */}
                    {project.members && project.members.map((member) => {
                      // Évite de réafficher le propriétaire s'il est déjà dans members
                      if (member.user?.id === project.owner?.id) return null;
                      
                      const memberName = member.user?.name 
                       
                      return (
                        <div key={member.id} className={styles.memberBadge}>
                          <span className={styles.avatarInitials}>{getInitials(memberName)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </Link>
          );
        })}
      </div>
    </div>
    </>
  );
}