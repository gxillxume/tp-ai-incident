const equipementsController = require('../controllers/equipementsController.js');

module.exports =  (knex) => {
    const router = require('express').Router();
    const controller = equipementsController(knex);

    router.get('/', controller.list); // GET /api/equipements/

    router.post('/', controller.create); // POST /api/equipements/

    router.get('/:id', controller.getById); // GET /api/equipements/:id/
    
    router.put('/:id', controller.update); // PUT /api/equipements/:id/

    router.delete('/:id', controller.remove); // DELETE /api/equipements/:id/

    return router
}