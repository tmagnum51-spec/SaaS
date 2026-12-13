import { useState } from 'react';
import styles from './TaskCardProject.module.css';
import { formatDate } from '@/app/utils/formatDate';
import { getInitials } from '@/app/utils/getInitials';
import { addComment } from '@/app/service/taskService';

export default function TaskCardProject({
  task,
  projectId,
  token,
  currentUser,
  onEdit,
  onDelete,
  onCommentAdded,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resolvedProjectId = projectId ?? task.projectId;
  const formattedDate = formatDate(task.dueDate, {day:'numeric', month: 'short'}) || 'Aucune date';
  const isInProgress = task.status === 'IN_PROGRESS';
  const isDone = task.status === 'DONE';
  const comments = task.comments ?? [];

  const currentUserName =
    typeof currentUser === 'string'
      ? currentUser
      : currentUser?.name ||
        currentUser?.fullName ||
        currentUser?.username ||
        currentUser?.email ||
        '';
  const currentUserInitials = currentUserName ? getInitials(currentUserName) : '?';

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    const trimmed = commentInput.trim();
    if (!trimmed || isSubmitting) return;

    try {
      setIsSubmitting(true);
      const createdComment = await addComment(
        resolvedProjectId,
        task.id,
        trimmed,
        token
      );

      onCommentAdded?.(task.id, createdComment);
      setCommentInput('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleComments = () => {
    setIsCommentsOpen((prev) => !prev);
  };

  const toggleMenu = () => {
    setMenuOpen((prev) => {
      if (prev) setConfirmDeleteOpen(false);
      return !prev;
    });
  };

  const handleEditClick = () => {
    setConfirmDeleteOpen(false);
    setMenuOpen(false);
    onEdit?.(task);
  };

  const handleDeleteClick = () => {
    setConfirmDeleteOpen(false);
    setMenuOpen(false);
    onDelete?.(task);
  };

  return (
    <div className={styles.taskCard}>
      <div className={styles.cardContent}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.taskTitle}>
              {task.title}
              <span
                className={`${styles.badge} ${
                  isInProgress ? styles.inProgress : isDone ? styles.done : styles.todo
                }`}
              >
                {isInProgress ? 'En cours' : isDone ? 'Terminé' : 'À faire'}
              </span>
            </h3>
            <p className={styles.taskDescription}>{task.description}</p>
          </div>

          <div className={styles.actionMenuWrapper}>
            <button
              type="button"
              className={styles.editDeletebutton}
              onClick={toggleMenu}
              aria-expanded={menuOpen}
            >
              •••
            </button>

            {menuOpen && (
              <div role="menu" className={styles.actionMenuConfirm}>
                <button
                  type="button"
                  role="menuitem"
                  className={styles.actionMenuItem}
                  onClick={handleEditClick}
                >
                  Modifier
                </button>

                {onDelete && !confirmDeleteOpen && (
                  <button
                    type="button"
                    role="menuitem"
                    className={`${styles.actionMenuItem} ${styles.deleteItem}`}
                    onClick={() => setConfirmDeleteOpen(true)}
                  >
                    Supprimer
                  </button>
                )}

                {onDelete && confirmDeleteOpen && (
                  <div className={styles.confirmDeleteBox}>
                    <span className={styles.confirmDeleteText}> Pour de vrai ?</span>
                    <div className={styles.confirmDeleteActions}>
                      <button
                        type="button"
                        className={styles.actionMenuItem}
                        onClick={() => setConfirmDeleteOpen(false)}
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionMenuItem} ${styles.deleteItem}`}
                        onClick={handleDeleteClick}
                      >
                        Confirmer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={styles.dateContainer}>
          <span className={styles.metaItem}>
            <span className={styles.label}>Échéance :</span>{' '}
            <svg className={styles.calendarIcon} viewBox="0 0 24 24">
              <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
            </svg>
            {formattedDate}
          </span>
        </div>

        <div className={`${styles.cardFooter} ${isCommentsOpen ? styles.cardFooterExpanded : ''}`}>
          <div className={styles.footerTopRow}>
            <div className={styles.metaInfo}>
              <span>Commentaires : {comments.length}</span>
              <button
                type="button"
                className={styles.commentsToggleBtn}
                onClick={toggleComments}
                aria-expanded={isCommentsOpen}
                aria-label={isCommentsOpen ? 'Masquer les commentaires' : 'Afficher les commentaires'}
              >
                <svg
                  className={`${styles.chevron} ${isCommentsOpen ? styles.chevronOpen : ''}`}
                  viewBox="0 0 24 24" 
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>
          </div>

          {isCommentsOpen && (
            <div className={styles.commentsPanel}>
              {comments.length > 0 ? (
                <ul className={styles.commentsList}>
                  {comments.map((comment, index) => {
                    const authorName =
                      typeof comment.author === 'string'
                        ? comment.author
                        : comment.author?.name || comment.author?.email || 'Utilisateur';
                    const initials = getInitials(authorName);
                    const rawDate = comment?.updatedAt || comment?.createdAt;
                    const comDate = formatDate(rawDate);

                    return (
                      <div key={comment.id ?? index} className={styles.comContainer}>
                        <div className={authorName && currentUserName && authorName === currentUserName
                          ? styles.currentUserInitials
                          : styles.authorInitials} aria-hidden="true">{initials}</div>
                        <li className={styles.commentItem}>
                          <div className={styles.commentHeader}>
                            <span className={styles.commentAuthor}>{authorName}</span>
                            {comDate && (
                              <time dateTime={rawDate} className={styles.commentDate}>
                                {comDate}
                              </time>
                            )}
                          </div>
                          <p className={styles.commentText}>
                            {typeof comment === 'string' ? comment : comment.content ?? comment.text}
                          </p>
                        </li>
                      </div>
                    );
                  })}
                </ul>
              ) : (
                <p className={styles.emptyComments}>Aucun commentaire pour le moment.</p>
              )}

              <div className={styles.newCommentWrapper}>
                <div className={styles.comContainer}>
                  
                  <div className={styles.currentUserInitials} aria-hidden="true">
                    {currentUserInitials ? currentUserInitials : ""}
                  </div>
                  <form
                    id={`comment-form-${task.id}`}
                    onSubmit={handleCommentSubmit}
                    className={styles.newCommentBox}
                  >
                    <input
                      type="text"
                      className={styles.inputComment}
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Ajouter un commentaire..."
                      aria-label={
                        task?.title
                          ? `Ajouter un commentaire pour la tâche ${task.title}`
                          : 'Ajouter un commentaire'
                      }
                      disabled={isSubmitting}
                    />
                  </form>
                </div>

                <div className={styles.commentFormFooter}>
                  <button
                    type="submit"
                    form={`comment-form-${task.id}`}
                    className={styles.submitCommentBtn}
                    disabled={isSubmitting || !commentInput.trim()}
                  >
                    {isSubmitting ? 'Envoi...' : 'Envoyer'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}