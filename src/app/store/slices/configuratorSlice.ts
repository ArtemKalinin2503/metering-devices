import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type EquipmentClass = 'basic' | 'standard' | 'optimal'

interface ConfiguratorState {
  activeShieldId: string
  equipmentClass: EquipmentClass
}

/*
Карточка: initialState (configurator)
Что делает: задаёт стартовый щит и базовый класс оборудования для экрана конфигурации.
Почему так: UI должен сразу отрисоваться в валидном состоянии без дополнительных проверок на null.
Где используется: createSlice({ initialState }).
*/
// Минимальное состояние шага конфигуратора:
// активный щит и выбранный класс оборудования.
const initialState: ConfiguratorState = {
  activeShieldId: 'shield-1',
  equipmentClass: 'standard',
}

/*
Карточка: configuratorSlice
Что делает: хранит пользовательский выбор по конфигуратору (активный щит и equipment class).
Почему так: этот state относится к клиентскому/доменно-UI уровню и не требует серверного кеша.
Где используется: ConfiguratorPage через useAppSelector/useAppDispatch.
*/
const configuratorSlice = createSlice({
  name: 'configurator',
  initialState,
  reducers: {
    // Выбор текущего щита в левой панели.
    setActiveShield: (state, action: PayloadAction<string>) => {
      state.activeShieldId = action.payload
    },
    // Переключение линейки оборудования (базовый/стандартный/оптимальный).
    setEquipmentClass: (state, action: PayloadAction<EquipmentClass>) => {
      state.equipmentClass = action.payload
    },
  },
})

export const { setActiveShield, setEquipmentClass } = configuratorSlice.actions

export default configuratorSlice.reducer
