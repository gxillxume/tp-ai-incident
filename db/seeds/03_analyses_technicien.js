/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('analyses_ia').del();
  await knex('analyses_technicien').del();

  await knex('analyses_technicien').insert([
    {
      id: 1,
      id_incident: 1,
      categorie: 'Réseau & Connectivité',
      priorite: 'Élevée',
      justification: 'Le service est inaccessible depuis plusieurs postes. Je priorise une vérification immédiate du serveur et du réseau.',
      contexte: JSON.stringify({
        incident: {
          id: 1,
          equipement_id: 1,
          titre: 'Serveur web inaccessible',
          description: 'Le service web renvoie une erreur 503 depuis plusieurs postes.',
          categorie: 'Réseau & Connectivité',
          priorite: 'Élevée',
          status: 'Ouvert',
          localisation: 'Salle A',
          date: '2026-12-10 10:00:00'
        },
        equipement: {
          id: 1,
          nom: 'SRV-WEB-01',
          type: 'Serveur',
          adresse_ip: '192.168.1.10',
          os: 'Ubuntu 22.04',
          localisation: 'Salle A'
        },
        date: '2026-12-10T10:00:00.000Z'
      })
    },
    {
      id: 2,
      id_incident: 2,
      categorie: "Système d'Exploitation & Stabilité",
      priorite: 'Élevée',
      justification: 'Les applications ne peuvent plus joindre la base de données principale. Le service doit être vérifié rapidement.',
      contexte: JSON.stringify({
        incident: {
          id: 2,
          equipement_id: 2,
          titre: 'Connexions à la base de données refusées',
          description: 'Les applications ne peuvent plus se connecter à la base de données principale.',
          categorie: "Système d'Exploitation & Stabilité",
          priorite: 'Élevée',
          status: 'En cours',
          localisation: 'Salle A',
          date: '2026-12-10 10:00:00'
        },
        equipement: {
          id: 2,
          nom: 'SRV-DB-01',
          type: 'Serveur',
          adresse_ip: '192.168.1.11',
          os: 'Debian 12',
          localisation: 'Salle A'
        },
        date: '2026-12-10T10:05:00.000Z'
      })
    },
    {
      id: 3,
      id_incident: 3,
      categorie: 'Matériel & Périphériques',
      priorite: 'Faible',
      justification: 'Le ralentissement semble limité à un poste. Il manque des vérifications pour en déterminer la cause.',
      contexte: JSON.stringify({
        incident: {
          id: 3,
          equipement_id: 3,
          titre: 'Poste de développement lent',
          description: 'Le poste démarre lentement et les applications répondent avec retard.',
          categorie: 'Matériel & Périphériques',
          priorite: 'Moyenne',
          status: 'Ouvert',
          localisation: 'Bureau 3',
          date: '2026-12-10 10:00:00'
        },
        equipement: {
          id: 3,
          nom: 'PC-DEV-01',
          type: 'Poste',
          adresse_ip: '192.168.1.50',
          os: 'Windows 11',
          localisation: 'Bureau 3'
        },
        date: '2026-12-10T10:10:00.000Z'
      })
    }
  ]);
};
