/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('analyses_ia').del();
  await knex('analyses_ia').insert([
    {
      id: 1,
      id_analyses_technicien: 1,
      date_analyse: '2026-12-10 10:15:00',
      categorie_ia: 'Réseau & Connectivité',
      priorite_ia: 'Élevée',
      causes_ia: JSON.stringify([
        'Le service web peut être arrêté ou rencontrer une erreur.',
        'Un problème de connectivité entre les postes et le serveur est possible.'
      ]),
      verification_ia: JSON.stringify([
        'Vérifier que le service web est démarré.',
        'Consulter les journaux du serveur et confirmer la connectivité réseau.'
      ]),
      justification_ia: 'L’erreur 503 et les signalements depuis plusieurs postes indiquent une interruption qui peut affecter le service.',
      categorie_finale: 'Réseau & Connectivité',
      priorite_finale: 'Élevée',
      justification_finale: 'Suggestion acceptée : plusieurs postes sont touchés et le service est indisponible.'
    },
    {
      id: 2,
      id_analyses_technicien: 2,
      date_analyse: '2026-12-10 10:20:00',
      categorie_ia: 'Réseau & Connectivité',
      priorite_ia: 'Élevée',
      causes_ia: JSON.stringify([
        'Un problème de connectivité avec le serveur de base de données est possible.',
        'Le service de base de données peut être arrêté ou refuser les connexions.'
      ]),
      verification_ia: JSON.stringify([
        'Vérifier que le service de base de données est actif.',
        'Consulter les journaux du serveur et tester la connexion depuis une application.'
      ]),
      justification_ia: 'Les connexions refusées peuvent indiquer un problème réseau ou un service de base de données indisponible.',
      categorie_finale: "Système d'Exploitation & Stabilité",
      priorite_finale: 'Élevée',
      justification_finale: 'Après vérification, la décision du technicien est conservée : le service de base de données sur le serveur doit être inspecté.'
    },
    {
      id: 3,
      id_analyses_technicien: 3,
      date_analyse: '2026-12-10 10:25:00',
      categorie_ia: "Système d'Exploitation & Stabilité",
      priorite_ia: 'Moyenne',
      causes_ia: JSON.stringify([
        'Une utilisation élevée du processeur ou de la mémoire est possible.',
        'Un manque d’espace disque ou un problème matériel pourrait aussi ralentir le poste.'
      ]),
      verification_ia: JSON.stringify([
        'Vérifier l’utilisation du processeur, de la mémoire et de l’espace disque.',
        'Consulter les journaux système et demander si le problème touche d’autres postes.'
      ]),
      justification_ia: 'La cause ne peut pas être déterminée avec certitude sans vérifier les ressources du poste et l’étendue du problème.',
      categorie_finale: null,
      priorite_finale: null,
      justification_finale: null
    }
  ]);
};
