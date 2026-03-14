// src/App.jsx
import { useState } from 'react';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import StorePage from './components/StorePage';
import stores from './components/data/stores';
import { loginAPI } from './services/api';

function App() {
  const [view, setView]               = useState('login');
  const [currentStore, setCurrentStore] = useState(null);
  const [username, setUsername]       = useState('');
  const [password, setPassword]       = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading]         = useState(false);

  // ── LOGIN ────────────────────────────────────────────────
  const handleLogin = async () => {
    if (!username || !password) {
      alert('Please enter username and password');
      return;
    }

    setLoading(true);
    try {
      const data = await loginAPI(username, password);

      if (data.success) {
        // Save token to localStorage so all future API calls are authenticated
        localStorage.setItem('mall_token', data.token);
        localStorage.setItem('mall_username', data.username);
        setAuthenticated(true);
        setView('dashboard');
      } else {
        alert(data.message || 'Invalid credentials! Use ADMIN/admin123');
      }
    } catch (err) {
      alert('Cannot connect to server. Make sure the backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  // ── LOGOUT ───────────────────────────────────────────────
  const handleLogout = () => {
    localStorage.removeItem('mall_token');
    localStorage.removeItem('mall_username');
    setAuthenticated(false);
    setView('login');
    setUsername('');
    setPassword('');
  };

  // ── RENDER ───────────────────────────────────────────────
  if (!authenticated) {
    return (
      <LoginPage
        username={username}
        setUsername={setUsername}
        password={password}
        setPassword={setPassword}
        handleLogin={handleLogin}
        loading={loading}
      />
    );
  }

  if (view === 'dashboard') {
    return (
      <Dashboard
        username={username || localStorage.getItem('mall_username')}
        stores={stores}
        onSelectStore={(store) => { setCurrentStore(store); setView('store'); }}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <StorePage
      currentStore={currentStore}
      onBack={() => setView('dashboard')}
      onLogout={handleLogout}
    />
  );
}

export default App;