// Toutes logiques et acces a la bd utiliser dans les routes
const {validate, validateCategorie, validateStatut,validatePriorite} = require('../utils/validate');

const requiredFields = ['equipement_id', 'titre', 'description', 'categorie', 'priorite', 'status', 'localisation'] // champs valide



module.exports = (knex) => {    
    const list = async (req, res, next) => {
        try {
            const incidents = knex('incidents').select('*');
            if (typeof req.query.priorite === 'string' && req.query.priorite) {
                incidents.where('priorite', req.query.priorite);
            }
            if (typeof req.query.status === 'string' && req.query.status) {
                incidents.where('status', req.query.status);
            }
            res.json(await incidents);
        } catch (err) {
            next(err);
        }
    };

    const getById = async (req, res, next) => {
        try {
            const incident = await knex('incidents')
                .where({ id: req.params.id })
                .first();

            if (!incident) {
                const err = new Error('Incident introuvable');
                err.status = 404;
                throw err;
            }
            res.json(incident);
        } catch (err) {
            next(err);
        }
    }

    const create = async (req, res, next) => {
        try {
            const eq = validate(req.body, requiredFields);
            eq.status = validateStatut(eq.status)
            eq.categorie = validateCategorie(eq.categorie);
            eq.priorite = validatePriorite(eq.priorite);
            const result = await knex('incidents')
                .insert(eq)
                .returning('*');

            res.status(201).json(result[0]);
        } catch (err) {
            next(err);
        }
    };

    const update = async (req, res, next) => {
        try {
            const eq = validate(req.body, requiredFields);
            eq.categorie = validateCategorie(eq.categorie);
            eq.priorite = validatePriorite(eq.priorite);
            eq.status = validateStatut(eq.status)
            const result = await knex('incidents')
                .where({ id: req.params.id })
                .update(eq)
                .returning('*');

            if (result.length === 0) {
                const error = new Error('Incident introuvable');
                error.status = 404;
                throw error;
            }
            res.json(result[0]);
        } catch (err) {
            next(err);
        }
    };

    const remove = async (req, res, next) => {
        try {
            // verifie qui'il ny a pas d'analyses associees
            const analyse = await knex('analyses_technicien')
                .where({id_incident: req.params.id})
                .first('id');
            if (analyse) {
                const error = new Error('Impossible de supprimer un incident qui possède un historique d’analyse.');
                error.status = 409;
                throw error;
            }

            const deleted = await knex('incidents')
                .where({ id: req.params.id })
                .del();

            if (deleted === 0) {
                const error = new Error('Incident introuvable');
                error.status = 404;
                throw error;
            }

            res.status(204).send();
        } catch (err) {
            next(err);
        }
    };

    return { list, getById, create, update, remove};
}