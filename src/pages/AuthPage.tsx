import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { loginThunk, logoutThunk, setAuthMode } from '@/app/store/slices/authSlice'
import { AuthLegalModal } from '@/pages/auth/components/AuthLegalModal'
import { AuthLoginForm } from '@/pages/auth/components/AuthLoginForm'
import { AuthRegisterFlow } from '@/pages/auth/components/AuthRegisterFlow'
import { AuthSummaryCard } from '@/pages/auth/components/AuthSummaryCard'
import { useRegisterFlow } from '@/pages/auth/hooks/useRegisterFlow'
import { buildLoginPayload, createLoginFormSchema, type LegalDocument, type LoginFormValues } from '@/pages/auth/lib/authForm'
import { useTranslate } from '@/shared/i18n/useTranslate'
import { Button } from '@/shared/ui/Button'

/*
Карточка: AuthPage
Что делает: связывает auth-состояние RTK, login-form и registration-flow в единый экран авторизации.
Почему так: page выступает оркестратором, а подробная UI/flow-логика вынесена в компоненты и hook.
Где используется: /Users/artem.kalinin2503/Desktop/metering-devices/src/app/router/AppRouter.tsx
*/
export function AuthPage() {
  const dispatch = useAppDispatch()
  const { accessToken, error: authError, mode, status } = useAppSelector((state) => state.auth)
  const { t } = useTranslate()

  const [legalDocument, setLegalDocument] = useState<LegalDocument>(null)
  const [registerSuccessMessage, setRegisterSuccessMessage] = useState<string | null>(null)

  const loginSchema = useMemo(() => createLoginFormSchema(t), [t])
  const loginForm = useForm<LoginFormValues>({
    defaultValues: {
      contact: '',
      password: '',
    },
    resolver: zodResolver(loginSchema),
  })

  const registerFlow = useRegisterFlow(t)

  function switchAuthMode(nextMode: 'login' | 'register') {
    dispatch(setAuthMode(nextMode))

    if (nextMode === 'register') {
      setRegisterSuccessMessage(null)
      return
    }

    registerFlow.resetRegisterFlow()
  }

  const onLoginSubmit = loginForm.handleSubmit(async (values) => {
    await dispatch(loginThunk(buildLoginPayload(values.contact, values.password)))
  })

  const onRegisterStepThreeSubmit = registerFlow.registerStepThreeForm.handleSubmit(() => {
    setRegisterSuccessMessage(t('auth.registerFlow.success'))
    loginForm.setValue('contact', registerFlow.registerStepTwoForm.getValues('contact'))
    loginForm.setValue('password', '')
    switchAuthMode('login')
  })

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.section
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          initial={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-700">{t('auth.caption')}</p>
              <h1 className="mt-1 text-2xl font-semibold text-slate-900">
                {mode === 'login' ? t('auth.title.login') : t('auth.title.register')}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {mode === 'login' ? t('auth.loginFlow.subtitle') : t('auth.registerFlow.subtitle')}
              </p>
            </div>

            <Button
              onClick={() => switchAuthMode(mode === 'login' ? 'register' : 'login')}
              size="sm"
              variant="outline"
            >
              {mode === 'login' ? t('auth.switchToRegister') : t('auth.switchToLogin')}
            </Button>
          </div>

          {mode === 'login' ? (
            <AuthLoginForm
              accessToken={accessToken}
              authError={authError}
              form={loginForm}
              onLogout={() => void dispatch(logoutThunk())}
              onOpenAgreement={() => setLegalDocument('agreement')}
              onSubmit={onLoginSubmit}
              registerSuccessMessage={registerSuccessMessage}
              status={status}
              t={t}
            />
          ) : null}

          {mode === 'register' ? (
            <AuthRegisterFlow
              flow={registerFlow}
              onOpenAgreement={() => setLegalDocument('agreement')}
              onOpenPolicy={() => setLegalDocument('policy')}
              onRegisterStepThreeSubmit={onRegisterStepThreeSubmit}
              onSwitchToLogin={() => switchAuthMode('login')}
              t={t}
            />
          ) : null}
        </motion.section>

        <AuthSummaryCard t={t} />
      </div>

      <AuthLegalModal legalDocument={legalDocument} onOpenChange={setLegalDocument} t={t} />
    </>
  )
}
