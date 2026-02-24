import * as RadioGroupPrimitive from '@radix-ui/react-radio-group'

import { cn } from '@/shared/lib/cn'

// Описание одного варианта в группе radio-кнопок.
export interface RadioOption {
  description?: string
  label: string
  value: string
}

interface RadioGroupProps extends RadioGroupPrimitive.RadioGroupProps {
  options: RadioOption[]
}

// Готовая группа radio-кнопок с общим внешним видом для форм.
export function RadioGroup({ className, options, ...props }: RadioGroupProps) {
  return (
    <RadioGroupPrimitive.Root className={cn('grid gap-2', className)} {...props}>
      {options.map((option) => (
        <label
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-slate-300"
          key={option.value}
        >
          <RadioGroupPrimitive.Item
            className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-brand-600"
            value={option.value}
          >
            <RadioGroupPrimitive.Indicator className="size-2.5 rounded-full bg-current" />
          </RadioGroupPrimitive.Item>

          <span>
            <span className="block text-sm font-medium text-slate-800">{option.label}</span>
            {option.description ? <span className="block text-xs text-slate-500">{option.description}</span> : null}
          </span>
        </label>
      ))}
    </RadioGroupPrimitive.Root>
  )
}
