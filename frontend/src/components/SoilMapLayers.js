import React, { useEffect, useRef, useState } from 'react';

const SoilMapLayers = ({ onLocationSelect }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [apiLoaded, setApiLoaded] = useState(false);

  useEffect(() => {
    if (window.ymaps) {
      setApiLoaded(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://api-maps.yandex.ru/2.1/?apikey=6efb949d-744f-4f3b-80a9-9a4822efd6b0&lang=ru_RU';
    script.async = true;
    script.onload = () => {
      window.ymaps.ready(() => setApiLoaded(true));
    };
    document.head.appendChild(script);
  }, []);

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

      // Рисуем цветные полигоны (слои почвы)
      const soilZones = [
        {
          coords: [[55.75,37.55],[55.80,37.60],[55.78,37.65],[55.72,37.62]],
          fillColor: '#D2B48C',
          strokeColor: '#8B5A2B',
          description: 'Суглинок (влажность 25%)'
        },
        {
          coords: [[55.70,37.60],[55.73,37.58],[55.72,37.63],[55.68,37.61]],
          fillColor: '#CD853F',
          strokeColor: '#5C4033',
          description: 'Чернозём (влажность 40%)'
        },
        {
          coords: [[55.78,37.70],[55.82,37.72],[55.80,37.78],[55.76,37.75]],
          fillColor: '#9ACD32',
          strokeColor: '#556B2F',
          description: 'Песчаная (влажность 12%)'
        }
      ];

      soilZones.forEach(zone => {
        const polygon = new window.ymaps.Polygon(
          [zone.coords],
          { hintContent: zone.description },
          {
            fillColor: zone.fillColor,
            strokeColor: zone.strokeColor,
            fillOpacity: 0.6,
            strokeWidth: 2
          }
        );
        map.geoObjects.add(polygon);
      });
    });
  }, [apiLoaded, onLocationSelect]);

  return (
    <div style={{ height: '500px', width: '100%', borderRadius: '16px', overflow: 'hidden' }}>
      <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }} />
      <div style={{ marginTop: '8px', fontSize: '0.9rem', textAlign: 'center', color: '#2c5e3f' }}>
        🗺️ Цветные зоны – разные типы почвы. Нажмите на карту для деталей.
      </div>
    </div>
  );
};

export default SoilMapLayers;