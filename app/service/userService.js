import { API_URL } from "./api";

// Fonction pour modifier le profile de l'utilisateur depuis le composant Profile
export async function updateProfile(profileData, token) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/auth/profile`, {
    method: 'PUT',
    headers,
    credentials: 'include',
    body: JSON.stringify(profileData),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || `Erreur mise à jour profil (${res.status})`);
  }

  return data?.data?.user ?? data;
}

export async function updatePassword(profileData, token) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/auth/password`, {
    method: 'PUT',
    headers,
    credentials: 'include',
    body: JSON.stringify(profileData),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || `Erreur mise à jour de votre mot de passe (${res.status})`);
  }

  return data?.data?.user ?? data;
}

export async function fetchUserData(token) {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/auth/profile`, {
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  if (!res.ok) return null;

  const json = await res.json();
  return json?.data?.user || json?.user || null;
}

// Recupérer tous les utilisateur pour créer le menu de selection des membre de projets et des assignee de tasks
export async function getAllUsers(token) {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/users`, {
    method: 'GET',
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      data?.message || `Erreur lors de la récupération des utilisateurs (${res.status})`
    );
  }

  return Array.isArray(data?.data?.users) ? data.data.users : [];
}