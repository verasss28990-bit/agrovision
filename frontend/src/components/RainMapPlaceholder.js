import React, { useState } from 'react';
import RainMapAnimated from './RainMapAnimated';
import './PlaceholderPages.css';

const RainMapPlaceholder = () => {
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [rainIntensity, setRainIntensity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLocationSelect = async (lat, lon) => {
    setSelectedCoords({ lat, lon });
    setLoading(true);
    setError(null);
    try {
      // Реальный запрос к вашему серверу
      const response = await fetch(`http://localhost:5000/api/rain_data?lat=${lat}&lon=${lon}`);
      const data = await response.json();
      if (response.ok && data.precipitation_mm !== undefined) {
        setRainIntensity(data.precipitation_mm);
      } else {
        setError(data.error || 'Нет данных');
        setRainIntensity(null);
      }
    } catch {
      setError('Ошибка сервера');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page rain-page">
      <h2>🌧️ Карта осадков (анимированные тучки)</h2>
      <p>На карте движутся облака ☁️. Нажмите на любую точку, чтобы получить реальные данные осадков.</p>
      <RainMapAnimated onLocationSelect={handleLocationSelect} />
      {selectedCoords && (
        <div className="data-card">
          <h3>Выбранная точка</h3>
          <p>Широта: {selectedCoords.lat.toFixed(5)}</p>
          <p>Долгота: {selectedCoords.lon.toFixed(5)}</p>
          {loading && <p>Загрузка...</p>}
          {rainIntensity !== null && !loading && <p>Интенсивность осадков: <strong>{rainIntensity} мм</strong></p>}
          {error && <p className="error-card">⚠️ {error}</p>}
        </div>
      )}
    </div>
  );
};

export default RainMapPlaceholder;