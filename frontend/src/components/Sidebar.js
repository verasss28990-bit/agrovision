import React from 'react';
import './Sidebar.css';

const Sidebar = ({ activePage, setActivePage, onLogout }) => {
  const menuItems = [
    { id: 'about', label: '📖 О проекте' },
    { id: 'rain', label: '🌧️ Карта осадков' },
    { id: 'soil', label: '🗺️ Карта слоёв почвы' },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>Навигация</h3>
      </div>
      <ul className="sidebar-menu">
        {menuItems.map((item) => (
          <li
            key={item.id}
            className={activePage === item.id ? 'active' : ''}
            onClick={() => setActivePage(item.id)}
          >
            {item.label}
          </li>
        ))}
      </ul>
      <button className="logout-btn" onClick={onLogout}>
        Выйти
      </button>
    </div>
  );
};

export default Sidebar;