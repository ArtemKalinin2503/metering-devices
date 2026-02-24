import type { SVGProps } from 'react'

import { cn } from '@/shared/lib/cn'

// Базовый тип пропсов для иконок приложения.
export interface AppIconProps extends SVGProps<SVGSVGElement> {
  size?: number
  title?: string
}

// Иконка бренда Metering Devices.
// title делает иконку доступной для скринридеров (если это не декоративный элемент).
export function MeteringLogoIcon({ className, size = 22, title = 'Metering Devices', ...props }: AppIconProps) {
  const isDecorative = !title

  return (
    <svg
      aria-hidden={isDecorative}
      aria-label={isDecorative ? undefined : title}
      className={cn('shrink-0', className)}
      fill="none"
      height={size}
      role={isDecorative ? 'presentation' : 'img'}
      viewBox="0 0 24 24"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect fill="currentColor" fillOpacity="0.12" height="18" rx="5" width="18" x="3" y="3" />
      <path
        d="M7 15.5V9.5M11 17V7M15 13.5V10.5M17 16V8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
      <path
        d="M6.25 18.5H17.75"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.4"
      />
    </svg>
  )
}
