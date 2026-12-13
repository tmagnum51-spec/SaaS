import { API_URL } from "./api";

// Fonction pour récupérer les projets
export async function fetchUserProjects(token) {
  const res = await fetch(`${API_URL}/projects`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = await res.json();

  return json?.data?.projects || []; // On extrait directement le tableau grâce au JSON fourni
}

// Créer un nouveau projet
export async function createProjects(projectData, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}/projects`, {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify(projectData),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    throw new Error(
      errData?.message || `Erreur lors de la création (${res.status})`,
    );
  }

  return res.json();
}
//modifier le nom et la description d'un projet existant
export async function modifyProject(projectId, projectData, token) {
  if (!projectId) {
    throw new Error("L'identifiant du projet est manquant.");
  }

  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/projects/${projectId}`, {
    method: "PUT",
    headers,
    credentials: "include",
    body: JSON.stringify(projectData),
  });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      data?.message || `Erreur lors de la modification (${res.status})`,
    );
  }
  return data?.data ?? data?.data?.project ?? null;
}
// Fonction pour récupérer tous les projets où l'utilisateur connecté a une tâche assignée pour le Dashboard

export async function getProjectsByUser(token) {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}/projects`, {
    headers,
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) return null;
  const projects = await res.json();
  const projectList = projects?.data?.projects || []; // On extrait directement le tableau grâce au JSON fourni

  /*
    Sur chaque projet qu'on récupère on à un ID
    On fais une boucle for (parce qu'on connait le nombre de projets)
    Dans la boucle for :
      - On fait un fetch
      - On récupère le nombre de tâche terminée / le nombre de tâche totale
      - On modifie projectList pour y ajouter les informations sur chacun des projets
  */

  // Si pas de projet : on renvoit null
  if (projectList.length <= 0) {
    return [];
  }

  const taskHeaders = {};
  if (token) {
    taskHeaders.Authorization = `Bearer ${token}`;
  }

  for (let i = 0; i < projectList.length; i++) {
    const id = projectList[i].id;

    // Récupération des tâches du projet
    const resTasks = await fetch(`${API_URL}/projects/${id}/tasks`, {
      headers: taskHeaders,
      credentials: "include",
      cache: "no-store",
    });

    // Si pas de tâche trouvée, on passe à la suite
    if (!resTasks.ok) continue;

    const json = await resTasks.json();
    // Format à vérifier sur SWAGGER
    const tasks = json?.data?.tasks || [];

    // Calcul des tâches

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(
      (task) => task.status === "DONE",
    ).length; // À compléter

    // Ajout des informations au projet
    projectList[i].totalTasks = totalTasks;
    projectList[i].completedTasks = completedTasks;
    // Pour la progression, à toi de faire le calcul sur le front
  }

  return projectList;
}
export async function getProjectById(projectId, token) {
  if (!projectId) return null;

  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/projects/${projectId}`, {
    method: 'GET',
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  if (!res.ok) return null;
  const json = await res.json();
  return json?.data?.project ?? json?.data ?? null;
}