import { zodResolver } from '@hookform/resolvers/zod'
import type { TFunction } from 'i18next'
import { useEffect, useMemo, useState } from 'react'
import type { BaseSyntheticEvent } from 'react'
import { useForm, type UseFormReturn } from 'react-hook-form'

import {
  RESEND_TIMEOUT_SECONDS,
  createRegisterStepOneSchema,
  createRegisterStepThreeSchema,
  createRegisterStepTwoSchema,
  type RegisterStep,
  type RegisterStepOneValues,
  type RegisterStepThreeValues,
  type RegisterStepTwoValues,
} from '@/pages/auth/lib/authForm'

type FormSubmitHandler = (event?: BaseSyntheticEvent) => Promise<void>

export interface UseRegisterFlowResult {
  changeContact: () => void
  isCodeSent: boolean
  onRegisterStepOneSubmit: FormSubmitHandler
  onRegisterStepTwoSubmit: FormSubmitHandler
  registerStep: RegisterStep
  registerStepOneForm: UseFormReturn<RegisterStepOneValues>
  registerStepThreeForm: UseFormReturn<RegisterStepThreeValues>
  registerStepTitle: string
  registerStepTwoForm: UseFormReturn<RegisterStepTwoValues>
  resendCode: () => void
  resendInSeconds: number
  resetRegisterFlow: () => void
  setRegisterStep: (step: RegisterStep) => void
}

/*
Карточка: useRegisterFlow
Что делает: инкапсулирует state-машину шагов регистрации, формы RHF и таймер повторной отправки кода.
Почему так: переносим сложную локальную логику из страницы в отдельный hook для читаемости и переиспользования.
Где используется: /Users/artem.kalinin2503/Desktop/metering-devices/src/pages/AuthPage.tsx
*/
export function useRegisterFlow(t: TFunction): UseRegisterFlowResult {
  const [registerStep, setRegisterStep] = useState<RegisterStep>(1)
  const [isCodeSent, setIsCodeSent] = useState(false)
  const [resendInSeconds, setResendInSeconds] = useState(0)

  const registerStepOneSchema = useMemo(() => createRegisterStepOneSchema(t), [t])
  const registerStepTwoSchema = useMemo(() => createRegisterStepTwoSchema(t), [t])
  const registerStepThreeSchema = useMemo(() => createRegisterStepThreeSchema(t), [t])

  const registerStepOneForm = useForm<RegisterStepOneValues>({
    defaultValues: {
      company: '',
      firstName: '',
      lastName: '',
      middleName: '',
    },
    resolver: zodResolver(registerStepOneSchema),
  })

  const registerStepTwoForm = useForm<RegisterStepTwoValues>({
    defaultValues: {
      contact: '',
      verificationCode: '',
    },
    resolver: zodResolver(registerStepTwoSchema),
  })

  const registerStepThreeForm = useForm<RegisterStepThreeValues>({
    defaultValues: {
      password: '',
      passwordConfirmation: '',
      policyAccepted: false,
      termsAccepted: false,
    },
    resolver: zodResolver(registerStepThreeSchema),
  })

  useEffect(() => {
    if (resendInSeconds <= 0) {
      return
    }

    const timeout = window.setTimeout(() => {
      setResendInSeconds((previous) => previous - 1)
    }, 1000)

    return () => {
      window.clearTimeout(timeout)
    }
  }, [resendInSeconds])

  function resetRegisterFlow() {
    setRegisterStep(1)
    setIsCodeSent(false)
    setResendInSeconds(0)
    registerStepOneForm.reset()
    registerStepTwoForm.reset()
    registerStepThreeForm.reset()
  }

  const onRegisterStepOneSubmit = registerStepOneForm.handleSubmit(() => {
    setRegisterStep(2)
  })

  const onRegisterStepTwoSubmit = registerStepTwoForm.handleSubmit((values) => {
    if (!isCodeSent) {
      setIsCodeSent(true)
      setResendInSeconds(RESEND_TIMEOUT_SECONDS)
      return
    }

    if (!/^\d{6}$/.test(values.verificationCode ?? '')) {
      registerStepTwoForm.setError('verificationCode', {
        message: t('auth.validation.codeInvalid'),
      })
      return
    }

    setRegisterStep(3)
  })

  function resendCode() {
    if (resendInSeconds > 0) {
      return
    }

    setResendInSeconds(RESEND_TIMEOUT_SECONDS)
  }

  function changeContact() {
    setIsCodeSent(false)
    setResendInSeconds(0)
    registerStepTwoForm.setValue('verificationCode', '')
    registerStepTwoForm.clearErrors('verificationCode')
  }

  const registerStepTitle = t(`auth.registerFlow.stepTitle${registerStep}`)

  return {
    changeContact,
    isCodeSent,
    onRegisterStepOneSubmit,
    onRegisterStepTwoSubmit,
    registerStep,
    registerStepOneForm,
    registerStepThreeForm,
    registerStepTitle,
    registerStepTwoForm,
    resendCode,
    resendInSeconds,
    resetRegisterFlow,
    setRegisterStep,
  }
}
