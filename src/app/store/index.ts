import { configureStore } from '@reduxjs/toolkit'

import authReducer from '@/app/store/slices/authSlice'
import configuratorReducer from '@/app/store/slices/configuratorSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    configurator: configuratorReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
