import React, { useState } from 'react';
import './LoginModal.css';

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const url = isLoginMode
      ? 'http://localhost:5000/api/login'
      : 'http://localhost:5000/api/register';
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        if (isLoginMode) {
          // Сохраняем токен в localStorage
          localStorage.setItem('token', data.token);
          localStorage.setItem('username', data.username);
          onLoginSuccess(data.username);
          onClose();
        } else {
          // После регистрации переключаемся на логин
          setIsLoginMode(true);
          setError('Регистрация успешна, теперь войдите');
        }
      } else {
        setError(data.error || 'Ошибка авторизации');
      }
    } catch (err) {
      setError('Не удалось соединиться с сервером');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <h2>{isLoginMode ? 'Вход' : 'Регистрация'}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Имя пользователя"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <div className="error-message">{error}</div>}
          <button type="submit" disabled={loading}>
            {loading ? 'Загрузка...' : (isLoginMode ? 'Войти' : 'Зарегистрироваться')}
          </button>
        </form>
        <p className="toggle-mode">
          {isLoginMode ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
          <button type="button" onClick={() => { setIsLoginMode(!isLoginMode); setError(''); }}>
            {isLoginMode ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginModal;