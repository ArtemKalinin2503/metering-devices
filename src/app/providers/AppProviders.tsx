import { type PropsWithChildren, useEffect } from 'react'
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

import { store } from '@/app/store'
import { forceLogout } from '@/app/store/slices/authSlice'
import { setUnauthorizedHandler } from '@/shared/api/httpClient'

// Единый QueryClient для всего приложения.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Данные считаются свежими 30 секунд.
      staleTime: 30_000,
      // Неиспользуемый кэш удаляется через 10 минут.
      gcTime: 10 * 60_000,
      // Одна повторная попытка при ошибке запроса.
      retry: 1,
      // Не делать авто-refetch при возврате фокуса в окно.
      refetchOnWindowFocus: false,
    },
  },
})

export function AppProviders({ children }: PropsWithChildren) {
  useEffect(() => {
    // Глобальная реакция на 401/невалидную сессию из httpClient.
    setUnauthorizedHandler(() => {
      store.dispatch(forceLogout())
    })

    return () => {
      // Очищаем handler при размонтировании
      setUnauthorizedHandler(null)
    }
  }, [])

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
        {/* Инструменты React Query включаем только в dev-режиме. */}
        {import.meta.env.DEV ? <ReactQueryDevtools initialIsOpen={false} /> : null}
      </QueryClientProvider>
    </Provider>
  )
}
