import { cookies } from 'next/headers';
import { Suspense } from 'react';
import Profile from '@/components/Profile/Profile';
import styles from '@/components/Profile/Profile.module.css';
import { fetchUserData } from '@/app/service/userService';



// Composant interne qui lit les cookies et récupère les données
async function ProfileContent() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  const user = token ? await fetchUserData(token) : null;

  return <Profile initialData={user} />;
}

// Page principale avec Suspense
export default function ProfilePage() {
  return (
    <main className={styles.mainContainer}>
      <Suspense fallback={<p className={styles.loading}>Chargement du profil...</p>}>
        <ProfileContent />
      </Suspense>
    </main>
  );
}