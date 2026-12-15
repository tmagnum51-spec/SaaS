'use client';

// Hooks React pour gérer les états locaux de la modale
import { useState } from 'react';

// Contexte d'authentification (récupère le token JWT pour appeler createTask)
import { useAuth } from '@/app/context/AuthContext';

// Fonction API existante pour créer une tâche en base de données
import { createTask } from '@/app/service/taskService';

// Wrapper de modale réutilisé dans ton projet
import ModalWrapper from './ModalWrapper';

// Feuille de style dédiée à cette modale (à créer ensuite)
import styles from './SuggestTasksModal.module.css';

// Icône étoile / sparkle orange présente dans les deux maquettes
function SparkleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
    </svg>
  );
}

// Convertit un nombre de jours (ex: 7 jours) en date ISO UTC attendue par createTask
function daysToUtcIso(daysFromNow = 7) {
  const safeDays = Number.isFinite(Number(daysFromNow))
    ? Number(daysFromNow)
    : 7;
  const nowMs = Date.now();
  const date = new Date(nowMs + safeDays * 24 * 60 * 60 * 1000);
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  ).toISOString();
}

export default function SuggestTasksModal({
  isOpen,
  onClose,
  projectId,
  projectName,
  projectDescription,
  projectOwnerId,
  onTaskCreated,
  
}) {
  const { token } = useAuth();

  // Texte saisi dans la barre de prompt en bas
  const [prompt, setPrompt] = useState('');

  // Liste des propositions renvoyées par l'IA (éditables et supprimables avant création)
  const [suggestions, setSuggestions] = useState([]);

  // Index de la proposition actuellement en cours d'édition (null si aucune)
  const [editingIndex, setEditingIndex] = useState(null);

  // Brouillon temporaire pendant l'édition d'une carte
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDescription, setDraftDescription] = useState('');

  // États de chargement et d'erreur
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [submittingTasks, setSubmittingTasks] = useState(false);
  const [error, setError] = useState('');

  // Réinitialise tous les états puis ferme la modale
  const resetAndClose = () => {
    setPrompt('');
    setSuggestions([]);
    setEditingIndex(null);
    setDraftTitle('');
    setDraftDescription('');
    setLoadingSuggestions(false);
    setSubmittingTasks(false);
    setError('');
    onClose();
  };

  // 1. Appelle notre Route Handler Next.js (/api/ai/suggest-tasks) pour obtenir des propositions
  const handleGenerateSuggestions = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || loadingSuggestions || submittingTasks) return;

    setLoadingSuggestions(true);
    setError('');
    setEditingIndex(null);

    try {
      const response = await fetch('/api/ai/suggest-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          projectName,
          projectDescription,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Impossible de générer des suggestions.');
      }

      // On stocke les propositions renvoyées par Gemini
      const generatedTasks = Array.isArray(data?.tasks) ? data.tasks : [];
      setSuggestions(generatedTasks);
    } catch (err) {
      setError(err.message || 'Erreur lors de la génération des tâches.');
    } finally {
      setLoadingSuggestions(false);
    }
  };

  // 2. Supprime une proposition de la liste locale (pas encore créée en BDD)
  const handleDeleteSuggestion = (indexToRemove) => {
    setSuggestions((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    if (editingIndex === indexToRemove) {
      setEditingIndex(null);
    }
  };

  // 3. Ouvre le mode édition sur la carte choisie
  const handleStartEdit = (item, index) => {
    setEditingIndex(index);
    setDraftTitle(item.title || '');
    setDraftDescription(item.description || '');
  };

  // 4. Valide les modifications locales sur une proposition
  const handleSaveEdit = (indexToSave) => {
    setSuggestions((prev) =>
      prev.map((item, idx) =>
        idx === indexToSave
          ? {
              ...item,
              title: draftTitle.trim() || 'Nom de la tâche',
              description: draftDescription.trim(),
            }
          : item
      )
    );
    setEditingIndex(null);
  };

  // 5. Crée réellement toutes les propositions restantes en BDD via createTask
  const handleAddAllTasks = async () => {
    if (suggestions.length === 0 || submittingTasks || loadingSuggestions) return;

    setSubmittingTasks(true);
    setError('');

    try {
      for (const suggestion of suggestions) {
        // Format identique à CreateTaskModal pour que la tâche soit enregistrée pareil en BDD
        const payload = {
          title: suggestion.title?.trim() || 'Nouvelle tâche',
          description: suggestion.description?.trim() || 'Tâche suggérée par IA',
          dueDate: daysToUtcIso(suggestion.suggestedDaysFromNow),
          priority: ['LOW', 'MEDIUM', 'HIGH'].includes(suggestion.priority)
            ? suggestion.priority
            : 'MEDIUM',
          assigneeIds: projectOwnerId ? [projectOwnerId] : [],
        };

        const rawResult = await createTask(projectId, payload, token);
        const rawTask = rawResult?.data?.task ?? rawResult?.task ?? rawResult;
        const createdTask =
          rawTask && typeof rawTask === 'object'
            ? { status: 'TODO', ...rawTask }
            : rawTask;

        // Notifie le parent pour mettre à jour la liste des tâches affichées
        onTaskCreated?.(createdTask);
      }

      // Tout a été ajouté : on réinitialise et on ferme la modale
      resetAndClose();
    } catch (err) {
      setError(err.message || "Erreur lors de l'ajout des tâches.");
    } finally {
      setSubmittingTasks(false);
    }
  };

  // Le titre change selon qu'on a déjà des propositions affichées ou non
  const hasSuggestions = suggestions.length > 0;
  const modalTitleText = hasSuggestions ? 'Vos tâches...' : 'Créer une tâche';

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={resetAndClose}
      title={
        <span className={styles.modalTitle}>
          <span className={styles.sparkleIcon}>
            <SparkleIcon />
          </span>
          {modalTitleText}
        </span>
      }
    >
      <div className={styles.container}>
        {/* Zone centrale : affichage des propositions, chargement ou erreur */}
        <div className={styles.contentArea}>
          {loadingSuggestions && (
            <p className={styles.statusText}>Génération des propositions en cours...</p>
          )}

          {error && <p className={styles.errorText}>{error}</p>}

          {!loadingSuggestions && hasSuggestions && (
            <>
              <ul className={styles.cardsList}>
                {suggestions.map((item, idx) => {
                  const isEditing = editingIndex === idx;

                  return (
                    <li key={idx} className={styles.card}>
                      {isEditing ? (
                        // Mode édition inline de la proposition
                        <div className={styles.editBox}>
                          <input
                            type="text"
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            placeholder="Nom de la tâche"
                            className={styles.editInput}
                          />
                          <input
                            type="text"
                            value={draftDescription}
                            onChange={(e) => setDraftDescription(e.target.value)}
                            placeholder="Description de la tâche"
                            className={styles.editInput}
                          />
                          <div className={styles.editActions}>
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(idx)}
                              className={styles.saveEditBtn}
                            >
                              Valider
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingIndex(null)}
                              className={styles.cancelEditBtn}
                            >
                              Annuler
                            </button>
                          </div>
                        </div>
                      ) : (
                        // Affichage normal de la carte de proposition
                        <>
                          <div className={styles.cardTitle}>
                            {item.title || 'Nom de la tâche'}
                          </div>
                          <p className={styles.cardDescription}>
                            {item.description || 'Description de la tâche'}
                          </p>
                          <div className={styles.cardActions}>
                            <button
                              type="button"
                              onClick={() => handleDeleteSuggestion(idx)}
                              className={styles.actionBtn}
                              disabled={submittingTasks}
                            >
                              Supprimer
                            </button>
                            <span className={styles.separator}>|</span>
                            <button
                              type="button"
                              onClick={() => handleStartEdit(item, idx)}
                              className={styles.actionBtn}
                              disabled={submittingTasks}
                            >
                              Modifier
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* Bouton principal sombre "+ Ajouter les tâches" */}
              <div className={styles.bulkActionRow}>
                <button
                  type="button"
                  onClick={handleAddAllTasks}
                  className={styles.addAllBtn}
                  disabled={submittingTasks || editingIndex !== null}
                >
                  {submittingTasks ? 'Ajout en cours...' : '+ Ajouter les tâches'}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Barre de prompt fixe en bas avec bouton rond orange "+" */}
        <form onSubmit={handleGenerateSuggestions} className={styles.promptBar}>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Décrivez les tâches que vous souhaitez ajouter..."
            aria-label="Décrivez les tâches que vous souhaitez ajouter"
            className={styles.promptInput}
            disabled={loadingSuggestions || submittingTasks}
          />
          <button
            type="submit"
            className={styles.sendBtn}
            disabled={!prompt.trim() || loadingSuggestions || submittingTasks}
            aria-label="Envoyer la description à l'IA"
          >
            +
          </button>
        </form>
      </div>
    </ModalWrapper>
  );
}
