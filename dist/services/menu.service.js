"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuService = void 0;
const database_1 = __importDefault(require("../config/database"));
class MenuService {
    async getMenuItems(restaurantId) {
        try {
            const [rows] = await database_1.default.execute(`SELECT 
          dish_id, name, selling_price, description, primary_image, 
          availability_status, menu_section, is_active, created_at, food_type
        FROM dishes 
        WHERE restaurant_id = ? AND is_deleted = 0
        ORDER BY menu_section, name`, [restaurantId]);
            const dishes = rows;
            return dishes.map(dish => ({
                id: dish.dish_id,
                name: dish.name,
                price: parseFloat(dish.selling_price) || 0,
                description: dish.description,
                imagePath: dish.primary_image,
                isAvailable: dish.availability_status === 'available' && dish.is_active === 1,
                category: dish.menu_section,
                createdAt: dish.created_at,
                foodType: dish.food_type
            }));
        }
        catch (error) {
            console.error('Get menu items error:', error);
            throw error;
        }
    }
    async updateMenuItem(restaurantId, dishId, updates) {
        try {
            const fieldMapping = {
                'name': 'name',
                'price': 'selling_price',
                'description': 'description',
                'imagePath': 'primary_image',
                'isAvailable': 'availability_status',
                'category': 'menu_section'
            };
            const updateFields = [];
            const params = [];
            Object.entries(updates).forEach(([key, value]) => {
                const dbKey = fieldMapping[key];
                if (dbKey) {
                    if (key === 'isAvailable') {
                        updateFields.push(`${dbKey} = ?`);
                        params.push(value ? 'available' : 'unavailable');
                    }
                    else {
                        updateFields.push(`${dbKey} = ?`);
                        params.push(value);
                    }
                }
            });
            if (updateFields.length === 0) {
                throw new Error('No valid fields to update');
            }
            params.push(restaurantId, dishId);
            const query = `
        UPDATE dishes 
        SET ${updateFields.join(', ')}
        WHERE restaurant_id = ? AND dish_id = ?
      `;
            await database_1.default.execute(query, params);
            const [rows] = await database_1.default.execute('SELECT dish_id, name, selling_price, description, primary_image, availability_status, menu_section FROM dishes WHERE restaurant_id = ? AND dish_id = ?', [restaurantId, dishId]);
            const dishes = rows;
            const dish = dishes[0];
            return {
                id: dish.dish_id,
                name: dish.name,
                price: parseFloat(dish.selling_price) || 0,
                description: dish.description,
                imagePath: dish.primary_image,
                isAvailable: dish.availability_status === 'available',
                category: dish.menu_section
            };
        }
        catch (error) {
            console.error('Update menu item error:', error);
            throw error;
        }
    }
    async addMenuItem(restaurantId, item) {
        try {
            const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
            const [result] = await database_1.default.execute(`INSERT INTO dishes 
        (restaurant_id, name, slug, selling_price, description, primary_image, availability_status, menu_section, is_active, is_deleted)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                restaurantId,
                item.name,
                slug,
                item.price || 0,
                item.description || '',
                item.imagePath || '',
                'unavailable',
                item.category || 'Uncategorized',
                0,
                0
            ]);
            const insertResult = result;
            const dishId = insertResult.insertId;
            const [rows] = await database_1.default.execute('SELECT dish_id, name, selling_price, description, primary_image, availability_status, menu_section FROM dishes WHERE dish_id = ?', [dishId]);
            const dishes = rows;
            const dish = dishes[0];
            return {
                id: dish.dish_id,
                name: dish.name,
                price: parseFloat(dish.selling_price) || 0,
                description: dish.description,
                imagePath: dish.primary_image,
                isAvailable: dish.availability_status === 'available',
                category: dish.menu_section
            };
        }
        catch (error) {
            console.error('Add menu item error:', error);
            throw error;
        }
    }
}
exports.MenuService = MenuService;
