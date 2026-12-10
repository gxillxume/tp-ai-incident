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
            
            const suggestion = await knex('analyses_ia').where({
                id_analyses_technicien: id
            }).orderBy('date_analyse', 'desc').first();
            if (suggestion) {
                suggestion.causes_ia = JSON.parse(suggestion.causes_ia);
                suggestion.verification_ia = JSON.parse(suggestion.verification_ia);
            }
            analyse.contexte = JSON.parse(analyse.contexte);
            analyse.suggestion_ia = suggestion || null;
            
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

            if (!justification) {
                const error = new Error('La justification initiale est obligatoire');
                error.status = 400;
                throw error;
            }
            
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

            const analyse = await knex('analyses_technicien').where({
                id: idAnalyse
            }).first();

            if (!analyse) {
                const error = new Error('Analyse introuvable');
                error.status = 404;
                throw error;
            }
            // si la decision finale est deja choisi ont veux creer une nouvelle analyse
            const decisionFinale = await knex('analyses_ia').where({
                id_analyses_technicien: idAnalyse
            }).where((query) => query
                .whereNotNull('categorie_finale')
                .orWhereNotNull('priorite_finale')
                .orWhereNotNull('justification_finale')
            ).first();

            if (decisionFinale) {
                const err = new Error('La décision finale est déjà enregistrée. Crée une nouvelle analyse pour réévaluer l’incident.');
                err.status = 409;
                throw err;
            }

            // check si suggestion deja generer pour analyse
            const suggestion = await knex('analyses_ia').where({
                id_analyses_technicien: idAnalyse
            }).orderBy('date_analyse', 'desc').first();

            const contexte = JSON.parse(analyse.contexte);
            const choixTechnicien = `Catégorie : ${analyse.categorie}; ` + `priorité : ${analyse.priorite}; ` + `justification : ${analyse.justification}`;

            const newSuggestion = await analyserIncident(
                contexte.incident,
                contexte.equipement,
                choixTechnicien
            )
            const valeursResultat = {
                categorie_ia: newSuggestion.categorie,
                priorite_ia: newSuggestion.priorite,
                causes_ia: JSON.stringify(newSuggestion.causes),
                verification_ia: JSON.stringify(newSuggestion.verifications),
                justification_ia: newSuggestion.justification,
                date_analyse: knex.fn.now()
            };
            let resultat;

            // si deja suggestion, remplace par nouvelle
            if (suggestion) {
                [resultat] = await knex('analyses_ia').where({
                    id: suggestion.id
                }).update(valeursResultat).returning('*');
            } else {
                [resultat] = await knex('analyses_ia').insert({
                    id_analyses_technicien: idAnalyse,
                    ...valeursResultat
                }).returning('*');
            }

            res.status(suggestion ? 200 : 201).json(resultat); // code 200 pour un update et 201 pour la creation
        } catch (err) {
            next(err);
        }
    }

    const enregistrerDecision = async (req, res, next) => {
        try {
            const idAnalyse = Number(req.params.id);
            const body = req.body || {};

            const categorieFinale = body.categorie_finale.trim();
            const prioriteFinale = body.priorite_finale.trim();
            const justificationFinale = body.justification_finale.trim();
            
            if (!CATEGORIES_AUTORISEES.has(categorieFinale)) {
                const error = new Error('Catégorie finale invalide');
                error.status = 400;
                throw error;
            }

            if (!PRIORITES_AUTORISEES.has(prioriteFinale)) {
                const error = new Error('Priorité finale invalide');
                error.status = 400;
                throw error;
            }

            if (!justificationFinale) {
                const error = new Error('La justification finale est obligatoire');
                error.status = 400;
                throw error;
            }

            
            const suggestion = await knex('analyses_ia').where({
                id_analyses_technicien: idAnalyse
            }).orderBy('date_analyse', 'desc').first();

            if (!suggestion) {
                const error = new Error('Suggestion IA introuvable pour cette analyse');
                error.status = 404;
                throw error;
            }

            const decisionFinale = await knex('analyses_ia').where({
                id_analyses_technicien: idAnalyse
            }).where((query) => query
                    .whereNotNull('categorie_finale')
                    .orWhereNotNull('priorite_finale')
                    .orWhereNotNull('justification_finale')
                )
            .first();

            // si ont a deja une decision finale on peut pas la modifier
            if (decisionFinale) {
                const error = new Error('La décision finale est déjà enregistrée.');
                error.status = 409;
                throw error;
            }

            const [resultat] = await knex('analyses_ia').where({
                id: suggestion.id
            }).update({
                categorie_finale: categorieFinale,
                priorite_finale: prioriteFinale,
                justification_finale: justificationFinale
            }).returning('*');

            res.json(resultat)
        } catch (err) {
            next(err);
        }
    }

    return { creerAnalyse, getHistorique, getAnalyse, suggestionIA, enregistrerDecision };
};