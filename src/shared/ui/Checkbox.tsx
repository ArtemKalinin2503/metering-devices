import * as CheckboxPrimitive from '@radix-ui/react-checkbox'

import { cn } from '@/shared/lib/cn'

// Обёртка над Radix Checkbox с единым проектным стилем и ошибками валидации.
interface CheckboxProps extends CheckboxPrimitive.CheckboxProps {
  id: string
  label: string
  description?: string
  error?: string
}

export function Checkbox({ className, description, error, id, label, ...props }: CheckboxProps) {
  return (
    <div className="space-y-1">
      <label className="flex cursor-pointer items-start gap-3" htmlFor={id}>
        <CheckboxPrimitive.Root
          className={cn(
            'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white transition-colors data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600',
            error ? 'border-red-400' : '',
            className,
          )}
          id={id}
          {...props}
        >
          <CheckboxPrimitive.Indicator className="text-white">
            <svg aria-hidden className="size-3.5" viewBox="0 0 16 16">
              <path d="M3.5 8.1 6.8 11.3 12.5 5.7" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>

        <span className="space-y-0.5 text-sm text-slate-700">
          <span className="block font-medium">{label}</span>
          {description ? <span className="block text-xs text-slate-500">{description}</span> : null}
        </span>
      </label>

      {error ? <p className="pl-8 text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  )
}
