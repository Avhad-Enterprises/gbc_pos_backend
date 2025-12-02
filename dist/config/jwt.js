"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jwtConfig = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.jwtConfig = {
    secret: process.env.JWT_SECRET || 'gbc-pos-jwt-secret-key-2024',
    algorithm: 'HS256',
    expiresIn: `${process.env.JWT_EXPIRATION_HOURS || 24}h`
};
