import type { TFunction } from 'i18next'
import type { BaseSyntheticEvent } from 'react'
import type { UseFormReturn } from 'react-hook-form'

import type { LoginFormValues } from '@/pages/auth/lib/authForm'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'

interface AuthLoginFormProps {
  accessToken: string | null
  authError: string | null
  form: UseFormReturn<LoginFormValues>
  onOpenAgreement: () => void
  onLogout: () => void
  onSubmit: (event?: BaseSyntheticEvent) => void | Promise<void>
  registerSuccessMessage: string | null
  status: 'idle' | 'loading' | 'authenticated' | 'error'
  t: TFunction
}

export function AuthLoginForm({
  accessToken,
  authError,
  form,
  onOpenAgreement,
  onLogout,
  onSubmit,
  registerSuccessMessage,
  status,
  t,
}: AuthLoginFormProps) {
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <Input
        autoComplete="username"
        error={form.formState.errors.contact?.message}
        label={t('auth.fields.contactLabel')}
        placeholder={t('auth.fields.contactPlaceholder')}
        {...form.register('contact')}
      />

      <Input
        autoComplete="current-password"
        error={form.formState.errors.password?.message}
        label={t('auth.fields.passwordLabel')}
        placeholder={t('auth.fields.passwordPlaceholder')}
        type="password"
        {...form.register('password')}
      />

      <p className="text-sm text-slate-500">{t('auth.loginFlow.forgotPasswordHint')}</p>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button loading={status === 'loading'} type="submit" variant="primary">
          {t('auth.actions.login')}
        </Button>

        {accessToken ? (
          <Button onClick={onLogout} type="button" variant="outline">
            {t('app.logout')}
          </Button>
        ) : null}

        <Button onClick={onOpenAgreement} type="button" variant="ghost">
          {t('auth.actions.policy')}
        </Button>
      </div>

      {registerSuccessMessage ? <p className="text-sm font-medium text-emerald-700">{registerSuccessMessage}</p> : null}
      {authError ? <p className="text-sm font-medium text-red-600">{authError}</p> : null}
    </form>
  )
}
