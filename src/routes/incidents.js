const analysesController = require('../controllers/analysesController');


module.exports = (knex) => {
    const router = require('express').Router();
    const controller = analysesController(knex);

    router.post('/:id/analyses', controller.creerAnalyse); // POST /api/incidents/:id/analyses
    router.get('/:id/analyses', controller.getHistorique); // GET /api/incidents/:id/analyses

    return router;
};