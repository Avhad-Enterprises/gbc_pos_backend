"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseJsonField = exports.reverseMapOrderStatus = exports.mapOrderStatus = void 0;
const mapOrderStatus = (fulfillmentStatus) => {
    const statusMap = {
        'pending': 'pending',
        'approved': 'accepted',
        'ready': 'ready',
        'dispatched': 'dispatched',
        'completed': 'completed',
        'cancelled': 'cancelled'
    };
    return statusMap[fulfillmentStatus.toLowerCase()] || fulfillmentStatus;
};
exports.mapOrderStatus = mapOrderStatus;
const reverseMapOrderStatus = (status) => {
    const reverseMap = {
        'pending': 'pending',
        'accepted': 'approved',
        'ready': 'ready',
        'dispatched': 'dispatched',
        'completed': 'completed',
        'cancelled': 'cancelled'
    };
    return reverseMap[status.toLowerCase()] || status;
};
exports.reverseMapOrderStatus = reverseMapOrderStatus;
const parseJsonField = (field) => {
    if (typeof field === 'string') {
        try {
            return JSON.parse(field);
        }
        catch {
            return field;
        }
    }
    return field;
};
exports.parseJsonField = parseJsonField;
