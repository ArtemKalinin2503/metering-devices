import type { TFunction } from 'i18next'
import type { BaseSyntheticEvent } from 'react'

import type { UseRegisterFlowResult } from '@/pages/auth/hooks/useRegisterFlow'
import { Button } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { Input } from '@/shared/ui/Input'
interface AuthRegisterFlowProps {
  flow: UseRegisterFlowResult
  onOpenAgreement: () => void
  onOpenPolicy: () => void
  onRegisterStepThreeSubmit: (event?: BaseSyntheticEvent) => void | Promise<void>
  onSwitchToLogin: () => void
  t: TFunction
}

export function AuthRegisterFlow({
  flow,
  onOpenAgreement,
  onOpenPolicy,
  onRegisterStepThreeSubmit,
  onSwitchToLogin,
  t,
}: AuthRegisterFlowProps) {
  return (
    <div className="space-y-4">
      {/* Общий индикатор и заголовок текущего шага. */}
      <div className="inline-flex items-center rounded-lg bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
        {t('auth.registerFlow.stepCounter', { step: flow.registerStep })}
      </div>
      <h2 className="text-xl font-semibold text-slate-900">{flow.registerStepTitle}</h2>

      {/* Шаг 1: персональные данные пользователя. */}
      {flow.registerStep === 1 ? (
        <form className="space-y-4" onSubmit={flow.onRegisterStepOneSubmit}>
          <Input
            error={flow.registerStepOneForm.formState.errors.lastName?.message}
            label={t('auth.registerFlow.fields.lastName')}
            placeholder={t('auth.registerFlow.placeholders.lastName')}
            {...flow.registerStepOneForm.register('lastName')}
          />

          <Input
            error={flow.registerStepOneForm.formState.errors.firstName?.message}
            label={t('auth.registerFlow.fields.firstName')}
            placeholder={t('auth.registerFlow.placeholders.firstName')}
            {...flow.registerStepOneForm.register('firstName')}
          />

          <Input
            error={flow.registerStepOneForm.formState.errors.middleName?.message}
            label={t('auth.registerFlow.fields.middleName')}
            placeholder={t('auth.registerFlow.placeholders.middleName')}
            {...flow.registerStepOneForm.register('middleName')}
          />

          <Input
            error={flow.registerStepOneForm.formState.errors.company?.message}
            label={t('auth.registerFlow.fields.company')}
            placeholder={t('auth.registerFlow.placeholders.company')}
            {...flow.registerStepOneForm.register('company')}
          />

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit">{t('auth.actions.next')}</Button>
            <Button onClick={onSwitchToLogin} type="button" variant="ghost">
              {t('auth.switchToLogin')}
            </Button>
          </div>
        </form>
      ) : null}

      {/* Шаг 2: контакт и подтверждение кода. */}
      {flow.registerStep === 2 ? (
        <form className="space-y-4" onSubmit={flow.onRegisterStepTwoSubmit}>
          <Input
            error={flow.registerStepTwoForm.formState.errors.contact?.message}
            label={t('auth.fields.contactLabel')}
            placeholder={t('auth.fields.contactPlaceholder')}
            readOnly={flow.isCodeSent}
            {...flow.registerStepTwoForm.register('contact')}
          />

          {/* Поле кода и подсказка показываются только после "отправки" кода. */}
          {flow.isCodeSent ? (
            <>
              <Input
                error={flow.registerStepTwoForm.formState.errors.verificationCode?.message}
                label={t('auth.registerFlow.fields.verificationCode')}
                placeholder={t('auth.registerFlow.placeholders.verificationCode')}
                {...flow.registerStepTwoForm.register('verificationCode')}
              />

              <p className="text-sm text-slate-500">{t('auth.registerFlow.codeSentHint')}</p>
            </>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit">
              {flow.isCodeSent ? t('auth.registerFlow.actions.verifyCode') : t('auth.registerFlow.actions.sendCode')}
            </Button>

            <Button onClick={() => flow.setRegisterStep(1)} type="button" variant="outline">
              {t('auth.actions.back')}
            </Button>

            {flow.isCodeSent ? (
              <Button onClick={flow.changeContact} type="button" variant="ghost">
                {t('auth.registerFlow.actions.changeContact')}
              </Button>
            ) : null}
          </div>

          {/* Блок повторной отправки кода с таймером блокировки кнопки. */}
          {flow.isCodeSent ? (
            <div className="flex items-center gap-2 text-sm">
              <Button disabled={flow.resendInSeconds > 0} onClick={flow.resendCode} type="button" variant="ghost">
                {t('auth.registerFlow.actions.resendCode')}
              </Button>
              {flow.resendInSeconds > 0 ? (
                <span className="text-slate-500">{t('auth.registerFlow.resendTimer', { seconds: flow.resendInSeconds })}</span>
              ) : null}
            </div>
          ) : null}
        </form>
      ) : null}

      {/* Шаг 3: установка пароля и юридические согласия. */}
      {flow.registerStep === 3 ? (
        <form className="space-y-4" onSubmit={onRegisterStepThreeSubmit}>
          <Input
            error={flow.registerStepThreeForm.formState.errors.password?.message}
            label={t('auth.fields.passwordLabel')}
            placeholder={t('auth.fields.passwordPlaceholder')}
            type="password"
            {...flow.registerStepThreeForm.register('password')}
          />

          <Input
            error={flow.registerStepThreeForm.formState.errors.passwordConfirmation?.message}
            label={t('auth.registerFlow.fields.passwordConfirmation')}
            placeholder={t('auth.registerFlow.placeholders.passwordConfirmation')}
            type="password"
            {...flow.registerStepThreeForm.register('passwordConfirmation')}
          />

          <Checkbox
            checked={flow.registerStepThreeForm.watch('termsAccepted')}
            error={flow.registerStepThreeForm.formState.errors.termsAccepted?.message}
            id="register-terms"
            label={t('auth.registerFlow.termsLabel')}
            onCheckedChange={(checked) =>
              flow.registerStepThreeForm.setValue('termsAccepted', Boolean(checked), {
                shouldValidate: true,
              })
            }
          />
          <Checkbox
            checked={flow.registerStepThreeForm.watch('policyAccepted')}
            error={flow.registerStepThreeForm.formState.errors.policyAccepted?.message}
            id="register-policy"
            label={t('auth.registerFlow.policyLabel')}
            onCheckedChange={(checked) =>
              flow.registerStepThreeForm.setValue('policyAccepted', Boolean(checked), {
                shouldValidate: true,
              })
            }
          />

          {/* Ссылки на документы, которые подтверждаются чекбоксами. */}
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Button onClick={onOpenAgreement} type="button" variant="ghost">
              {t('auth.registerFlow.actions.openAgreement')}
            </Button>
            <Button onClick={onOpenPolicy} type="button" variant="ghost">
              {t('auth.registerFlow.actions.openPolicy')}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit">{t('auth.actions.register')}</Button>
            <Button onClick={() => flow.setRegisterStep(2)} type="button" variant="outline">
              {t('auth.actions.back')}
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  )
}
