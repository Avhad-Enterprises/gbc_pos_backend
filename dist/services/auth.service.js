"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = __importDefault(require("../config/database"));
const jwt_1 = require("../config/jwt");
class AuthService {
    async login(username, password) {
        try {
            const [rows] = await database_1.default.execute('SELECT * FROM restaurants WHERE username = ?', [username]);
            const restaurants = rows;
            if (restaurants.length === 0) {
                return null;
            }
            const restaurant = restaurants[0];
            if (restaurant.status !== 'approved' || !restaurant.is_active) {
                throw new Error('Restaurant account is not active or approved');
            }
            const passwordHash = crypto_1.default.createHash('sha256').update(password).digest('hex');
            if (passwordHash !== restaurant.password_hash) {
                return null;
            }
            const token = jsonwebtoken_1.default.sign({ restaurant_id: restaurant.id }, jwt_1.jwtConfig.secret);
            return {
                token,
                user: {
                    id: restaurant.id,
                    username: restaurant.username,
                    email: restaurant.email,
                    status: restaurant.status
                }
            };
        }
        catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }
}
exports.AuthService = AuthService;
