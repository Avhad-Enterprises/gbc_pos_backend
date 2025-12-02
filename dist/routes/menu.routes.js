"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const menu_service_1 = require("../services/menu.service");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const menuService = new menu_service_1.MenuService();
router.get('/items', auth_1.authenticateToken, async (req, res) => {
    try {
        const items = await menuService.getMenuItems(req.restaurant.id);
        res.json(items);
    }
    catch (error) {
        console.error('Get menu items error:', error);
        res.status(500).json({ error: 'Failed to fetch menu items' });
    }
});
router.post('/item', auth_1.authenticateToken, async (req, res) => {
    try {
        const item = await menuService.addMenuItem(req.restaurant.id, req.body);
        res.status(201).json(item);
    }
    catch (error) {
        console.error('Add menu item error:', error);
        res.status(500).json({ error: 'Failed to add menu item' });
    }
});
router.put('/item/:itemId', auth_1.authenticateToken, async (req, res) => {
    try {
        const { itemId } = req.params;
        const item = await menuService.updateMenuItem(req.restaurant.id, parseInt(itemId), req.body);
        res.json(item);
    }
    catch (error) {
        console.error('Update menu item error:', error);
        res.status(500).json({ error: 'Failed to update menu item' });
    }
});
exports.default = router;
