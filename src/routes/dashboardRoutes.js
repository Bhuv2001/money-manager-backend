const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/summary', dashboardController.getSummary);
router.get('/chart', dashboardController.getChartData);
router.get('/category-summary', dashboardController.getCategorySummary);
router.get('/recent', dashboardController.getRecentTransactions);

module.exports = router;
