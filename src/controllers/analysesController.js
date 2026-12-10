const { analyserIncident } = require("../ia/service");

const PRIORITES_AUTORISEES = new Set(['Faible', 'Moyenne', 'Élevée']);
const CATEGORIES_AUTORISEES = new Set(['Réseau','Matériel','Logiciel','Sécurité','Autre']);

module.exports = (knex) => {
    const getAnalyse = async (req, res, next) => {
        try {
            const id = Number(req.params.id);
    
            const analyse = await knex('analyses_technicien').where({
                id: id
            }).first();
    
            if (!analyse) {
                const error = new Error('Analyse introuvable');
                error.status = 404;
                throw error;
            }
            analyse.contexte = JSON.parse(analyse.contexte);
            res.json(analyse);
        } catch (err) {
            next(err);
        }

    };

    const getHistorique = async (req, res, next) => {
        try {
            const idIncident = Number(req.params.id);
            const incident = await knex('incidents').where({
                id: idIncident
            }).first();
    
            if (!incident) {
                const error = new Error('Incident introuvable');
                error.status = 404;
                throw error;
            }
    
            const analyses = await knex('analyses_technicien').where({
                id_incident: idIncident
            }).orderBy('creer_a', 'desc');
    
            for (const analyse of analyses) {
                analyse.contexte = JSON.parse(analyse.contexte);
            }
    
            res.json(analyses);
        } catch (err) {
            next(err);
        }
    };

    const creerAnalyse = async (req, res, next) => {
        try {
            const idIncident = Number(req.params.id);
            const body = req.body || {};
            const categorie = body.categorie;
            const priorite = body.priorite;
            const justification = body.justification;
            console.log({
                recu: JSON.stringify(categorie),
                autorisees: [...CATEGORIES_AUTORISEES],
                valide: CATEGORIES_AUTORISEES.has(categorie)
            });
            if (!CATEGORIES_AUTORISEES.has(categorie)) {
                const error = new Error('Catégorie initiale invalide');
                error.status = 400;
                throw error;
            }

            if (!PRIORITES_AUTORISEES.has(priorite)) {
                const error = new Error('Priorité initiale invalide');
                error.status = 400;
                throw error;
            }

            const analyse = await knex.transaction(async(trx) => {
                const incident = await trx('incidents').where({
                    id: idIncident
                }).first();

                if (!incident) {
                    const error = new Error('Incident introuvable');
                    error.status = 404;
                    throw error;
                }
                if (!incident.equipement_id) {
                    const error = new Error('Aucun équipement n’est associé à cet incident');
                    error.status = 400;
                    throw error;
                }
                const equipement = await trx('equipements').where({ 
                    id: incident.equipement_id 
                }).first();

                const contexte = {
                    incident,
                    equipement,
                    date: new Date().toISOString()
                };

                const [resultat] = await trx('analyses_technicien').insert({
                    id_incident: idIncident,
                    categorie: categorie,
                    priorite: priorite,
                    justification: justification,
                    contexte: JSON.stringify(contexte)
                }).returning('*');

                return {
                    ...resultat,
                    contexte: contexte
                };
            });
            res.status(201).json(analyse)
        } catch (err) {
            next(err);
        }
    };

    const suggestionIA = async (req, res, next) => {
        try {
            const idAnalyse = Number(req.params.id)
            const idTechnicien = Number(req.body?.id_technicien);

            const analyse = await knex('analyses_technicien').where({
                id: idAnalyse
            }).first();

            if (!analyse) {
                const error = new Error('Analyse introuvable');
                error.status = 404;
                throw error;
            }

            const contexte = JSON.parse(analyse.contexte);
            const choixTechnicien = `Catégorie : ${analyse.categorie}; ` + `priorité : ${analyse.priorite}; ` + `justification : ${analyse.justification}`;

            const suggestion = await analyserIncident(
                contexte.incident,
                contexte.equipement,
                choixTechnicien
            )

            const [resultat] = await knex('analyses_ia').insert({
                id_analyses_technicien: idAnalyse,
                id_technicien: idTechnicien,
                categorie_ia: suggestion.categorie,
                priorite_ia: suggestion.priorite,
                causes_ia: JSON.stringify(suggestion.causes),
                verification_ia: JSON.stringify(suggestion.verifications),
                justification_ia: suggestion.justification
            }).returning('*');

            res.status(201).json(resultat);
        } catch (err) {
            next(err);
        }
    }

    return { creerAnalyse, getHistorique, getAnalyse, suggestionIA };
};