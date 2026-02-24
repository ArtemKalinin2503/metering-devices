import { type PropsWithChildren, useEffect } from 'react'
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

import { store } from '@/app/store'
import { forceLogout } from '@/app/store/slices/authSlice'
import { setUnauthorizedHandler } from '@/shared/api/httpClient'

/*
Карточка: queryClient
Что делает: задаёт глобальные правила кеша/ретраев для всех useQuery/useMutation в приложении.
Почему так: единая конфигурация React Query исключает дублирование настроек в каждом экране.
Где используется: QueryClientProvider внутри AppProviders.
*/
// Глобальный клиент React Query:
// хранит кеш серверных данных и управляет политикой перезапросов.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Данные считаются "свежими" 30 секунд.
      staleTime: 30_000,
      // Неиспользуемые данные удаляем из кеша через 10 минут.
      gcTime: 10 * 60_000,
      // Повторяем неуспешный запрос 1 раз.
      retry: 1,
      // Не делаем авто-рефетч только из-за возврата на вкладку.
      refetchOnWindowFocus: false,
    },
  },
})

/*
Карточка: AppProviders
Что делает: подключает глобальные провайдеры Redux и React Query и связывает axios 401-flow с forceLogout.
Почему так: инфраструктура состояния должна инициализироваться один раз в корне приложения.
Где используется: /Users/artem.kalinin2503/Desktop/metering-devices/src/main.tsx
*/
export function AppProviders({ children }: PropsWithChildren) {
  useEffect(() => {
    // Регистрируем глобальный обработчик неавторизованной сессии.
    // Его вызывает axios-интерцептор, если refresh не помог.
    setUnauthorizedHandler(() => {
      store.dispatch(forceLogout())
    })

    return () => {
      // При размонтировании приложения очищаем обработчик.
      setUnauthorizedHandler(null)
    }
  }, [])

  return (
    // RTK хранит клиентское состояние (UI, формы, локальные флаги),
    // React Query хранит и кеширует серверное состояние (данные API).
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
        {import.meta.env.DEV ? <ReactQueryDevtools initialIsOpen={false} /> : null}
      </QueryClientProvider>
    </Provider>
  )
}
