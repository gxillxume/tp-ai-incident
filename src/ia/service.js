// assemble le prompt, le model ai et le format de la reponse
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const PRIORITES_AUTORISEES = new Set(['Faible', 'Moyenne', 'Élevée']);
const CATEGORIES_AUTORISEES =new Set(['Réseau','Matériel','Logiciel','Sécurité','Autre'])

function listeValide(liste) {
    return Array.isArray(liste) &&
     liste.length >= 3 &&
     liste.every((element) => typeof element === 'string' &&
      element.trim())
}

async function analyserIncident(incident, equipement, choixTechnicien) {
    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    })
    const prompt = `
        Tu es un assistant d'aide au diagnostic IT.
        Retourne uniquement du JSON valide, sans markdown, avec cette structure :
        {
            "categorie": "Réseau | Matériel | Logiciel | Sécurité | Autre",
            "causes": ["cause 1", "cause 2", "cause 3"],
            "priorite": "Faible | Moyenne | Élevée",
            "verifications": ["vérification 1", "vérification 2", "vérification 3"],
            "justification": "Courte explication basée sur les informations fournies."
        }
        Fournis au moins trois causes et trois vérifications. N'invente pas de faits.
        Si les informations sont insuffisantes, indique-le dans la justification.
        
        Incident :
        Titre : ${incident.titre}
        Description : ${incident.description}
        Categorie : ${incident.categorie}
        Priorité : ${incident.priorite}
        Localisation : ${incident.localisation}

        Équipement :
        Nom : ${equipement.nom}
        Type : ${equipement.type}
        Adresse IP : ${equipement.adresse_ip}
        OS : ${equipement.os}

        Evaluation initital du technicien : ${choixTechnicien}
    `;
    const reponse = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json'
        }
    });
    let suggestion;
    try {
        suggestion = JSON.parse(reponse.text);
    } catch {
        const error = new Error('La réponse de Gemini est incomplète ou invalide');
        error.status = 502;
        throw error;
    }
    if (!CATEGORIES_AUTORISEES.has(suggestion.categorie) ||
        !PRIORITES_AUTORISEES.has(suggestion.priorite) ||
        !listeValide(suggestion.causes) ||
        !listeValide(suggestion.verifications) ||
        typeof suggestion.justification !== 'string' ||
        !suggestion.justification.trim()
    ) {
        const error = new Error('La réponse de Gemini est incomplète ou invalide');
        error.status = 502;
        throw error;
    }
    return suggestion
}

module.exports = { analyserIncident };