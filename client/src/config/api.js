// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const API_ENDPOINTS = {
  products: `${API_BASE_URL}/api/products`,
  orders: `${API_BASE_URL}/api/orders`,
  auth: `${API_BASE_URL}/api/auth`,
  payment: `${API_BASE_URL}/api/payment`,
  reviews: `${API_BASE_URL}/api/reviews`,
  users: `${API_BASE_URL}/api/users`,
};

export default API_BASE_URL;
