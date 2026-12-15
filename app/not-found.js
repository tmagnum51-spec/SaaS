import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center',
      }}
    >
      <p style={{ fontSize: '1rem', fontWeight: 700, color: '#D3590B' }}>
        Erreur 404
      </p>
      <h1 style={{ fontSize: '2.25rem', fontWeight: 700, margin: '0.5rem 0 1rem' }}>
        Page introuvable
      </h1>
      <p style={{ fontSize: '1.125rem', color: '#475569', maxWidth: '480px', marginBottom: '2rem' }}>
        La page que vous recherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link
        href="/dashboard"
        style={{
          backgroundColor: '#1f1f1f',
          color: '#ffffff',
          padding: '0.75rem 1.5rem',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        Retourner au tableau de bord
      </Link>
    </main>
  );
}