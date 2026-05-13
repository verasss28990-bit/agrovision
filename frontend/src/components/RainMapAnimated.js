import React, { useEffect, useRef, useState } from 'react';

const RainMapAnimated = ({ onLocationSelect }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const cloudsRef = useRef([]);
  const animationIdRef = useRef(null);
  const [apiLoaded, setApiLoaded] = useState(false);

  // Загрузка API Яндекс.Карт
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

  // Инициализация карты
  useEffect(() => {
    if (!apiLoaded || !mapContainerRef.current) return;
    if (mapInstanceRef.current) return;
    window.ymaps.ready(() => {
      const map = new window.ymaps.Map(mapContainerRef.current, {
        center: [55.751244, 37.618423],
        zoom: 9,
        controls: ['zoomControl', 'fullscreenControl']
      });
      mapInstanceRef.current = map;
      map.events.add('click', (e) => {
        const coords = e.get('coords');
        if (onLocationSelect) onLocationSelect(coords[0], coords[1]);
      });

      // Создаём три тучки в разных местах
      const cloudPositions = [
        [55.76, 37.58],
        [55.73, 37.64],
        [55.79, 37.51],
      ];
      cloudPositions.forEach((pos, idx) => {
        const cloud = new window.ymaps.Placemark(
          pos,
          { hintContent: 'Облако с осадками' },
          {
            preset: 'islands#blueStretchyIcon', // используем стандартную иконку
            iconColor: '#99ccff',
            balloonContent: 'Осадки: 5–10 мм'
          }
        );
        map.geoObjects.add(cloud);
        cloudsRef.current.push({ obj: cloud, pos: pos, speed: [0.002, 0.001], bounds: [[55.70,37.50],[55.82,37.75]] });
      });

      // Анимация перемещения тучек
      const animate = () => {
        cloudsRef.current.forEach(cloud => {
          let newLat = cloud.pos[0] + cloud.speed[0];
          let newLng = cloud.pos[1] + cloud.speed[1];
          if (newLat > cloud.bounds[1][0] || newLat < cloud.bounds[0][0]) cloud.speed[0] *= -1;
          if (newLng > cloud.bounds[1][1] || newLng < cloud.bounds[0][1]) cloud.speed[1] *= -1;
          cloud.pos[0] += cloud.speed[0];
          cloud.pos[1] += cloud.speed[1];
          cloud.obj.geometry.setCoordinates([cloud.pos[0], cloud.pos[1]]);
        });
        animationIdRef.current = requestAnimationFrame(animate);
      };
      animate();
    });
  }, [apiLoaded, onLocationSelect]);

  // Очистка анимации при размонтировании
  useEffect(() => {
    return () => {
      if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
    };
  }, []);

  return (
    <div style={{ height: '500px', width: '100%', borderRadius: '16px', overflow: 'hidden' }}>
      <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }} />
      <div style={{ marginTop: '8px', fontSize: '0.9rem', textAlign: 'center', color: '#2c5e3f' }}>
        ☁️ Тучки движутся! Нажмите на карту, чтобы получить данные об осадках для выбранной точки.
      </div>
    </div>
  );
};

export default RainMapAnimated;