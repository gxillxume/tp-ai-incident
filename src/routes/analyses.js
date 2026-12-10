const analysesController = require('../controllers/analysesController');


module.exports = (knex) => {
    const router = require('express').Router();
    const controller = analysesController(knex);

    router.get('/:id', controller.getAnalyse); // GET /api/analyses/:id 
    router.post('/:id/suggestion-ia', controller.suggestionIA); // POST /api/analyses/:id/suggestion-ia
    router.put('/:id/decision', controller.enregistrerDecision) // PUT /api/analyses/:id/decision

    return router
}