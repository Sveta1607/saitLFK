// main.tsx — точка входа React-приложения
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// Подключаем глобальные стили Tailwind
import './index.css';
// Импортируем корневой компонент приложения
import App from './App';

// Создаём корневой React-узел и монтируем приложение
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  // React.StrictMode — помогает находить потенциальные проблемы в разработке
  <React.StrictMode>
    {/* BrowserRouter — отвечает за маршрутизацию по URL в Single Page Application */}
    <BrowserRouter>
      {/* App — корневой компонент, внутри которого описана вся навигация и страницы */}
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

