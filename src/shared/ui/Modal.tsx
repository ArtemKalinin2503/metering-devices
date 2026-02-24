import * as DialogPrimitive from '@radix-ui/react-dialog'
import { type ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

// Универсальная модалка на основе Radix Dialog.
// Используется для сервисных документов и любых всплывающих окон.
interface ModalProps {
  children: ReactNode
  description?: string
  footer?: ReactNode
  onOpenChange: (open: boolean) => void
  open: boolean
  title: string
}

export function Modal({ children, description, footer, onOpenChange, open, title }: ModalProps) {
  return (
    <DialogPrimitive.Root onOpenChange={onOpenChange} open={open}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-slate-950/45 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />

        <DialogPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 origin-center rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl outline-none data-[state=closed]:animate-zoom-out data-[state=open]:animate-zoom-in sm:p-6',
          )}
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <DialogPrimitive.Title className="text-lg font-semibold text-slate-900">{title}</DialogPrimitive.Title>
              {description ? <DialogPrimitive.Description className="mt-1 text-sm text-slate-500">{description}</DialogPrimitive.Description> : null}
            </div>

            <DialogPrimitive.Close className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700">
              <svg aria-hidden className="size-5" viewBox="0 0 20 20">
                <path d="M5 5 15 15M15 5 5 15" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
              </svg>
            </DialogPrimitive.Close>
          </div>

          <div className="max-h-[60vh] overflow-y-auto text-sm leading-6 text-slate-600">{children}</div>
          {footer ? <div className="mt-5 border-t border-slate-200 pt-4">{footer}</div> : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
