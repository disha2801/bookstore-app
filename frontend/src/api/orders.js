import api from './axiosInstance';

export const placeOrder = data => api.post('/api/orders', data).then(r => r.data);
export const getMyOrders = () => api.get('/api/orders/my').then(r => r.data);
export const getAllOrders = () => api.get('/api/orders').then(r => r.data);
