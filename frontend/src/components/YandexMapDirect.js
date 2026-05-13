import React, { useEffect, useRef, useState } from 'react';

const YandexMapDirect = ({ mapType, onLocationSelect, selectedCoordsProp, rainIntensity, soilZones }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [apiLoaded, setApiLoaded] = useState(false);

  useEffect(() => {
    if (window.ymaps) {
      setApiLoaded(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://api-maps.yandex.ru/2.1/?apikey=ВАШ_КЛЮЧ_ЯНДЕКСА&lang=ru_RU';
    script.async = true;
    script.onload = () => {
      window.ymaps.ready(() => setApiLoaded(true));
    };
    document.head.appendChild(script);
  }, []);

  // Инициализация карты (один раз)
  useEffect(() => {
    if (!apiLoaded || !mapContainerRef.current) return;
    if (mapInstanceRef.current) return;
    window.ymaps.ready(() => {
      const map = new window.ymaps.Map(mapContainerRef.current, {
        center: [55.751244, 37.618423],
        zoom: 10,
        controls: ['zoomControl', 'fullscreenControl']
      });
      mapInstanceRef.current = map;
      map.events.add('click', (e) => {
        const coords = e.get('coords');
        if (onLocationSelect) onLocationSelect(coords[0], coords[1]);
      });
    });
  }, [apiLoaded, onLocationSelect]);

  // Маркер (с защитой toFixed)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!apiLoaded || !map) return;
    if (!selectedCoordsProp || typeof selectedCoordsProp.lat !== 'number' || typeof selectedCoordsProp.lng !== 'number') {
      if (map.markerRef) map.geoObjects.remove(map.markerRef);
      return;
    }
    if (map.markerRef) map.geoObjects.remove(map.markerRef);
    const marker = new window.ymaps.Placemark(
      [selectedCoordsProp.lat, selectedCoordsProp.lng],
      {
        hintContent: `Координаты: ${selectedCoordsProp.lat.toFixed(5)}, ${selectedCoordsProp.lng.toFixed(5)}`
      },
      { preset: 'islands#redDotIcon' }
    );
    map.geoObjects.add(marker);
    map.markerRef = marker;
  }, [apiLoaded, selectedCoordsProp]);

  // Круг осадков
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!apiLoaded || !map) return;
    if (map.circleRef) {
      map.geoObjects.remove(map.circleRef);
      map.circleRef = null;
    }
    if (mapType === 'rain' && selectedCoordsProp && typeof selectedCoordsProp.lat === 'number' && rainIntensity !== undefined && rainIntensity !== null && !isNaN(rainIntensity)) {
      const radius = Math.max(1000, 2000 + rainIntensity * 500);
      const fillColor = rainIntensity > 20 ? '#0033cc' : rainIntensity > 10 ? '#3366ff' : '#66ccff';
      const circle = new window.ymaps.Circle(
        [[selectedCoordsProp.lat, selectedCoordsProp.lng], radius],
        { hintContent: `Осадки: ${rainIntensity} мм` },
        {
          fillColor: fillColor,
          strokeColor: '#0066cc',
          fillOpacity: 0.5,
          strokeWidth: 2
        }
      );
      map.geoObjects.add(circle);
      map.circleRef = circle;
    }
  }, [apiLoaded, mapType, selectedCoordsProp, rainIntensity]);

  // Полигоны почвы
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!apiLoaded || !map) return;
    if (map.polygonsRef && map.polygonsRef.length) {
      map.polygonsRef.forEach(p => map.geoObjects.remove(p));
      map.polygonsRef = [];
    }
    if (mapType === 'soil' && soilZones && soilZones.length) {
      const polygons = soilZones.map(zone => new window.ymaps.Polygon(
        [zone.coords.map(c => [c[0], c[1]])],
        { hintContent: zone.description },
        {
          fillColor: zone.fillColor,
          strokeColor: zone.color,
          fillOpacity: 0.6,
          strokeWidth: 2
        }
      ));
      polygons.forEach(p => map.geoObjects.add(p));
      map.polygonsRef = polygons;
    }
  }, [apiLoaded, mapType, soilZones]);

  return (
    <div style={{ height: '500px', width: '100%', borderRadius: '16px', overflow: 'hidden', marginTop: '1rem' }}>
      <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }} />
      <div style={{ marginTop: '8px', fontSize: '0.9rem', textAlign: 'center', color: '#2c5e3f' }}>
        {mapType === 'rain' 
          ? 'Кликните по карте – будут получены данные об осадках' 
          : 'Цветные зоны – примеры типов почв. Кликните для деталей.'}
      </div>
    </div>
  );
};

export default YandexMapDirect;