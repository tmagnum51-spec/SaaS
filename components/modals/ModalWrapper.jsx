'use client';

// Hook d'effet secondaire pour écouter les événements clavier (touche Échap)
import { useEffect } from 'react';

// Styles CSS Modules dédiés à la structure générale de la modale
import styles from './ModalWrapper.module.css';

export default function ModalWrapper({
  isOpen,          // Booléen : affiche ou masque la modale
  onClose,         // Fonction appelée pour fermer la modale
  title,           // Titre affiché en haut (accepte du texte ou du JSX)
  size = 'md',     // Taille de la modale ('md' par défaut, ou 'lg')
  className = '',  // Classes CSS supplémentaires optionnelles sur la carte
  children,        // Contenu interne passé à la modale
}) {
  // Ferme la modale si l'utilisateur appuie sur la touche "Escape" lorsqu'elle est ouverte
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Nettoyage de l'écouteur quand la modale se ferme ou que le composant est démonté
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Ne rend rien dans le DOM tant que la modale est fermée
  if (!isOpen) return null;

  return (
    // Fond sombre/semi-transparent couvrant l'écran ; un clic dessus ferme la modale
    <div className={styles.backdrop} onClick={onClose}>
      {/* Conteneur principal de la modale */}
      <div
        className={`${styles.modalCard} ${size === 'lg' ? styles.modalLg : ''} ${className}`}
        // Empêche le clic à l'intérieur de la modale de remonter jusqu'au backdrop et de la fermer
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Bouton de fermeture en haut à droite */}
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Fermer"
        >
          ✕
        </button>

        {/* Titre optionnel de la modale */}
        {title && <h2 className={styles.modalTitle}>{title}</h2>}

        {/* Zone qui accueille le contenu enfant (ex: SuggestTasksModal) */}
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
}