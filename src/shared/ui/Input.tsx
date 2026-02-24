import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

// Переиспользуемое поле ввода:
// label/hint/error/rightAdornment унифицируют вид полей в формах.
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  rightAdornment?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, error, hint, id, label, rightAdornment, ...props },
  ref,
) {
  return (
    <div className="space-y-2">
      {label ? (
        <label className="block text-sm font-semibold text-slate-700" htmlFor={id}>
          {label}
        </label>
      ) : null}

      <div className="relative">
        <input
          className={cn(
            'h-11 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
            error ? 'border-red-400' : 'border-slate-300',
            rightAdornment ? 'pr-11' : '',
            className,
          )}
          id={id}
          ref={ref}
          {...props}
        />

        {rightAdornment ? (
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">{rightAdornment}</div>
        ) : null}
      </div>

      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}
      {!error && hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
    </div>
  )
})
