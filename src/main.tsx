import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { AppProviders } from '@/app/providers/AppProviders'
import { AppRouter } from '@/app/router/AppRouter'
import '@/shared/i18n/i18n'

import '@/index.css'

// Точка входа приложения:
// 1) инициализируем корневой DOM-узел,
// 2) подключаем все глобальные провайдеры,
// 3) рендерим роутер.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <AppRouter />
    </AppProviders>
  </StrictMode>,
)
