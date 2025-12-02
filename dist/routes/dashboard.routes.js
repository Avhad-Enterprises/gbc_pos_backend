"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_service_1 = require("../services/dashboard.service");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const dashboardService = new dashboard_service_1.DashboardService();
router.get('/stats', auth_1.authenticateToken, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const stats = await dashboardService.getStats(req.restaurant.id, startDate, endDate);
        res.json(stats);
    }
    catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});
router.get('/top-dishes', auth_1.authenticateToken, async (req, res) => {
    try {
        const dishes = await dashboardService.getTopDishes(req.restaurant.id);
        res.json(dishes);
    }
    catch (error) {
        console.error('Get top dishes error:', error);
        res.status(500).json({ error: 'Failed to fetch top dishes' });
    }
});
router.get('/frequent-customers', auth_1.authenticateToken, async (req, res) => {
    try {
        const customers = await dashboardService.getFrequentCustomers(req.restaurant.id);
        res.json(customers);
    }
    catch (error) {
        console.error('Get frequent customers error:', error);
        res.status(500).json({ error: 'Failed to fetch frequent customers' });
    }
});
exports.default = router;
