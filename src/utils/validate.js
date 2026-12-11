const CATEGORIES = ['Matériel & Périphériques',
    'Impression & Spouleur',
    'Messagerie & Collaboration',
    'Client Outlook',
    'Réseau & Connectivité',
    'Connectivité locale (Filaire)',
    'Sécurité & Authentification',
    'Chiffrement & BitLocker',
    "Système d'Exploitation & Stabilité",
    'Windows Update & BSOD'
];

const PRIORITES = ['Faible', 'Moyenne', 'Élevée'];

const STATUTS = ['Ouvert', 'En cours', 'Planifié', 'Résolu'];
// valide le body d'une requete selon les champs requis et le retourne.
function validate(body, fields) {
    const data = {};
    const missing = [];

    for (const f of fields) {
        data[f] = typeof body[f] === 'string' ? body[f].trim() : body[f];

        if (data[f] === '' || data[f] === undefined || data[f] === null) {
            missing.push(f)
        }
    }

    if (missing.length > 0) {
        const err = new Error(`Champs obligatoires manquants : ${missing.join(', ')}`);
        err.status = 400;
        throw err
    }
    return data
}

function validateCategorie(valeur) {
    const categorie = typeof valeur === 'string' ? valeur.trim() : '';

    if (!CATEGORIES.includes(categorie)) {
        const err = new Error('Catégorie invalide');
        err.status = 400;
        throw err;
    }

    return categorie;
}

function validatePriorite(valeur) {
    const priorite = typeof valeur === 'string' ? valeur.trim() : '';

    if (!PRIORITES.includes(priorite)) {
        const err = new Error('Priorité invalide');
        err.status = 400;
        throw err;
    }

    return priorite;
}

function validateStatut(valeur) {
    const statut = typeof valeur === 'string' ? valeur.trim() : '';

    if (!STATUTS.includes(statut)) {
        const err = new Error('Statut invalide');
        err.status = 400;
        throw err;
    }

    return statut;
}



module.exports = { validate, validateCategorie, validatePriorite, validateStatut, STATUTS, CATEGORIES, PRIORITES };
