"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const order_service_1 = require("../services/order.service");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const orderService = new order_service_1.OrderService();
router.get('/list', auth_1.authenticateToken, async (req, res) => {
    try {
        const { status } = req.query;
        const orders = await orderService.getOrders(req.restaurant.id, status);
        res.json(orders);
    }
    catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});
router.get('/detail/:orderNumber', auth_1.authenticateToken, async (req, res) => {
    try {
        const { orderNumber } = req.params;
        const order = await orderService.getOrderDetail(req.restaurant.id, orderNumber);
        if (!order) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }
        res.json(order);
    }
    catch (error) {
        console.error('Get order detail error:', error);
        res.status(500).json({ error: 'Failed to fetch order details' });
    }
});
router.patch('/:orderNumber/status', auth_1.authenticateToken, async (req, res) => {
    try {
        const { orderNumber } = req.params;
        const { status, cancellationReason, prepTimeMinutes } = req.body;
        if (!status) {
            res.status(400).json({ error: 'Status is required' });
            return;
        }
        const order = await orderService.updateOrderStatus(req.restaurant.id, orderNumber, status, cancellationReason, prepTimeMinutes);
        res.json(order);
    }
    catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ error: 'Failed to update order status' });
    }
});
exports.default = router;
