// src/services/api.js
// ─────────────────────────────────────────────────────────────
// All API calls to the backend go through this file.
// This keeps your components clean — they never call fetch() directly.
// ─────────────────────────────────────────────────────────────

const BASE_URL = 'http://localhost:5000/api';

// Helper to get the stored JWT token
const getToken = () => localStorage.getItem('mall_token');

// Helper for all authenticated requests
const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`
});

// ── AUTH ──────────────────────────────────────────────────────

export const loginAPI = async (username, password) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return res.json();
};

// ── ITEMS ─────────────────────────────────────────────────────

// Get all items for a store
export const getItemsAPI = async (storeType) => {
  const res = await fetch(`${BASE_URL}/items/${storeType}`, {
    headers: authHeaders()
  });
  return res.json();
};

// Get one item by ID
export const getItemByIdAPI = async (storeType, itemId) => {
  const res = await fetch(`${BASE_URL}/items/${storeType}/${itemId}`, {
    headers: authHeaders()
  });
  return res.json();
};

// Add a new item
export const addItemAPI = async (storeType, formData) => {
  const res = await fetch(`${BASE_URL}/items/${storeType}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(formData)
  });
  return res.json();
};

// Update an item
export const updateItemAPI = async (storeType, itemId, formData) => {
  const res = await fetch(`${BASE_URL}/items/${storeType}/${itemId}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(formData)
  });
  return res.json();
};

// Delete an item
export const deleteItemAPI = async (storeType, itemId) => {
  const res = await fetch(`${BASE_URL}/items/${storeType}/${itemId}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return res.json();
};

// ── BILLS ─────────────────────────────────────────────────────

export const saveBillAPI = async (billData) => {
  const res = await fetch(`${BASE_URL}/bills`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(billData)
  });
  return res.json();
};

// Get all saved bills
export const getBillsAPI = async () => {
  const res = await fetch(`${BASE_URL}/bills`, {
    headers: authHeaders()
  });
  return res.json();
};