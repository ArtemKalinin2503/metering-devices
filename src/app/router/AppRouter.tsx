import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom'
import type { ReactElement } from 'react'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { logoutThunk } from '@/app/store/slices/authSlice'
import { AuthPage } from '@/pages/AuthPage'
import { ConfiguratorPage } from '@/pages/ConfiguratorPage'
import { MeteringLogoIcon } from '@/shared/icons/MeteringLogoIcon'
import { useTranslate } from '@/shared/i18n/useTranslate'
import { Button } from '@/shared/ui/Button'

/*
Карточка: RequireAuth
Что делает: защищает маршрут и перенаправляет неавторизованного пользователя на страницу входа.
Почему так: контроль доступа к приватным экранам должен быть централизован на уровне роутинга.
Где используется: маршрут /configurator в этом же файле.
*/
function RequireAuth({ children, isAuthenticated }: { children: ReactElement; isAuthenticated: boolean }) {
  if (!isAuthenticated) {
    return <Navigate replace to="/" />
  }

  return children
}

/*
Карточка: AppRouter
Что делает: задаёт глобальный layout, top-nav, переключение языка и набор маршрутов приложения.
Почему так: роутинг, навигация и общая обвязка страницы должны жить в одной точке входа UI.
Где используется: /Users/artem.kalinin2503/Desktop/metering-devices/src/main.tsx
*/
export function AppRouter() {
  const dispatch = useAppDispatch()
  // Признак авторизации берём из RTK store (access token в auth-слайсе).
  const isAuthenticated = useAppSelector((state) => Boolean(state.auth.accessToken))
  // Для демо в development разрешаем открывать конфигуратор без логина.
  // В production доступ остаётся защищённым.
  const canAccessConfigurator = isAuthenticated || import.meta.env.DEV
  // Общий хук локализации: t для переводов + текущее состояние языка.
  const { language, setLanguage, t } = useTranslate()

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[var(--surface-bg)]">
        <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <MeteringLogoIcon title={t('app.brand')} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">{t('app.brand')}</p>
                <p className="text-lg font-semibold text-slate-900">{t('app.foundation')}</p>
              </div>
            </div>

            <nav className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <NavLink
                className={({ isActive }) =>
                  isActive
                    ? 'rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 shadow-sm'
                    : 'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600'
                }
                to="/"
              >
                {t('app.nav.auth')}
              </NavLink>
              <NavLink
                className={({ isActive }) =>
                  isActive
                    ? 'rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 shadow-sm'
                    : 'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600'
                }
                to="/configurator"
              >
                {t('app.nav.configurator')}
              </NavLink>
            </nav>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  className={
                    language === 'ru'
                      ? 'rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 shadow-sm'
                      : 'rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500'
                  }
                  onClick={() => void setLanguage('ru')}
                  type="button"
                >
                  {t('app.language.ru')}
                </button>
                <button
                  className={
                    language === 'en'
                      ? 'rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 shadow-sm'
                      : 'rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500'
                  }
                  onClick={() => void setLanguage('en')}
                  type="button"
                >
                  {t('app.language.en')}
                </button>
              </div>

              {isAuthenticated ? (
                <Button onClick={() => void dispatch(logoutThunk())} size="sm" variant="outline">
                  {t('app.logout')}
                </Button>
              ) : null}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          {/*
          Карточка: маршруты приложения
          Что делает: определяет публичный путь "/" и защищённый путь "/configurator".
          Почему так: разделяем доступ к экранам по auth-статусу без условий внутри страниц.
          Где используется: BrowserRouter -> Routes.
          */}
          {/* Базовые маршруты foundation-версии приложения. */}
          <Routes>
            <Route element={<AuthPage />} path="/" />
            <Route
              element={
                <RequireAuth isAuthenticated={canAccessConfigurator}>
                  <ConfiguratorPage />
                </RequireAuth>
              }
              path="/configurator"
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
