import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Утилита для безопасного объединения className:
// clsx собирает условные классы, twMerge убирает конфликты Tailwind-классов.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
