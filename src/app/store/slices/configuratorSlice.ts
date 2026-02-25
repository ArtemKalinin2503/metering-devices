import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

// Классы комплектации оборудования в конфигураторе.
export type EquipmentClass = 'basic' | 'standard' | 'optimal'

// Slice-state выбранных параметров конфигуратора.
interface ConfiguratorState {
  activeShieldId: string
  equipmentClass: EquipmentClass
}

// Начальные значения формы конфигуратора.
const initialState: ConfiguratorState = {
  activeShieldId: 'shield-1',
  equipmentClass: 'standard',
}

// Slice конфигуратора: хранит текущие пользовательские выборы.
const configuratorSlice = createSlice({
  name: 'configurator',
  initialState,
  reducers: {
    // Устанавливает активный щит.
    setActiveShield: (state, action: PayloadAction<string>) => {
      state.activeShieldId = action.payload
    },
    // Устанавливает выбранный класс оборудования.
    setEquipmentClass: (state, action: PayloadAction<EquipmentClass>) => {
      state.equipmentClass = action.payload
    },
  },
})

export const { setActiveShield, setEquipmentClass } = configuratorSlice.actions

export default configuratorSlice.reducer
