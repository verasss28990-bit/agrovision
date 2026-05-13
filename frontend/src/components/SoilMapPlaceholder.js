import React, { useState } from 'react';
import SoilMapLayers from './SoilMapLayers';
import './PlaceholderPages.css';

const SoilMapPlaceholder = () => {
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [soilInfo, setSoilInfo] = useState(null);

  const handleLocationSelect = async (lat, lon) => {
    setSelectedCoords({ lat, lon });
    // Здесь можно сделать запрос к серверу, если есть данные о почве по координатам
    // Пока покажем демо-влажность
    setSoilInfo({
      type: 'Демо-тип',
      moisture: (Math.random() * 50).toFixed(1)
    });
  };

  return (
    <div className="page soil-page">
      <h2>🗺️ Карта слоёв почвы</h2>
      <p>Цветные зоны на карте – разные типы почв (Суглинок, Чернозём, Песчаная). Нажмите на карту для деталей.</p>
      <SoilMapLayers onLocationSelect={handleLocationSelect} />
      {selectedCoords && (
        <div className="data-card">
          <h3>Выбранная точка</h3>
          <p>Широта: {selectedCoords.lat.toFixed(5)}</p>
          <p>Долгота: {selectedCoords.lon.toFixed(5)}</p>
          {soilInfo && (
            <>
              <p>Тип почвы (демо): <strong>{soilInfo.type}</strong></p>
              <p>Влажность верхнего слоя: <strong>{soilInfo.moisture}%</strong></p>
            </>
          )}
          <p className="note">Данные будут обновляться после интеграции с сервером.</p>
        </div>
      )}
    </div>
  );
};

export default SoilMapPlaceholder;