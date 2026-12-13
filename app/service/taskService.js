import { API_URL } from "./api";

// Fonction pour récupérer les tâches
export async function fetchUserTasks(token) {
  const res = await fetch(`${API_URL}/dashboard/assigned-tasks`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) return [];
  const json = await res.json();
  
 
  return json?.data?.tasks || []; // On extrait directement le tableau grâce au JSON fourni
}


// Supprimer un tache selon les droit qu'on a dessus
export async function deleteTask(projectId, taskId, token)  {
if (!projectId) {
    throw new Error("L'identifiant du projet est manquant.");
  }
    const headers = {'Content-Type': 'application/json',};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}/projects/${projectId}/tasks/${taskId}`, {
    method: 'DELETE',
    headers,
    credentials: 'include',
    
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    throw new Error(errData?.message || `Erreur lors de la suppression (${res.status})`);
  }

    return res.json();

}
// créer un nouvelle tâche associée à un projet

export async function createTask(projectId, taskData, token) {

   if (!projectId) {
    throw new Error("L'identifiant du projet est manquant.");
  }
    const headers = {'Content-Type': 'application/json',};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}/projects/${projectId}/tasks`, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(taskData),

    
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    throw new Error(errData?.message || `Erreur lors de la création (${res.status})`);
  }

  return res.json();
}

// Ajouter un commentaire dans le footer des tasks dans TaskCardProject

export async function addComment(projectId, taskId, content, token = null) {
  if (!projectId) {
    throw new Error("L'identifiant du projet est manquant");
  }
  if (!taskId) {
    throw new Error("L'identifiant de la tâche est manquant");
  }
  if (!content || !content.trim()) {
    throw new Error("Le contenu du commentaire est requis");
  }

  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(
    `${API_URL}/projects/${projectId}/tasks/${taskId}/comments`,
    {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ content: content.trim() }),
    }
  );

  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    throw new Error(
      errData?.message || `Erreur lors de la création (${res.status})`
    );
  }

  const json = await res.json();
  return json?.data?.comment ?? json?.comment ?? json;
}
// Modifier une task depuis le bouton modal de TaskCardProject

export async function modifyTask(projectId, taskId, taskData, token) {
  if (!projectId) {
    throw new Error("L'identifiant du projet est manquant.");
  }
  if (!taskId) {
    throw new Error("L'identifiant de la tâche est manquant.");
  }

  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(
    `${API_URL}/projects/${projectId}/tasks/${taskId}`,
    {
      method: 'PUT',
      headers,
      credentials: 'include',
      body: JSON.stringify(taskData),
    }
  );

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      data?.message || `Erreur lors de la modification (${res.status})`
    );
  }

  return data?.data?.task ?? data?.data ?? data;
}
export async function getProjectTasks(projectId, token) {
  if (!projectId) {
    throw new Error("L'identifiant du projet est manquant.");
  }

  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/projects/${projectId}/tasks`, {
    method: 'GET',
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Erreur serveur (${res.status})`);
  }

  const json = await res.json();
  return Array.isArray(json?.data?.tasks) ? json.data.tasks : [];
}