/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('incidents').del()

  await knex('incidents').insert([
    {
      titre: 'Serveur web inaccessible',
      equipement_id: 1,
      description: 'Le service web ne répond plus depuis plusieurs minutes et affiche une erreur 503.',
      categorie: 'Disponibilité',
      priorite: 'Élevée',
      status: 'Ouvert',
      localisation: 'Salle A'
    },
    {
      titre: 'Panne de la base de données',
      equipement_id: 2,
      description: 'Les applications ne peuvent plus se connecter à la base de données principale.',
      categorie: 'Base de données',
      priorite: 'Élevée',
      status: 'En cours',
      localisation: 'Salle A'
    },
    {
      titre: 'Ordinateur de développement lent',
      equipement_id: 3,
      description: 'Le poste PC-DEV-01 met plusieurs minutes à démarrer et les applications ralentissent.',
      categorie: 'Performance',
      priorite: 'Moyenne',
      status: 'Ouvert',
      localisation: 'Bureau 3'
    },
    {
      titre: 'Échec de sauvegarde NAS',
      equipement_id: 7,
      description: 'La sauvegarde nocturne du NAS-BACKUP-01 s’est arrêtée avec une erreur de capacité.',
      categorie: 'Sauvegarde',
      priorite: 'Élevée',
      status: 'En cours',
      localisation: 'Datacenter'
    },
    {
      titre: 'Perte de connexion intermittente',
      equipement_id: 6,
      description: 'Plusieurs postes subissent des coupures réseau de courte durée dans la salle B.',
      categorie: 'Réseau',
      priorite: 'Élevée',
      status: 'Ouvert',
      localisation: 'Salle B'
    },
    {
      titre: 'Licence logicielle expirée',
      equipement_id: 4,
      description: 'La licence utilisée par l’application de développement expire dans les deux semaines.',
      categorie: 'Logiciel',
      priorite: 'Faible',
      status: 'Planifié',
      localisation: 'Bureau 3'
    },
    {
      titre: 'Mise à jour du routeur à effectuer',
      equipement_id: 5,
      description: 'Le routeur principal utilise une version du système nécessitant une mise à jour sécuritaire.',
      categorie: 'Sécurité',
      priorite: 'Moyenne',
      status: 'Planifié',
      localisation: 'Datacenter'
    },
    {
      titre: 'Incident imprimante résolu',
      equipement_id: 4,
      description: 'L’imprimante réseau refusait les travaux d’impression; le pilote a été réinstallé.',
      categorie: 'Périphérique',
      priorite: 'Faible',
      status: 'Résolu',
      localisation: 'Bureau 1'
    }
  ]);
};
