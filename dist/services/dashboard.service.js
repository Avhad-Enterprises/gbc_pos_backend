"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const database_1 = __importDefault(require("../config/database"));
const helpers_1 = require("../utils/helpers");
class DashboardService {
    async getStats(restaurantId, startDate, endDate) {
        try {
            let dateFilter = '';
            const params = [restaurantId];
            if (startDate && endDate) {
                dateFilter = ' AND created_at BETWEEN ? AND ?';
                params.push(startDate, endDate);
            }
            const [statsRows] = await database_1.default.execute(`SELECT 
          COUNT(*) as totalOrders,
          COALESCE(SUM(CASE WHEN fulfillment_status != 'cancelled' THEN total_amount ELSE 0 END), 0) as revenue,
          COUNT(CASE WHEN fulfillment_status IN ('approved', 'ready', 'dispatched') THEN 1 END) as activeOrders,
          COUNT(CASE WHEN fulfillment_status = 'completed' THEN 1 END) as completedOrders
        FROM order_management
        WHERE restaurant_id = ?${dateFilter}`, params);
            const stats = statsRows[0];
            return {
                totalOrders: parseInt(stats.totalOrders) || 0,
                revenue: parseFloat(stats.revenue) || 0,
                activeOrders: parseInt(stats.activeOrders) || 0,
                completedOrders: parseInt(stats.completedOrders) || 0,
                avgPrepTime: 0,
                avgRating: 4.5
            };
        }
        catch (error) {
            console.error('Get stats error:', error);
            throw error;
        }
    }
    async getTopDishes(restaurantId) {
        try {
            const [rows] = await database_1.default.execute(`SELECT product_details
        FROM order_management
        WHERE restaurant_id = ? 
          AND fulfillment_status IN ('approved', 'ready', 'dispatched', 'completed')
          AND DATE(created_at) = CURDATE()
        ORDER BY created_at DESC`, [restaurantId]);
            const orders = rows;
            const dishCount = {};
            orders.forEach(order => {
                const items = (0, helpers_1.parseJsonField)(order.product_details);
                if (Array.isArray(items)) {
                    items.forEach((item) => {
                        const dishName = item.dish_name || item.name || 'Unknown';
                        const quantity = parseInt(item.quantity) || 1;
                        const price = parseFloat(item.selling_price || item.unit_price || item.price) || 0;
                        if (!dishCount[dishName]) {
                            dishCount[dishName] = { name: dishName, count: 0, revenue: 0 };
                        }
                        dishCount[dishName].count += quantity;
                        dishCount[dishName].revenue += price * quantity;
                    });
                }
            });
            return Object.values(dishCount)
                .sort((a, b) => b.count - a.count)
                .slice(0, 5)
                .map((dish, index) => ({
                rank: index + 1,
                name: dish.name,
                orderCount: dish.count,
                revenue: dish.revenue
            }));
        }
        catch (error) {
            console.error('Get top dishes error:', error);
            throw error;
        }
    }
    async getFrequentCustomers(restaurantId) {
        try {
            const [rows] = await database_1.default.execute(`SELECT customer, COUNT(*) as orderCount, SUM(total_amount) as totalSpent
        FROM order_management
        WHERE restaurant_id = ? 
          AND fulfillment_status IN ('completed')
          AND customer IS NOT NULL
        GROUP BY customer
        ORDER BY orderCount DESC
        LIMIT 5`, [restaurantId]);
            const customers = rows;
            return customers.map((customer, index) => {
                const customerData = (0, helpers_1.parseJsonField)(customer.customer);
                return {
                    rank: index + 1,
                    name: customerData?.name || customerData?.customer_name || 'Unknown Customer',
                    phone: customerData?.phone || customerData?.mobile_number || 'N/A',
                    orderCount: parseInt(customer.orderCount) || 0,
                    totalSpent: parseFloat(customer.totalSpent) || 0
                };
            });
        }
        catch (error) {
            console.error('Get frequent customers error:', error);
            throw error;
        }
    }
}
exports.DashboardService = DashboardService;
