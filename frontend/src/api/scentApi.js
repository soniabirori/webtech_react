// Every call the React app makes to the Spring Boot REST API, in one place.
import { request } from './client';

// ---------- Scent families ----------
export const getFamilies = () => request('/families');
export const createFamily = (family) => request('/families', { method: 'POST', body: family });
export const updateFamily = (id, family) => request(`/families/${id}`, { method: 'PUT', body: family });
export const deleteFamily = (id) => request(`/families/${id}`, { method: 'DELETE' });

// ---------- Fragrances ----------
export const getFragrances = () => request('/fragrances');
export const createFragrance = (fragrance) => request('/fragrances', { method: 'POST', body: fragrance });
export const updateFragrance = (id, fragrance) => request(`/fragrances/${id}`, { method: 'PUT', body: fragrance });
export const deleteFragrance = (id) => request(`/fragrances/${id}`, { method: 'DELETE' });

// ---------- Accounts ----------
export const registerAccount = (form) => request('/auth/register', { method: 'POST', body: form });
export const loginAccount = (email, password) => request('/auth/login', { method: 'POST', body: { email, password } });
export const getCustomers = () => request('/customers');
export const updateCustomer = (id, details) => request(`/customers/${id}`, { method: 'PUT', body: details });
export const deleteCustomer = (id) => request(`/customers/${id}`, { method: 'DELETE' });

// ---------- Orders ----------
export const getOrders = () => request('/orders');
export const getCustomerOrders = (customerId) => request(`/orders?customerId=${customerId}`);
export const placeOrder = (order) => request('/orders', { method: 'POST', body: order });
export const updateOrderStatus = (id, status) => request(`/orders/${id}/status`, { method: 'PUT', body: { status } });
export const deleteOrder = (id) => request(`/orders/${id}`, { method: 'DELETE' });
