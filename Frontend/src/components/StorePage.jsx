// src/components/StorePage.jsx
import { useState, useEffect } from 'react';
import {
  getItemsAPI,
  getItemByIdAPI,
  addItemAPI,
  updateItemAPI,
  deleteItemAPI,
  saveBillAPI,
  getBillsAPI
} from '../services/api';

export default function StorePage({ currentStore = {}, onBack, onLogout }) {
  // Ensure currentStore has required properties
  const store = {
    id: currentStore.id || '',
    name: currentStore.name || 'Store',
    color: currentStore.color || 'bg-purple-500',
    fields: currentStore.fields || [
      { name: 'id', label: 'Item ID', type: 'text' },
      { name: 'name', label: 'Item Name', type: 'text' },
      { name: 'price', label: 'Price', type: 'number' }
    ]
  };

  const [activeTab, setActiveTab]     = useState('view');
  const [items, setItems]             = useState([]);       // all items from DB
  const [bills, setBills]             = useState([]);       // saved bills
  const [formData, setFormData]       = useState({});
  const [searchId, setSearchId]       = useState('');
  const [searchResult, setSearchResult] = useState(null);  // show result inline
  const [billItems, setBillItems]     = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [loading, setLoading]         = useState(false);
  const [message, setMessage]         = useState({ text: '', type: '' }); // success/error banner

  // ── Load items/bills from DB whenever store changes ────────
  useEffect(() => {
    fetchItems();
    setBills([]);
    setFormData({});
    setSearchId('');
    setSearchResult(null);
    setBillItems([]);
    setCustomerName('');
    setMessage({ text: '', type: '' });

    // If user is already on the bills tab, reload bills for the new store
    if (activeTab === 'viewBills') {
      fetchBills();
    }
  }, [store.id]);

  // ── Fetch bills when user switches to the view bills tab ───
  useEffect(() => {
    if (activeTab === 'viewBills') {
      fetchBills();
    }
  }, [activeTab, store.id]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await getItemsAPI(store.id);
      if (data.success) setItems(data.data);
    } catch {
      showMessage('Failed to fetch items. Check if backend is running.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchBills = async () => {
    setLoading(true);
    try {
      const data = await getBillsAPI();
      if (data.success) {
        // Only show bills for the current store
        setBills(data.data.filter(bill => bill.storeType === store.id));
      } else {
        showMessage(data.message || 'Failed to load bills.', 'error');
      }
    } catch {
      showMessage('Failed to load bills. Check if backend is running.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── Helper: show banner message ───────────────────────────
  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  // ── ADD ITEM ──────────────────────────────────────────────
  const handleAddItem = async () => {
    if (!formData.id) { showMessage('ID is required!', 'error'); return; }
    setLoading(true);
    try {
      const data = await addItemAPI(store.id, formData);
      if (data.success) {
        showMessage('Item added successfully!');
        setFormData({});
        fetchItems(); // refresh the list
      } else {
        showMessage(data.message, 'error');
      }
    } catch {
      showMessage('Server error. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── SEARCH ITEM ───────────────────────────────────────────
  const handleSearch = async () => {
    if (!searchId) { showMessage('Enter an ID to search', 'error'); return; }
    setLoading(true);
    try {
      const data = await getItemByIdAPI(currentStore.id, searchId);
      if (data.success) {
        setSearchResult(data.data);
      } else {
        setSearchResult(null);
        showMessage('Item not found!', 'error');
      }
    } catch {
      showMessage('Server error. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── UPDATE ITEM ───────────────────────────────────────────
  const handleUpdate = async () => {
    if (!searchId) { showMessage('Please enter an ID to update', 'error'); return; }
    setLoading(true);
    try {
      const data = await updateItemAPI(store.id, searchId, formData);
      if (data.success) {
        showMessage('Item updated successfully!');
        setFormData({});
        setSearchId('');
        fetchItems();
      } else {
        showMessage(data.message, 'error');
      }
    } catch {
      showMessage('Server error. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── DELETE ITEM ───────────────────────────────────────────
  const handleDelete = async () => {
    if (!searchId) { showMessage('Please enter an ID to delete', 'error'); return; }
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    setLoading(true);
    try {
      const data = await deleteItemAPI(store.id, searchId);
      if (data.success) {
        showMessage('Item deleted successfully!');
        setSearchId('');
        fetchItems();
      } else {
        showMessage(data.message, 'error');
      }
    } catch {
      showMessage('Server error. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── BILL: ADD TO BILL ─────────────────────────────────────
  const handleAddToBill = async () => {
    if (!searchId) { showMessage('Enter an item ID', 'error'); return; }
    setLoading(true);
    try {
      const data = await getItemByIdAPI(currentStore.id, searchId);
      if (!data.success) { showMessage('Item not found!', 'error'); setLoading(false); return; }

      const item = data.data;
      const quantity = parseInt(prompt('Enter quantity:', '1'));
      if (!quantity || quantity <= 0) { setLoading(false); return; }

      const subtotal = parseFloat(item.price) * quantity;
      setBillItems(prev => [...prev, { ...item, billQty: quantity, subtotal }]);
      setSearchId('');
      showMessage(`${item.name || item.type || 'Item'} added to bill`);
    } catch {
      showMessage('Server error. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── BILL: GENERATE BILL ───────────────────────────────────
  const handleGenerateBill = async () => {
    if (!customerName) { showMessage('Please enter customer name!', 'error'); return; }
    if (billItems.length === 0) { showMessage('Please add items to the bill!', 'error'); return; }

    const total = billItems.reduce((sum, item) => sum + item.subtotal, 0);

    setLoading(true);
    try {
      // Transform billItems to match backend schema (itemId instead of id)
      const transformedItems = billItems.map(item => ({
        itemId: item.id,
        name: item.name,
        type: item.type,
        price: item.price,
        billQty: item.billQty,
        subtotal: item.subtotal
      }));

      // Save bill to MongoDB
      await saveBillAPI({
        customerName,
        storeType: store.id,
        items: transformedItems,
        total
      });

      // Show bill text
      const billText = `MALL MANAGEMENT SYSTEM\n${'='.repeat(50)}\nCustomer: ${customerName}\nDate: ${new Date().toLocaleDateString()}\n${'-'.repeat(50)}\n${billItems.map(item => `${item.name || item.type || 'Item'} (${item.id})\n  Qty: ${item.billQty} x ₹${item.price} = ₹${item.subtotal}`).join('\n')}\n${'-'.repeat(50)}\nTOTAL: ₹${total}\n${'='.repeat(50)}\nThank You for Shopping!`;
      alert(billText);

      // Automatically switch to the bill history tab so the newly saved bill is visible
      setActiveTab('viewBills');
      setBillItems([]);
      setCustomerName('');
      showMessage('Bill saved successfully!');
    } catch {
      showMessage('Failed to save bill. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── TAB CONFIG ────────────────────────────────────────────
  const tabs = [
    { id: 'view',      label: 'View All',      activeColor: 'bg-purple-500',  inactiveColor: 'text-purple-300' },
    { id: 'add',       label: 'Add Item',       activeColor: 'bg-green-500',   inactiveColor: 'text-green-300' },
    { id: 'search',    label: 'Search',         activeColor: 'bg-blue-500',    inactiveColor: 'text-blue-300' },
    { id: 'update',    label: 'Update',         activeColor: 'bg-yellow-500',  inactiveColor: 'text-yellow-300' },
    { id: 'delete',    label: 'Delete',         activeColor: 'bg-red-500',     inactiveColor: 'text-red-300' },
    { id: 'bill',      label: 'Generate Bill',  activeColor: 'bg-emerald-500', inactiveColor: 'text-emerald-300' },
    { id: 'viewBills', label: 'View Bills',     activeColor: 'bg-indigo-500',  inactiveColor: 'text-indigo-300' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* NAV */}
      <nav className="bg-black bg-opacity-30 backdrop-blur-md border-b border-white border-opacity-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <button onClick={onBack} className="flex items-center space-x-2 text-purple-300 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="font-semibold">Dashboard</span>
          </button>
          <button onClick={onLogout} className="flex items-center space-x-2 px-4 py-2 bg-red-500 bg-opacity-20 text-red-300 rounded-lg hover:bg-opacity-30 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* STORE HEADER */}
        <div className="flex items-center space-x-4 mb-6">
          <div className={`inline-flex items-center justify-center w-16 h-16 ${store.color} rounded-xl shadow-lg`}>
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white">{store.name}</h2>
            <p className="text-purple-300">{items.length} items in inventory</p>
          </div>
        </div>

        {/* MESSAGE BANNER */}
        {message.text && (
          <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium ${
            message.type === 'error'
              ? 'bg-red-500 bg-opacity-20 text-red-300 border border-red-500 border-opacity-30'
              : 'bg-green-500 bg-opacity-20 text-green-300 border border-green-500 border-opacity-30'
          }`}>
            {message.text}
          </div>
        )}

        {/* TABS */}
        <div className="flex flex-wrap gap-3 mb-6">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => { setActiveTab(tab.id); setSearchResult(null); }}
              className={`px-4 py-2 rounded-lg transition-all font-medium ${
                activeTab === tab.id
                  ? `${tab.activeColor} text-white shadow-lg`
                  : `bg-white bg-opacity-10 ${tab.inactiveColor} hover:bg-opacity-20`
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB CONTENT */}
        <div className="bg-white bg-opacity-5 backdrop-blur-md rounded-2xl border border-white border-opacity-10 p-8">

          {/* VIEW ALL */}
          {activeTab === 'view' && (
            <div>
              <h3 className="text-2xl font-semibold text-white mb-6">All Items</h3>
              {loading ? (
                <div className="text-center py-12"><p className="text-purple-300">Loading...</p></div>
              ) : items.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-purple-300 text-lg">No items in inventory</p>
                  <p className="text-purple-400 text-sm mt-2">Click "Add Item" to get started</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item, index) => (
                    <div key={index} className="bg-white bg-opacity-10 rounded-lg p-4 border border-white border-opacity-10 hover:bg-opacity-15 transition-colors">
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 text-sm">
                        {store.fields.map(field => (
                          <div key={field.name}>
                            <span className="text-purple-300 uppercase text-xs">{field.label}:</span>
                            <div className="text-white font-medium mt-1">{item[field.name] || '-'}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADD ITEM */}
          {activeTab === 'add' && (
            <div>
              <h3 className="text-2xl font-semibold text-white mb-6">Add New Item</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {store.fields.map(field => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-purple-200 mb-2">{field.label}</label>
                    <input
                      type={field.type}
                      value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  </div>
                ))}
              </div>
              <button onClick={handleAddItem} disabled={loading}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg disabled:opacity-60">
                {loading ? 'Adding...' : 'Add Item to Inventory'}
              </button>
            </div>
          )}

          {/* SEARCH */}
          {activeTab === 'search' && (
            <div>
              <h3 className="text-2xl font-semibold text-white mb-6">Search Item</h3>
              <div className="flex gap-3 mb-6">
                <input type="text" value={searchId} onChange={(e) => setSearchId(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="flex-1 px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter item ID" />
                <button onClick={handleSearch} disabled={loading}
                  className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors font-semibold disabled:opacity-60">
                  {loading ? '...' : 'Search'}
                </button>
              </div>
              {/* Inline search result */}
              {searchResult && (
                <div className="bg-white bg-opacity-10 rounded-xl p-6 border border-white border-opacity-20">
                  <h4 className="text-white font-semibold mb-4">Search Result:</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    {store.fields.map(field => (
                      <div key={field.name}>
                        <span className="text-purple-300 uppercase text-xs">{field.label}:</span>
                        <div className="text-white font-medium mt-1">{searchResult[field.name] || '-'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* UPDATE */}
          {activeTab === 'update' && (
            <div>
              <h3 className="text-2xl font-semibold text-white mb-6">Update Item</h3>
              <div className="mb-6">
                <label className="block text-sm font-medium text-purple-200 mb-2">Item ID to Update</label>
                <input type="text" value={searchId} onChange={(e) => setSearchId(e.target.value)}
                  className="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter item ID to update" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {store.fields.map(field => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-purple-200 mb-2">{field.label}</label>
                    <input type={field.type} value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder={`New ${field.label.toLowerCase()}`} />
                  </div>
                ))}
              </div>
              <button onClick={handleUpdate} disabled={loading}
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-600 text-white py-3 rounded-xl font-semibold hover:from-yellow-600 hover:to-orange-700 transition-all shadow-lg disabled:opacity-60">
                {loading ? 'Updating...' : 'Update Item'}
              </button>
            </div>
          )}

          {/* DELETE */}
          {activeTab === 'delete' && (
            <div>
              <h3 className="text-2xl font-semibold text-white mb-6">Delete Item</h3>
              <div className="flex gap-3">
                <input type="text" value={searchId} onChange={(e) => setSearchId(e.target.value)}
                  className="flex-1 px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter item ID to delete" />
                <button onClick={handleDelete} disabled={loading}
                  className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors font-semibold disabled:opacity-60">
                  {loading ? '...' : 'Delete'}
                </button>
              </div>
            </div>
          )}

          {/* BILL */}
          {activeTab === 'bill' && (
            <div>
              <h3 className="text-2xl font-semibold text-white mb-6">Generate Bill</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-purple-200 mb-2">Customer Name</label>
                <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter customer name" />
              </div>
              <div className="flex gap-3 mb-6">
                <input type="text" value={searchId} onChange={(e) => setSearchId(e.target.value)}
                  className="flex-1 px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter item ID" />
                <button onClick={handleAddToBill} disabled={loading}
                  className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-colors font-semibold flex items-center gap-2 disabled:opacity-60">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Add to Bill
                </button>
              </div>
              {billItems.length > 0 && (
                <div className="bg-white bg-opacity-10 rounded-xl p-4 mb-4 border border-white border-opacity-10">
                  <h4 className="text-white font-semibold mb-3">Bill Items:</h4>
                  {billItems.map((item, index) => (
                    <div key={index} className="text-purple-200 text-sm mb-2">
                      {item.name || item.type || 'Item'} x{item.billQty} = ₹{item.subtotal}
                    </div>
                  ))}
                  <div className="text-white font-bold mt-3 pt-3 border-t border-white border-opacity-20">
                    Total: ₹{billItems.reduce((sum, item) => sum + item.subtotal, 0)}
                  </div>
                </div>
              )}
              <button onClick={handleGenerateBill} disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-green-600 text-white py-3 rounded-xl font-semibold hover:from-emerald-600 hover:to-green-700 transition-all shadow-lg disabled:opacity-60">
                {loading ? 'Generating...' : 'Generate Bill'}
              </button>
            </div>
          )}

          {/* VIEW BILLS */}
          {activeTab === 'viewBills' && (
            <div>
              <h3 className="text-2xl font-semibold text-white mb-6">Bill History</h3>
              {loading ? (
                <div className="text-center py-12"><p className="text-purple-300">Loading bills...</p></div>
              ) : bills.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-purple-300 text-lg">No bills found for this store.</p>
                  <p className="text-purple-400 text-sm mt-2">Generate a bill to see it listed here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bills.map((bill) => (
                    <div key={bill._id} className="bg-white bg-opacity-10 rounded-xl p-5 border border-white border-opacity-10">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div>
                          <div className="text-white font-semibold">{bill.customerName}</div>
                          <div className="text-purple-300 text-sm">
                            {new Date(bill.billDate || bill.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="text-white font-bold text-lg">Total: ₹{bill.total}</div>
                      </div>
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-purple-200">
                        {bill.items.map((item, idx) => (
                          <div key={idx} className="bg-white bg-opacity-5 rounded-lg p-3">
                            <div className="font-medium text-white">{item.name || item.type || 'Item'} ({item.itemId})</div>
                            <div className="text-purple-300">Qty: {item.billQty} × ₹{item.price} = ₹{item.subtotal}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}