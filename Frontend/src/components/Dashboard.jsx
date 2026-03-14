// src/components/Dashboard.jsx
import { useState, useEffect } from 'react';
import { getItemsAPI } from '../services/api';

export default function Dashboard({ username, stores, onSelectStore, onLogout }) {
  // Live counts fetched from MongoDB for each store
  const [counts, setCounts] = useState({});

  useEffect(() => {
    // Fetch item count for every store when dashboard loads
    const fetchCounts = async () => {
      const results = {};
      for (const store of stores) {
        try {
          const data = await getItemsAPI(store.id);
          results[store.id] = data.success ? data.data.length : 0;
        } catch {
          results[store.id] = 0;
        }
      }
      setCounts(results);
    };
    fetchCounts();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <nav className="bg-black bg-opacity-30 backdrop-blur-md border-b border-white border-opacity-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-2xl font-bold text-white">Mall Management System</span>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center space-x-2 px-4 py-2 bg-red-500 bg-opacity-20 hover:bg-opacity-30 text-red-300 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <h2 className="text-4xl font-bold text-white mb-12 text-center">Welcome, {username}!</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <button
              key={store.id}
              onClick={() => onSelectStore(store)}
              className="bg-white bg-opacity-5 backdrop-blur-sm rounded-2xl p-6 border border-white border-opacity-10 hover:border-opacity-30 hover:scale-105 transition-all"
            >
              <div className={`inline-flex items-center justify-center w-16 h-16 ${store.color} rounded-xl mb-4 shadow-lg`}>
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">{store.name}</h3>
              <p className="text-purple-300 text-sm">
                {counts[store.id] !== undefined ? counts[store.id] : '...'} items in stock
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}