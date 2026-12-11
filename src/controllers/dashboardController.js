module.exports = (knex) => {
    const getStats = async (_req, res, next) => {
        try {
            const [totalResult, statuses, categories, priorities, analysesIA] = await Promise.all([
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
                    .orderBy('priorite'),
                knex('analyses_ia as ia')
                    .join('analyses_technicien as technicien', 'ia.id_analyses_technicien', 'technicien.id')
                    .select(
                        'ia.categorie_ia',
                        'ia.priorite_ia',
                        'technicien.categorie as categorie_technicien',
                        'technicien.priorite as priorite_technicien'
                    )
            ]);

            const statusCounts = new Map(
                statuses.map((row) => [
                    row.status.normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
                    Number(row.count)
                ])
            );

            const accords = analysesIA.reduce((counts, analyse) => {
                if (analyse.categorie_ia === analyse.categorie_technicien) {
                    counts.categorie += 1;
                }
                if (analyse.priorite_ia === analyse.priorite_technicien) {
                    counts.priorite += 1;
                }
                return counts;
            }, { categorie: 0, priorite: 0 });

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
                analysesIAEffectuees: analysesIA.length,
                accordsTechnicienIA: {
                    categorie: accords.categorie,
                    priorite: accords.priorite
                },
                desaccordsTechnicienIA: {
                    categorie: analysesIA.length - accords.categorie,
                    priorite: analysesIA.length - accords.priorite
                }
            });
        } catch (err) {
            next(err);
        }
    };

    return { getStats };
};