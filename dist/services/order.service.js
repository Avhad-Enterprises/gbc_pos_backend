"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const database_1 = __importDefault(require("../config/database"));
const helpers_1 = require("../utils/helpers");
class OrderService {
    async getOrders(restaurantId, status) {
        try {
            let query = `
        SELECT 
          order_id, order_number, fulfillment_status, customer, customer_email, customer_phone,
          total_amount, created_at, approved_at, ready_at, 
          dispatched_at, delivery_date, cancelled_at,
          cancel_reason, kitchen_notes, product_details,
          delivery_method, customer_address
        FROM order_management 
        WHERE restaurant_id = ?
      `;
            const params = [restaurantId];
            if (status && status !== 'all') {
                const dbStatus = (0, helpers_1.reverseMapOrderStatus)(status);
                query += ' AND fulfillment_status = ?';
                params.push(dbStatus);
            }
            query += ' ORDER BY created_at DESC';
            const [rows] = await database_1.default.execute(query, params);
            const orders = rows;
            return orders.map(order => {
                const items = (0, helpers_1.parseJsonField)(order.product_details);
                return {
                    orderNumber: order.order_number,
                    status: (0, helpers_1.mapOrderStatus)(order.fulfillment_status),
                    customer: {
                        name: order.customer,
                        email: order.customer_email,
                        phone: order.customer_phone,
                        address: order.customer_address
                    },
                    totalAmount: parseFloat(order.total_amount) || 0,
                    createdAt: order.created_at,
                    approvedAt: order.approved_at,
                    readyAt: order.ready_at,
                    dispatchedAt: order.dispatched_at,
                    completedAt: order.delivery_date,
                    cancelledAt: order.cancelled_at,
                    cancelledBy: order.cancelled_at ? 'restaurant' : null,
                    cancellationReason: order.cancel_reason,
                    notes: order.kitchen_notes,
                    items: Array.isArray(items) ? items : [],
                    deliveryMethod: order.delivery_method
                };
            });
        }
        catch (error) {
            console.error('Get orders error:', error);
            throw error;
        }
    }
    async getOrderDetail(restaurantId, orderNumber) {
        try {
            const [rows] = await database_1.default.execute(`SELECT 
          order_id, order_number, fulfillment_status, customer, customer_email, customer_phone,
          total_amount, created_at, approved_at, ready_at,
          dispatched_at, delivery_date, cancelled_at,
          cancel_reason, kitchen_notes, product_details,
          delivery_method, customer_address, payment_method, payment_status
        FROM order_management 
        WHERE restaurant_id = ? AND order_number = ?`, [restaurantId, orderNumber]);
            const orders = rows;
            if (orders.length === 0) {
                return null;
            }
            const order = orders[0];
            const items = (0, helpers_1.parseJsonField)(order.product_details);
            return {
                orderNumber: order.order_number,
                status: (0, helpers_1.mapOrderStatus)(order.fulfillment_status),
                customer: {
                    name: order.customer,
                    email: order.customer_email,
                    phone: order.customer_phone,
                    address: order.customer_address
                },
                totalAmount: parseFloat(order.total_amount) || 0,
                createdAt: order.created_at,
                approvedAt: order.approved_at,
                readyAt: order.ready_at,
                dispatchedAt: order.dispatched_at,
                completedAt: order.delivery_date,
                cancelledAt: order.cancelled_at,
                cancelledBy: order.cancelled_at ? 'restaurant' : null,
                cancellationReason: order.cancel_reason,
                notes: order.kitchen_notes,
                items: Array.isArray(items) ? items : [],
                deliveryMethod: order.delivery_method,
                paymentMethod: order.payment_method,
                paymentStatus: order.payment_status
            };
        }
        catch (error) {
            console.error('Get order detail error:', error);
            throw error;
        }
    }
    async updateOrderStatus(restaurantId, orderNumber, status, cancellationReason, prepTimeMinutes) {
        try {
            const dbStatus = (0, helpers_1.reverseMapOrderStatus)(status);
            const updates = ['fulfillment_status = ?'];
            const params = [dbStatus];
            if (status === 'accepted') {
                updates.push('approved_at = NOW()');
            }
            else if (status === 'ready') {
                updates.push('ready_at = NOW()');
            }
            else if (status === 'dispatched') {
                updates.push('dispatched_at = NOW()');
            }
            else if (status === 'completed') {
                updates.push('delivery_date = NOW()');
            }
            else if (status === 'cancelled') {
                updates.push('cancelled_at = NOW()');
                if (cancellationReason) {
                    updates.push('cancel_reason = ?');
                    params.push(cancellationReason);
                }
            }
            params.push(restaurantId, orderNumber);
            const query = `
        UPDATE order_management 
        SET ${updates.join(', ')}
        WHERE restaurant_id = ? AND order_number = ?
      `;
            await database_1.default.execute(query, params);
            return await this.getOrderDetail(restaurantId, orderNumber);
        }
        catch (error) {
            console.error('Update order status error:', error);
            throw error;
        }
    }
}
exports.OrderService = OrderService;
