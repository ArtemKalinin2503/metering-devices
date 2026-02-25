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

export function useRegisterFlow(t: TFunction): UseRegisterFlowResult {
  const [registerStep, setRegisterStep] = useState<RegisterStep>(1)

  // Флаг "код уже отправлен": переключает UI на поле ввода кода.
  const [isCodeSent, setIsCodeSent] = useState(false)

  // Таймер до повторной отправки кода.
  const [resendInSeconds, setResendInSeconds] = useState(0)

  // Схемы валидации
  const registerStepOneSchema = useMemo(() => createRegisterStepOneSchema(t), [t])
  const registerStepTwoSchema = useMemo(() => createRegisterStepTwoSchema(t), [t])
  const registerStepThreeSchema = useMemo(() => createRegisterStepThreeSchema(t), [t])

  // Форма шага 1: персональные данные.
  const registerStepOneForm = useForm<RegisterStepOneValues>({
    defaultValues: {
      company: '',
      firstName: '',
      lastName: '',
      middleName: '',
    },
    resolver: zodResolver(registerStepOneSchema),
  })

  // Форма шага 2: контакт и код подтверждения.
  const registerStepTwoForm = useForm<RegisterStepTwoValues>({
    defaultValues: {
      contact: '',
      verificationCode: '',
    },
    resolver: zodResolver(registerStepTwoSchema),
  })

  // Форма шага 3: пароль и подтверждение юридических чекбоксов.
  const registerStepThreeForm = useForm<RegisterStepThreeValues>({
    defaultValues: {
      password: '',
      passwordConfirmation: '',
      policyAccepted: false,
      termsAccepted: false,
    },
    resolver: zodResolver(registerStepThreeSchema),
  })

  // Обратный отсчёт кнопки "Отправить код снова".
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

  // Полностью сбрасывает мастер регистрации и значения всех форм.
  function resetRegisterFlow() {
    setRegisterStep(1)
    setIsCodeSent(false)
    setResendInSeconds(0)
    registerStepOneForm.reset()
    registerStepTwoForm.reset()
    registerStepThreeForm.reset()
  }

  // После валидного шага 1 переводит пользователя на шаг ввода контакта/кода.
  const onRegisterStepOneSubmit = registerStepOneForm.handleSubmit(() => {
    setRegisterStep(2)
  })

  // Шаг 2: сначала "отправка кода", затем локальная проверка формата кода и переход на шаг 3.
  const onRegisterStepTwoSubmit = registerStepTwoForm.handleSubmit((values) => {
    if (!isCodeSent) {
      setIsCodeSent(true)
      setResendInSeconds(RESEND_TIMEOUT_SECONDS)
      return
    }

    // Проверяем, что код подтверждения состоит ровно из 6 цифр (возможно будет проверяться как-то иначе)
    if (!/^\d{6}$/.test(values.verificationCode ?? '')) {
      registerStepTwoForm.setError('verificationCode', {
        message: t('auth.validation.codeInvalid'),
      })
      return
    }

    setRegisterStep(3)
  })

  // Перезапускает таймер повторной отправки, если блокировка уже снята.
  function resendCode() {
    if (resendInSeconds > 0) {
      return
    }

    setResendInSeconds(RESEND_TIMEOUT_SECONDS)
  }

  // Даёт изменить контакт: очищает код и ошибки валидации кода.
  function changeContact() {
    setIsCodeSent(false)
    setResendInSeconds(0)
    registerStepTwoForm.setValue('verificationCode', '')
    registerStepTwoForm.clearErrors('verificationCode')
  }

  // Локализованный заголовок текущего шага.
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
