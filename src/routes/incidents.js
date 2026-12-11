const analysesController = require('../controllers/analysesController');
const incidentsController = require('../controllers/incidentsController.js');

module.exports =  (knex) => {
    const router = require('express').Router();
    const controller = incidentsController(knex);
    const controllerAnalyses = analysesController(knex);

    router.get('/', controller.list); // GET /api/incidents/

    router.post('/', controller.create); // POST /api/incidents/

    router.get('/:id', controller.getById); // GET /api/incidents/:id/
    
    router.put('/:id', controller.update); // PUT /api/incidents/:id/

    router.delete('/:id', controller.remove); // DELETE /api/incidents/:id/
  
    router.post('/:id/analyses', controller.creerAnalyse); // POST /api/incidents/:id/analyses
  
    router.get('/:id/analyses', controller.getHistorique); // GET /api/incidents/:id/analyses

    return router
}
