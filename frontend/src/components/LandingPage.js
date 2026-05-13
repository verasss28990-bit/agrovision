import React from 'react';
import './LandingPage.css';

const LandingPage = ({ onOpenModal }) => {
  console.log('LandingPage rendering, onOpenModal:', onOpenModal);
  return (
    <div className="landing-container">
      <div className="landing-content">
        <h1>🌱 AgroVision</h1>
        <h2>Мониторинг влажности почвы и осадков</h2>
        <p>Интерактивная платформа для агрономов и фермеров</p>
        <div className="image-placeholder">
          <div className="placeholder-img">🌾 Картинка с полем 🌦️</div>
        </div>
        <button className="login-btn" onClick={() => {
          console.log('Button clicked');
          onOpenModal();
        }}>
          Войти / Регистрация
        </button>
      </div>
    </div>
  );
};

export default LandingPage;