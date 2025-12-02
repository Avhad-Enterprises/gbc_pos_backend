"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const jwt_1 = require("../config/jwt");
const database_1 = __importDefault(require("../config/database"));
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            res.status(401).json({ error: 'Access token required' });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, jwt_1.jwtConfig.secret);
        const [rows] = await database_1.default.execute('SELECT id, username, email, status, is_active FROM restaurants WHERE id = ?', [decoded.restaurant_id]);
        const restaurants = rows;
        if (restaurants.length === 0) {
            res.status(401).json({ error: 'Invalid token' });
            return;
        }
        req.restaurant = restaurants[0];
        next();
    }
    catch (error) {
        console.error('Auth error:', error);
        res.status(403).json({ error: 'Invalid or expired token' });
    }
};
exports.authenticateToken = authenticateToken;
