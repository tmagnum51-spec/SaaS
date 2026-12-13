'use client';

// Imports React et dépendances applicatives
import { useState, useEffect } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { updateProfile, updatePassword } from '@/app/service/userService';
import styles from './Profile.module.css';

// Règle de validation alignée sur le backend (8+ caractères, 1 minuscule, 1 majuscule, 1 chiffre)
const PASSWORD_ERROR_MESSAGE =
  'Le nouveau mot de passe doit contenir au moins 8 caractères, une lettre majuscule, une lettre minuscule et un chiffre';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// Découpe un nom complet ("Prénom Nom") en prénom et nom séparés
function splitFullName(user) {
  const fullName = user?.name || user?.nomComplet || '';
  const spaceIndex = fullName.indexOf(' ');
  return {
    prenom: spaceIndex !== -1 ? fullName.substring(0, spaceIndex) : fullName,
    nom: spaceIndex !== -1 ? fullName.substring(spaceIndex + 1) : '',
  };
}

// Valide le nouveau mot de passe uniquement s'il est renseigné
function validateNewPassword(value) {
  if (!value) return null;
  if (!PASSWORD_REGEX.test(value)) {
    return PASSWORD_ERROR_MESSAGE;
  }
  return null;
}

export default function Profile({ initialData, onProfileUpdated }) {
  // Récupération de l'authentification et initialisation des données utilisateur
  const { token, updateUser } = useAuth();
  const userData = initialData?.user || initialData || {};
  const initialNames = splitFullName(userData);

  // États des champs du formulaire
  const [nom, setNom] = useState(initialNames.nom);
  const [prenom, setPrenom] = useState(initialNames.prenom);
  const [email, setEmail] = useState(userData.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');

  // États d'UI : mode édition, sauvegarde en cours, messages de retour
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Synchronise les champs si initialData change après le montage initial
  useEffect(() => {
    if (initialData) {
      const u = initialData.user || initialData;
      const { prenom: p, nom: n } = splitFullName(u);
      setPrenom(p);
      setNom(n);
      setEmail(u.email || '');
    }
  }, [initialData]);

  // Réinitialise les champs et quitte le mode édition
  const handleCancel = () => {
    const u = initialData?.user || initialData || {};
    const { prenom: p, nom: n } = splitFullName(u);
    setPrenom(p);
    setNom(n);
    setEmail(u.email || '');
    setCurrentPassword('');
    setPassword('');
    setError('');
    setSuccessMessage('');
    setIsEditing(false);
  };

  // Soumet la mise à jour du profil, puis celle du mot de passe si demandé
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isEditing || saving) return;

    setError('');
    setSuccessMessage('');

    const trimmedCurrentPassword = currentPassword.trim();
    const trimmedNewPassword = password.trim();

    // Si un nouveau mot de passe est saisi, vérifier la présence de currentPassword et la validité du nouveau
    if (trimmedNewPassword) {
      if (!trimmedCurrentPassword) {
        setError('Veuillez saisir votre mot de passe actuel.');
        return;
      }

      const passwordValidationError = validateNewPassword(trimmedNewPassword);
      if (passwordValidationError) {
        setError(passwordValidationError);
        return;
      }
    }

    setSaving(true);
    const combinedName = `${prenom.trim()} ${nom.trim()}`.trim();

    try {
      // 1. Mise à jour des informations du profil
      const updatedUser = await updateProfile(
        {
          name: combinedName,
          email: email.trim(),
        },
        token
      );

      // Propagation des nouvelles données vers le contexte global et le parent
      if (updatedUser) {
        updateUser?.(updatedUser);
        onProfileUpdated?.(updatedUser);
      }

      // 2. Mise à jour du mot de passe avec { currentPassword, newPassword } si renseigné
      if (trimmedNewPassword) {
        await updatePassword(
          {
            currentPassword: trimmedCurrentPassword,
            newPassword: trimmedNewPassword,
          },
          token
        );
        setCurrentPassword('');
        setPassword('');
        setSuccessMessage('Profil et mot de passe mis à jour avec succès.');
      } else {
        setSuccessMessage('Profil mis à jour avec succès.');
      }

      setIsEditing(false);
    } catch (err) {
      setError(err.message || 'Impossible de mettre à jour les informations.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* En-tête de la page profil */}
      <div className={styles.header}>
        <h1 className={styles.title}>Mon compte</h1>
        <p className={styles.subtitle}>{prenom} {nom}</p>
      </div>

      {/* Formulaire principal */}
      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Champ Nom */}
        <div className={styles.inputGroup}>
          <label htmlFor="profile-nom" className={styles.label}>Nom</label>
          <input
            id="profile-nom"
            type="text"
            className={styles.input}
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            readOnly={!isEditing || saving}
          />
        </div>

        {/* Champ Prénom */}
        <div className={styles.inputGroup}>
          <label htmlFor="profile-prenom" className={styles.label}>Prénom</label>
          <input
            id="profile-prenom"
            type="text"
            className={styles.input}
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            readOnly={!isEditing || saving}
          />
        </div>

        {/* Champ Email */}
        <div className={styles.inputGroup}>
          <label htmlFor="profile-email" className={styles.label}>Email</label>
          <input
            id="profile-email"
            type="email"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            readOnly={!isEditing || saving}
            required
          />
        </div>

        {/* Champ Mot de passe actuel (affiché en mode édition pour autoriser un changement de mot de passe) */}
        {isEditing && (
          <div className={styles.inputGroup}>
            <label htmlFor="profile-current-password" className={styles.label}>
              Mot de passe actuel
            </label>
            <input
              id="profile-current-password"
              type="password"
              className={styles.input}
              placeholder="Requis si nouveau mot de passe"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              readOnly={saving}
              autoComplete="current-password"
            />
          </div>
        )}

        {/* Champ Nouveau mot de passe (optionnel) */}
        <div className={styles.inputGroup}>
          <label htmlFor="profile-password" className={styles.label}>Nouveau mot de passe</label>
          <input
            id="profile-password"
            type="password"
            className={styles.input}
            placeholder={isEditing ? 'Laisser vide pour ne pas changer' : '••••••••••••'}
            value={isEditing ? password : ''}
            onChange={(e) => setPassword(e.target.value)}
            readOnly={!isEditing || saving}
            autoComplete="new-password"
          />
        </div>

        {/* Messages d'erreur ou de confirmation */}
        {error && <p role="alert" className={styles.errorText}>{error}</p>}
        {successMessage && <p role="status" aria-live="polite" className={styles.successText}>{successMessage}</p>}

        {/* Boutons d'action */}
        <div className={styles.actions}>
          {!isEditing ? (
            <button
              type="button"
              className={styles.submitButton}
              onClick={() => {
                setError('');
                setSuccessMessage('');
                setCurrentPassword('');
                setPassword('');
                setIsEditing(true);
              }}
            >
              Modifier les informations
            </button>
          ) : (
            <>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={handleCancel}
                disabled={saving}
              >
                Annuler
              </button>
              <button
                type="submit"
                className={styles.submitButton}
                disabled={saving}
              >
                {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </>
          )}
        </div>
      </form>

      {/* Bloc de déconnexion */}
      <div className={styles.logoutContainer}>
        <form action="/api/logout" method="POST">
          <button type="submit" className={styles.logoutButton}>
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}