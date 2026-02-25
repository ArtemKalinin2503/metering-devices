import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// универсальный helper для className в компонентах
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
