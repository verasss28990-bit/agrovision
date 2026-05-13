import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import MainApp from './components/MainApp';
import LoginModal from './components/LoginModal';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await fetch('http://localhost:5000/api/check_auth', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          if (data.authenticated) {
            setIsAuthenticated(true);
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('username');
          }
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('username');
        }
      } catch (error) {
        console.log('Сервер недоступен');
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleLoginSuccess = (username) => {
    console.log('Login success:', username);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await fetch('http://localhost:5000/api/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } catch (error) {}
    }
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setIsAuthenticated(false);
  };

  const openModal = () => {
    console.log('Opening modal');
    setShowLoginModal(true);
  };

  const closeModal = () => {
    console.log('Closing modal');
    setShowLoginModal(false);
  };

  if (loading) {
    return <div className="loading-screen">Загрузка...</div>;
  }

  return (
    <div className="App">
      {!isAuthenticated ? (
        <LandingPage onOpenModal={openModal} />
      ) : (
        <MainApp onLogout={handleLogout} />
      )}
      <LoginModal
        isOpen={showLoginModal}
        onClose={closeModal}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

export default App;