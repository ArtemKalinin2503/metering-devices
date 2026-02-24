import { configureStore } from '@reduxjs/toolkit'

import authReducer from '@/app/store/slices/authSlice'
import configuratorReducer from '@/app/store/slices/configuratorSlice'

/*
Карточка: store
Что делает: объединяет все RTK-слайсы в единое хранилище приложения.
Почему так: central store даёт предсказуемый state-flow и единый доступ к dispatch/state.
Где используется: AppProviders -> <Provider store={store}>, а также typed hooks useAppDispatch/useAppSelector.
*/
// Центральное хранилище RTK:
// объединяем слайсы авторизации и конфигуратора.
export const store = configureStore({
  reducer: {
    auth: authReducer,
    configurator: configuratorReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
