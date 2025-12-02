"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_1 = require("../services/auth.service");
const router = (0, express_1.Router)();
const authService = new auth_service_1.AuthService();
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            res.status(400).json({ error: 'Username and password are required' });
            return;
        }
        const result = await authService.login(username, password);
        if (!result) {
            res.status(401).json({ error: 'Invalid username or password' });
            return;
        }
        res.json(result);
    }
    catch (error) {
        console.error('Login error:', error);
        if (error.message.includes('not active')) {
            res.status(403).json({ error: error.message });
        }
        else {
            res.status(500).json({ error: 'Login failed' });
        }
    }
});
exports.default = router;
