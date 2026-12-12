'use client';

// Hook pour gérer l'état des champs du formulaire et l'état de soumission
import { useState } from 'react';

// Récupère le token d'authentification de l'utilisateur connecté
import { useAuth } from '@/app/context/AuthContext';

// Fonction d'appel API pour créer une tâche dans le projet
import { createTask } from '@/app/service/taskService';

// Conteneur générique de modale
import ModalWrapper from './ModalWrapper';

// Sélecteur permettant d'assigner un ou plusieurs membres du projet
import ContributorSelector from './ContributorSelector';

// Styles CSS Modules propres à la création manuelle d'une tâche
import styles from './CreateTaskModal.module.css';

// Valeurs de priorité attendues par l'API et libellés affichés dans l'interface
const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'faible', variant: 'low' },
  { value: 'MEDIUM', label: 'moyenne', variant: 'medium' },
  { value: 'HIGH', label: 'Haute', variant: 'high' },
];

export default function CreateTaskModal({
  isOpen,          // Affiche ou masque la modale
  onClose,         // Ferme la modale
  projectId,       // ID du projet auquel rattacher la tâche
  allowedUserIds,  // Liste des IDs utilisateurs autorisés pour ce projet
  onTaskCreated,   // Callback pour ajouter la nouvelle tâche à l'état du parent
}) {
  const { token } = useAuth();

  // États des champs du formulaire
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');       // Format "YYYY-MM-DD" fourni par <input type="date">
  const [assigneeIds, setAssigneeIds] = useState([]);
  const [priority, setPriority] = useState('MEDIUM');

  // États de chargement et d'erreur
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Réinitialise tous les champs à leur valeur par défaut puis ferme la modale
  const resetAndClose = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setAssigneeIds([]);
    setPriority('MEDIUM');
    setError('');
    onClose();
  };

  // Convertit une date "YYYY-MM-DD" en chaîne ISO UTC à minuit (ex: "2026-12-10T00:00:00.000Z")
  const toUtcIsoString = (dateInput) => {
    if (!dateInput) return undefined;
    const [year, month, day] = dateInput.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day)).toISOString();
  };

  // Soumission du formulaire et création de la tâche via l'API
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // Évite les doubles envois

    setSubmitting(true);
    setError('');

    // Objet envoyé à l'API createTask
    const newTask = {
      title: title.trim(),
      description: description.trim(),
      dueDate: toUtcIsoString(dueDate),
      priority,
      assigneeIds,
    };

    try {
      const rawResult = await createTask(projectId, newTask, token);

      // Selon la structure renvoyée par l'API, on extrait l'objet tâche
      const rawTask = rawResult?.data?.task ?? rawResult?.task ?? rawResult;

      // Force un statut par défaut 'TODO' si l'API ne le renvoie pas
      const createdTask =
        rawTask && typeof rawTask === 'object'
          ? { status: 'TODO', ...rawTask }
          : rawTask;

      // Remonte la tâche créée au composant parent et ferme la modale
      onTaskCreated?.(createdTask);
      resetAndClose();
    } catch (err) {
      setError(err.message || 'Erreur lors de la création de la tâche.');
    } finally {
      setSubmitting(false);
    }
  };

  // Les 3 champs marqués "*" sont obligatoires pour activer le bouton d'envoi
  const isFormValid =
    title.trim().length > 0 &&
    description.trim().length > 0 &&
    Boolean(dueDate);

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={resetAndClose}
      title="Créer une tâche"
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Champ Titre */}
        <div className={styles.fieldGroup}>
          <label htmlFor="task-title" className={styles.label}>
            Titre*
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={styles.input}
            required
          />
        </div>

        {/* Champ Description */}
        <div className={styles.fieldGroup}>
          <label htmlFor="task-description" className={styles.label}>
            Description*
          </label>
          <input
            id="task-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={styles.input}
            required
          />
        </div>

        {/* Champ Échéance */}
        <div className={styles.fieldGroup}>
          <label htmlFor="task-due-date" className={styles.label}>
            Échéance*
          </label>
          <input
            id="task-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={styles.input}
            required
          />
        </div>

        {/* Sélecteur d'assignés */}
        <ContributorSelector
          label="Assigné à :"
          selectedIds={assigneeIds}
          allowedIds={allowedUserIds}
          onChange={setAssigneeIds}
          placeholder="Choisir un ou plusieurs collaborateurs"
          disabled={submitting}
        />

        {/* Sélecteur de priorité sous forme de boutons pilules */}
        <div className={styles.fieldGroup}>
          <span className={styles.label}>Priorité :</span>
          <div className={styles.priorityGroup} role="group" aria-label="priorité">
            {PRIORITY_OPTIONS.map((option) => {
              const isSelected = priority === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPriority(option.value)}
                  disabled={submitting}
                  aria-pressed={isSelected}
                  className={`${styles.priorityPill} ${styles[option.variant]} ${
                    isSelected ? styles.prioritySelected : styles.priorityUnselected
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Message d'erreur éventuel */}
        {error && <p className={styles.errorText}>{error}</p>}

        {/* Bouton de validation */}
        <div className={styles.actions}>
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={submitting || !isFormValid}
          >
            {submitting ? 'Ajout...' : '+ Ajouter une tâche'}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}