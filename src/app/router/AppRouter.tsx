import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom'
import type { ReactElement } from 'react'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { logoutThunk } from '@/app/store/slices/authSlice'
import { AuthPage } from '@/pages/AuthPage'
import { ConfiguratorPage } from '@/pages/ConfiguratorPage'
import { MeteringLogoIcon } from '@/shared/icons/MeteringLogoIcon'
import { useTranslate } from '@/shared/i18n/useTranslate'
import { Button } from '@/shared/ui/Button'

function RequireAuth({ children, isAuthenticated }: { children: ReactElement; isAuthenticated: boolean }) {
  if (!isAuthenticated) {
    return <Navigate replace to="/" />
  }

  return children
}

const navLinkClassName = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 shadow-sm'
    : 'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600'

const languageButtonClassName = (isActive: boolean) =>
  isActive
    ? 'rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 shadow-sm'
    : 'rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500'

export function AppRouter() {
  const dispatch = useAppDispatch()
  const isAuthenticated = useAppSelector((state) => Boolean(state.auth.accessToken))
  const canAccessConfigurator = import.meta.env.DEV || isAuthenticated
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
              <NavLink className={navLinkClassName} to="/">
                {t('app.nav.auth')}
              </NavLink>
              <NavLink className={navLinkClassName} to="/configurator">
                {t('app.nav.configurator')}
              </NavLink>
            </nav>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  className={languageButtonClassName(language === 'ru')}
                  onClick={() => void setLanguage('ru')}
                  type="button"
                >
                  {t('app.language.ru')}
                </button>
                <button
                  className={languageButtonClassName(language === 'en')}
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
