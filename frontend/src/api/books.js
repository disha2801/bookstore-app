import api from './axiosInstance';

export const getBooks = params => api.get('/api/books', { params }).then(r => r.data);

export const getBook = id => api.get(`/api/books/${id}`).then(r => r.data);

export const createBook = data => api.post('/api/books', data).then(r => r.data);

export const updateBook = (id, data) => api.put(`/api/books/${id}`, data).then(r => r.data);

export const deleteBook = id => api.delete(`/api/books/${id}`);
