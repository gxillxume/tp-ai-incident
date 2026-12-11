module.exports = (knex) => {
    const getStats = async (_req, res, next) => {
        try {
            const [totalResult, statuses, categories, priorities] = await Promise.all([
                knex('incidents').count({ count: 'id' }).first(),
                knex('incidents')
                    .select('status')
                    .count({ count: 'id' })
                    .groupBy('status'),
                knex('incidents')
                    .select('categorie')
                    .count({ count: 'id' })
                    .groupBy('categorie')
                    .orderBy('categorie'),
                knex('incidents')
                    .select('priorite')
                    .count({ count: 'id' })
                    .groupBy('priorite')
                    .orderBy('priorite')
            ]);

            const statusCounts = new Map(
                statuses.map((row) => [
                    row.status.normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
                    Number(row.count)
                ])
            );

            res.json({
                totalIncidents: Number(totalResult.count),
                incidentsParStatut: {
                    nouveaux: statusCounts.get('Ouvert') || 0,
                    enAnalyse: statusCounts.get('En cours') || 0,
                    planifies: statusCounts.get('Planifie') || 0,
                    resolus: statusCounts.get('Resolu') || 0
                },
                repartition: {
                    parCategorie: categories.map((row) => ({
                        categorie: row.categorie,
                        nombre: Number(row.count)
                    })),
                    parPriorite: priorities.map((row) => ({
                        priorite: row.priorite,
                        nombre: Number(row.count)
                    }))
                },
                analysesIAEffectuees: null,
                accordsTechnicienIA: {
                    categorie: null,
                    priorite: null
                },
                desaccordsTechnicienIA: {
                    categorie: null,
                    priorite: null
                }
            });
        } catch (err) {
            next(err);
        }
    };

    return { getStats };
};