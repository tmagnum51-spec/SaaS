// Import de NextResponse pour renvoyer des réponses HTTP (JSON, codes 200, 400, 500) depuis une Route Handler Next.js
import { NextResponse } from 'next/server';

// Import de la classe principale du SDK officiel Google Gemini
import { GoogleGenAI } from '@google/genai';

// Liste ordonnée des modèles à essayer tour à tour :
// si le 1er échoue (indisponibilité, quota, etc.), on passe au suivant
const MODEL_CANDIDATES = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
];

// Initialisation du client Gemini avec la clé stockée côté serveur dans .env.local
// (jamais exposée au navigateur)
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Fonction exécutée côté serveur à chaque requête POST sur /api/ai/suggest-tasks
export async function POST(req) {
  try {
    // 1. Lecture et nettoyage des données envoyées par la modale côté client
    const body = await req.json();
    const prompt = body?.prompt?.trim();
    const projectName = body?.projectName?.trim() || '';
    const projectDescription = body?.projectDescription?.trim() || '';

    // Vérifie que l'utilisateur a bien saisi une description
    if (!prompt) {
      return NextResponse.json(
        { error: 'Veuillez décrire les tâches à suggérer.' },
        { status: 400 }
      );
    }

    // Vérifie que la clé API est bien présente dans l'environnement serveur
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Clé GEMINI_API_KEY manquante côté serveur.' },
        { status: 500 }
      );
    }

    // 2. Consignes système : cadre le rôle de l'IA, le contexte du projet
    // et impose un format JSON précis pour faciliter l'affichage dans la modale
    const systemInstruction = `
Tu es un assistant de gestion de projet.
À partir de la demande de l'utilisateur, propose une liste de tâches concrètes et claires.
Réponds UNIQUEMENT avec un JSON valide de cette forme :
{
  "tasks": [
    {
      "title": "Titre court de la tâche",
      "description": "Description concise de la tâche",
      "priority": "LOW" | "MEDIUM" | "HIGH",
      "suggestedDaysFromNow": 7
    }
  ]
}
Contexte du projet : ${projectName || 'Projet'}${projectDescription ? ` — ${projectDescription}` : ''}.
`.trim();

    // Garde en mémoire la dernière erreur rencontrée si tous les modèles échouent
    let lastError = null;

    // 3. Boucle de fallback sur chaque modèle de la liste
    for (const model of MODEL_CANDIDATES) {
      try {
        // Appel à l'API Gemini avec le modèle courant
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json', // Force une sortie JSON
          },
        });

        // Extraction du texte renvoyé par le modèle et parsing en objet JS
        const rawText = response.text;
        const parsed = JSON.parse(rawText);

        // Sécurise la structure : on s'assure d'avoir un tableau "tasks"
        const tasks = Array.isArray(parsed?.tasks) ? parsed.tasks : [];

        // Succès : on retourne immédiatement la liste et le nom du modèle qui a répondu
        return NextResponse.json({
          tasks,
          modelUsed: model,
        });
      } catch (err) {
        // Si ce modèle échoue, on enregistre l'erreur et la boucle passe au modèle suivant
        lastError = err;
        console.warn(`[suggest-tasks] Échec avec ${model} :`, err?.message || err);
      }
    }

    // Si aucun modèle de la liste n'a fonctionné, on déclenche une erreur
    throw lastError || new Error('Aucun modèle Gemini disponible.');
  } catch (err) {
    // 4. Gestion centralisée des erreurs imprévues (réseau, JSON invalide, clé refusée, etc.)
    console.error('[suggest-tasks] Erreur :', err);
    return NextResponse.json(
      { error: err?.message || 'Erreur lors de la génération des suggestions.' },
      { status: 500 }
    );
  }
}