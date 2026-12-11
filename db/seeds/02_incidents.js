/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('analyses_ia').del();
  await knex('analyses_technicien').del();
  await knex('incidents').del();

  await knex('incidents').insert([
    {
        titre: 'Serveur web inaccessible',
        equipement_id: 1,
        description: 'Le service web renvoie une erreur 503 depuis plusieurs postes.',
        categorie: 'Réseau & Connectivité',
        priorite: 'Élevée',
        status: 'Ouvert',
        localisation: 'Salle A'
    },
    {
        titre: 'Connexions à la base de données refusées',
        equipement_id: 2,
        description: 'Les applications ne peuvent plus se connecter à la base de données principale.',
        categorie: "Système d'Exploitation & Stabilité",
        priorite: 'Élevée',
        status: 'En cours',
        localisation: 'Salle A'
    },
    {
        titre: 'Poste de développement lent',
        equipement_id: 3,
        description: 'Le poste démarre lentement et les applications répondent avec retard.',
        categorie: 'Matériel & Périphériques',
        priorite: 'Moyenne',
        status: 'Ouvert',
        localisation: 'Bureau 3'
    },
    {
        titre: 'Sauvegarde NAS interrompue',
        equipement_id: 7,
        description: 'La sauvegarde nocturne s’interrompt avant la fin et signale un manque d’espace.',
        categorie: 'Matériel & Périphériques',
        priorite: 'Élevée',
        status: 'En cours',
        localisation: 'Datacenter'
    },
    {
        titre: 'Connexion filaire intermittente',
        equipement_id: 6,
        description: 'Plusieurs postes de la salle B perdent brièvement leur connexion filaire.',
        categorie: 'Connectivité locale (Filaire)',
        priorite: 'Élevée',
        status: 'Ouvert',
        localisation: 'Salle B'
    },
    {
        titre: 'Échec après une mise à jour Windows',
        equipement_id: 4,
        description: 'Le poste redémarre avec une erreur après l’installation récente de mises à jour.',
        categorie: 'Windows Update & BSOD',
        priorite: 'Moyenne',
        status: 'En cours',
        localisation: 'Bureau 3'
    },
    {
        titre: 'Mise à jour de sécurité du routeur',
        equipement_id: 5,
        description: 'Une mise à jour de sécurité est requise pour le système du routeur principal.',
        categorie: 'Sécurité & Authentification',
        priorite: 'Moyenne',
        status: 'Planifié',
        localisation: 'Datacenter'
    },
    {
        titre: 'File d’impression bloquée',
        equipement_id: 4,
        description: 'Les travaux restent dans la file et ne sont pas transmis à l’imprimante.',
        categorie: 'Impression & Spouleur',
        priorite: 'Faible',
        status: 'Résolu',
        localisation: 'Bureau 3'
    },
    {
        titre: 'Outlook ne synchronise plus les courriels',
        equipement_id: 3,
        description: 'Le client Outlook reste bloqué sur la synchronisation de la boîte de réception.',
        categorie: 'Client Outlook',
        priorite: 'Moyenne',
        status: 'Ouvert',
        localisation: 'Bureau 3'
    },
    {
        titre: 'Application interne indisponible',
        equipement_id: 8,
        description: 'Les utilisateurs reçoivent un message d’erreur en ouvrant l’application interne.',
        categorie: "Système d'Exploitation & Stabilité",
        priorite: 'Élevée',
        status: 'En cours',
        localisation: 'Salle A'
    },
    {
        titre: 'Compte utilisateur verrouillé',
        equipement_id: 4,
        description: 'Un utilisateur ne peut plus ouvrir sa session après plusieurs tentatives de connexion.',
        categorie: 'Sécurité & Authentification',
        priorite: 'Moyenne',
        status: 'Ouvert',
        localisation: 'Bureau 3'
    },
    {
        titre: 'Demande de récupération BitLocker',
        equipement_id: 3,
        description: 'Le poste demande une clé de récupération BitLocker au démarrage.',
        categorie: 'Chiffrement & BitLocker',
        priorite: 'Élevée',
        status: 'En cours',
        localisation: 'Bureau 3'
    },
    {
        titre: 'Port réseau sans connexion',
        equipement_id: 6,
        description: 'Un poste connecté à un port de la salle B ne reçoit pas de connexion réseau.',
        categorie: 'Connectivité locale (Filaire)',
        priorite: 'Moyenne',
        status: 'Planifié',
        localisation: 'Salle B'
    },
    {
        titre: 'Calendrier partagé non synchronisé',
        equipement_id: 4,
        description: 'Les modifications du calendrier partagé ne sont pas visibles dans Outlook.',
        categorie: 'Messagerie & Collaboration',
        priorite: 'Faible',
        status: 'Ouvert',
        localisation: 'Bureau 3'
    },
    {
        titre: 'Périphérique USB non détecté',
        equipement_id: 3,
        description: 'Le poste ne détecte plus le clavier USB après un redémarrage.',
        categorie: 'Matériel & Périphériques',
        priorite: 'Faible',
        status: 'Résolu',
        localisation: 'Bureau 3'
    }
  ]);
};
