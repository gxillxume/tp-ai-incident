const dashboardController = require('../controllers/dashboardController.js');

module.exports = (knex) => {
    const router = require('express').Router();
    const controller = dashboardController(knex);

    router.get('/', controller.getStats);

    return router;
};
