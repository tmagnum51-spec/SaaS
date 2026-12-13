'use client';

import {useCallback, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { createProjects } from '@/app/service/projectService';
import ModalWrapper from './ModalWrapper';
import ContributorSelector from './ContributorSelector';
import styles from './CreateProjectModal.module.css';

export default function CreateProjectModal({ isOpen, onClose, onProjectCreated }) {
  const { token } = useAuth();

  const [projectTitle, setProjectTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [selectedContributorIds, setSelectedContributorIds] = useState([]);
  const [selectedContributors, setSelectedContributors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  

  const resetAndClose = () => {
    setProjectTitle('');
    setProjectDescription('');
    setSelectedContributorIds([]);
    setSelectedContributors([]);
    setError('');
    onClose();
  };

  const handleSelectedUsersChange = useCallback((users) => {
  setSelectedContributors(users);
}, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError('');

    const contributorEmails = selectedContributors
    .map((user) => user.email?.trim().toLowerCase())
    .filter(Boolean);

    const newProject = {
      name: projectTitle.trim(),
      description: projectDescription.trim(),
      contributors: contributorEmails,
    };

    try {
      const response = await createProjects(newProject, token);
      const createdProject =
      response?.data?.project ?? response?.project ?? response?.data ?? response;

      
      onProjectCreated?.(createdProject);
      resetAndClose();
    } catch (err) {
      setError(err.message || 'Erreur lors de la création du projet.');
    } finally {
      setSubmitting(false);
    }
  };
    const isFormValid =
    projectTitle.trim().length > 0 &&
    projectDescription.trim().length > 0;

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={resetAndClose}
      title="Créer un nouveau projet"
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        <label htmlFor="create-project-title" className={styles.label}>Titre*</label>
        <input
          id="create-project-title"
          type="text"
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          className={styles.input}
          required
        />

        <label htmlFor="create-project-description" className={styles.label}>Description*</label>
        <input
          id="create-project-description"
          type="text"
          value={projectDescription}
          onChange={(e) => setProjectDescription(e.target.value)}
          className={styles.input}
          required
        />

        <ContributorSelector
          label="Contributeurs"
          selectedIds={selectedContributorIds}
          onChange={setSelectedContributorIds}
          onSelectedUsersChange={handleSelectedUsersChange}
        />

        {error && <p className={styles.errorText}>{error}</p>}

        <div className={styles.actions}>
          
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={submitting || !isFormValid}
          >
            {submitting ? 'Ajout...' : 'Ajouter un projet'}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}