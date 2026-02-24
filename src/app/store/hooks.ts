import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState } from '@/app/store'

/*
Карточка: typed hooks (useAppDispatch/useAppSelector)
Что делает: даёт типобезопасные версии useDispatch/useSelector для всего приложения.
Почему так: убираем ручные аннотации типов в компонентах и уменьшаем риск ошибок в state shape.
Где используется: все страницы/компоненты, которые читают RTK state или отправляют actions/thunks.
*/
// Типизированные обёртки вокруг useDispatch/useSelector,
// чтобы в компонентах сразу были правильные типы state и dispatch.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
