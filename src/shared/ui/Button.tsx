import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { type ButtonHTMLAttributes } from 'react'

import { cn } from '@/shared/lib/cn'

// Система вариантов кнопки (variant + size) через cva.
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-brand-600 text-white hover:bg-brand-700',
        secondary: 'bg-slate-900 text-white hover:bg-slate-700',
        ghost: 'bg-transparent text-slate-700 hover:bg-slate-100',
        outline: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
      },
      size: {
        sm: 'h-9 text-sm',
        md: 'h-11 text-sm',
        lg: 'h-12 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }

// Базовая кнопка UI-kit:
// - поддерживает варианты оформления и размеров,
// - может рендериться как дочерний элемент (asChild),
// - умеет показывать индикатор загрузки.
export function Button({ asChild = false, className, loading, size, variant, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp className={cn(buttonVariants({ size, variant }), className)} {...props}>
      {loading ? (
        <span className="size-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
      ) : null}
      {children}
    </Comp>
  )
}
