import React, { useState } from 'react';
import Sidebar from './Sidebar';
import AboutPage from './AboutPage';
import RainMapPlaceholder from './RainMapPlaceholder';
import SoilMapPlaceholder from './SoilMapPlaceholder';
import './MainApp.css';

const MainApp = ({ onLogout }) => {
  const [activePage, setActivePage] = useState('about');

  const renderContent = () => {
    switch (activePage) {
      case 'about':
        return <AboutPage />;
      case 'rain':
        return <RainMapPlaceholder />;
      case 'soil':
        return <SoilMapPlaceholder />;
      default:
        return <AboutPage />;
    }
  };

  return (
    <div className="main-app">
      <Sidebar activePage={activePage} setActivePage={setActivePage} onLogout={onLogout} />
      <div className="content-area">{renderContent()}</div>
    </div>
  );
};

export default MainApp;