import type { TFunction } from 'i18next'
import { z } from 'zod'

export type RegisterStep = 1 | 2 | 3
export type LegalDocument = 'agreement' | 'policy' | null

// Таймаут повторной отправки кода подтверждения (по ТЗ — 1 минута).
export const RESEND_TIMEOUT_SECONDS = 60

/*
Карточка: buildLoginPayload
Что делает: нормализует введённый контакт и формирует payload для login API (email или phone).
Почему так: backend ожидает разные поля для разных типов логина, а UI даёт одно поле ввода.
Где используется: /Users/artem.kalinin2503/Desktop/metering-devices/src/pages/AuthPage.tsx
*/
export function buildLoginPayload(contact: string, password: string) {
  const normalizedContact = contact.trim()

  if (normalizedContact.includes('@')) {
    return {
      email: normalizedContact.toLowerCase(),
      password,
    }
  }

  const digits = normalizedContact.replace(/\D/g, '')
  const phone =
    digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'))
      ? `+7${digits.slice(1)}`
      : `+${digits}`

  return {
    password,
    phone,
  }
}

export function createContactSchema(t: TFunction) {
  return z
    .string()
    .min(1, t('auth.validation.contactRequired'))
    .refine((value) => /@/.test(value) || /^\+?\d{11,15}$/.test(value.replace(/\s+/g, '')), {
      message: t('auth.validation.contactInvalid'),
    })
}

export function createPasswordSchema(t: TFunction) {
  return z
    .string()
    .min(8, t('auth.validation.passwordMin'))
    .regex(/^[A-Za-z0-9!@#$%^&*()_\-=+.]+$/, t('auth.validation.passwordPattern'))
}

export function createLoginFormSchema(t: TFunction) {
  return z.object({
    contact: createContactSchema(t),
    password: createPasswordSchema(t),
  })
}

export function createRegisterStepOneSchema(t: TFunction) {
  return z.object({
    company: z.string().trim().optional(),
    firstName: z.string().trim().min(1, t('auth.validation.firstNameRequired')),
    lastName: z.string().trim().min(1, t('auth.validation.lastNameRequired')),
    middleName: z.string().trim().optional(),
  })
}

export function createRegisterStepTwoSchema(t: TFunction) {
  return z.object({
    contact: createContactSchema(t),
    verificationCode: z.string().trim().optional(),
  })
}

export function createRegisterStepThreeSchema(t: TFunction) {
  return z
    .object({
      password: createPasswordSchema(t),
      passwordConfirmation: z.string().min(1, t('auth.validation.passwordConfirmationRequired')),
      policyAccepted: z.boolean(),
      termsAccepted: z.boolean(),
    })
    .superRefine((values, context) => {
      if (values.password !== values.passwordConfirmation) {
        context.addIssue({
          code: 'custom',
          message: t('auth.validation.passwordMismatch'),
          path: ['passwordConfirmation'],
        })
      }

      if (!values.termsAccepted) {
        context.addIssue({
          code: 'custom',
          message: t('auth.validation.termsRequired'),
          path: ['termsAccepted'],
        })
      }

      if (!values.policyAccepted) {
        context.addIssue({
          code: 'custom',
          message: t('auth.validation.policyRequired'),
          path: ['policyAccepted'],
        })
      }
    })
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginFormSchema>>
export type RegisterStepOneValues = z.infer<ReturnType<typeof createRegisterStepOneSchema>>
export type RegisterStepTwoValues = z.infer<ReturnType<typeof createRegisterStepTwoSchema>>
export type RegisterStepThreeValues = z.infer<ReturnType<typeof createRegisterStepThreeSchema>>
