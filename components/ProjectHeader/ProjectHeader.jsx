'use client';

// Hooks React pour l'état local et le chargement des données du projet
import { useEffect, useState } from 'react';

// Permet de récupérer l'id du projet dans l'URL si non passé en prop
import { useParams } from 'next/navigation';

// Lien de navigation Next.js pour le bouton retour
import Link from 'next/link';

// Styles CSS Modules de l'en-tête de projet
import styles from './ProjectHeader.module.css';

// Contexte d'authentification (fournit le token JWT et l'état de chargement)
import { useAuth } from '@/app/context/AuthContext';

// Service API pour récupérer les projets de l'utilisateur
import { getProjectsByUser } from '@/app/service/projectService';

// Modales existantes du projet
import CreateTaskModal from '../modals/CreateTaskModal';
import ModifyProjectModal from '../modals/ModifyProjectModal';

// Modale de suggestion de tâches par IA
import SuggestTasksModal from '../modals/SuggestTasksModal';

// Utilitaire d'affichage des initiales pour les avatars contributeurs
import { getInitials } from '@/app/utils/getInitials';

// Icône flèche gauche pour le bouton retour
function ArrowLeftIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  );
}

// Icône sparkle pour le bouton IA
function SparkleIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
    </svg>
  );
}

export default function ProjectHeader({
  projectId,        // ID explicite du projet (optionnel, sinon pris via useParams)
  backHref = '/projects', // URL du bouton retour
  onTaskCreated,    // Callback remonté au parent lorsqu'une tâche est ajoutée
  onProjectUpdated, // Callback remonté au parent lorsque le projet est modifié
  onOpenAI,         // Callback optionnel si le parent écoute aussi l'ouverture de l'IA
}) {
  const params = useParams();
  const id = projectId ?? params?.id;

  const { loading: authLoading, token } = useAuth();

  // Données du projet courant et états d'affichage
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  // Contrôle quelle modale est ouverte : null | 'project' | 'task' | 'ai'
  const [activeModalOpen, setActiveModalOpen] = useState(null);

  // Préparation des informations du propriétaire et des autres membres
  const ownerName = project?.owner?.name || 'Propriétaire';
  const otherMembers = (project?.members ?? []).filter(
    (member) => member.user?.id && member.user?.id !== project?.owner?.id
  );
  const totalCount = project?.owner
    ? 1 + otherMembers.length
    : project?.members?.length ?? 0;

  // Liste des IDs utilisateurs liés au projet (utile pour CreateTaskModal)
  const projectMemberIds = [
    project?.owner?.id,
    ...(project?.members ?? []).map((member) => member.user?.id),
  ].filter(Boolean);

  // Chargement des informations du projet dès que l'ID et l'authentification sont prêts
  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    if (authLoading) return;

    let isMounted = true;

    async function loadProject() {
      setLoading(true);
      try {
        const projects = await getProjectsByUser(token);

        const foundProject =
          projects?.find((p) => String(p.id) === String(id)) ?? null;
        

        if (isMounted) {
          setProject(foundProject);
        }
      } catch (err) {
        console.error('Erreur chargement projet dans ProjectHeader :', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProject();

    // Évite de mettre à jour l'état si le composant est démonté pendant la requête
    return () => {
      isMounted = false;
    };
  }, [id, authLoading, token]);

  // Met à jour l'état local du projet puis prévient le composant parent
  const handleProjectUpdated = (updatedProject) => {
    if (updatedProject) {
      setProject((prev) => ({
        ...prev,
        ...updatedProject,
      }));
    }
    onProjectUpdated?.(updatedProject);
  };

  // Ouvre la modale IA et notifie éventuellement le parent
  const handleOpenAIModal = () => {
    setActiveModalOpen('ai');
    onOpenAI?.();
  };

  if (!id) return null;

  // État de chargement initial du header
  if (loading) {
    
    return (
      <header className={styles.dashboardContainer}>
        <div className={styles.headerContent}>
          <div className={styles.headerTop}>
            <div>
              <h1 className={styles.DashboardTitle}>Chargement...</h1>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={styles.dashboardContainer}>
    

      {/* Contenu principal aligné avec la liste des tâches */}
      <div className={styles.headerContent}>
        <div className={styles.headerTop}>
          <div>
            <div className={styles.TitleDescButton}>
              <Link
                href={backHref}
                className={styles.backButton}
                aria-label="Retour aux projets"
                title="Retour aux projets"
              >
                <ArrowLeftIcon />
              </Link>
              <div className={styles.TitleDesc}>
                <h1 className={styles.DashboardTitle}>
                  {project?.name ?? 'Projet introuvable'}
                  <button
                    type="button"
                    className={styles.modifyLink}
                    onClick={() => setActiveModalOpen('project')}
                  >
                    modifier
                  </button>
                </h1>
                {project?.description && (
                  <p className={styles.projectDescription}>{project.description}</p>
                )}
              </div>

              {/* Boutons d'action : création manuelle et suggestion par IA */}
              <div className={styles.headerActions}>
                <button
                  type="button"
                  className={styles.openButton}
                  onClick={() => setActiveModalOpen('task')}
                >
                  + Crée une tâche
                </button>

                <button
                  type="button"
                  className={styles.aiButton}
                  onClick={handleOpenAIModal}
                  aria-label="Ouvrir l'assistant IA"
                >
                  <SparkleIcon />
                  <span>IA</span>
                </button>
              </div>
            </div>

            {/* Modale de modification du projet */}
            <ModifyProjectModal
              isOpen={activeModalOpen === 'project'}
              onClose={() => setActiveModalOpen(null)}
              project={project}
              onProjectUpdated={handleProjectUpdated}
            />

            {/* Modale de création manuelle d'une tâche */}
            <CreateTaskModal
              isOpen={activeModalOpen === 'task'}
              onClose={() => setActiveModalOpen(null)}
              projectId={id}
              allowedUserIds={projectMemberIds}
              onTaskCreated={onTaskCreated}
            />

            {/* Modale de suggestion et d'ajout de tâches via Gemini */}
            <SuggestTasksModal
              isOpen={activeModalOpen === 'ai'}
              onClose={() => setActiveModalOpen(null)}
              projectId={id}
              projectName={project?.name}
              projectDescription={project?.description}
              projectOwnerId={project?.owner?.id}
              onTaskCreated={onTaskCreated}
            />

            {/* Barre des contributeurs du projet */}
            <div className={styles.contributorsBar}>
              <div className={styles.contributorsLeft}>
                <span className={styles.contributorsLabel}>Contributeurs</span>
                <span className={styles.contributorsCount}>
                  {totalCount} {totalCount <= 1 ? 'personne' : 'personnes'}
                </span>
              </div>

              <div className={styles.contributorsRight}>
                {project?.owner && (
                  <div className={styles.ownerGroup}>
                    <span className={styles.ownerAvatar}>{getInitials(ownerName)}</span>
                    <span className={styles.ownerPill}>Propriétaire</span>
                  </div>
                )}

                {otherMembers.map((member, index) => {
                  const memberName =
                    member.user?.name?.trim() || member.user?.email || 'Membre';

                  return (
                    <div
                      key={member.id ?? member.user?.id ?? index}
                      className={styles.memberGroup}
                    >
                      <span className={styles.memberAvatar}>{getInitials(memberName)}</span>
                      <span className={styles.memberPill}>{memberName}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}