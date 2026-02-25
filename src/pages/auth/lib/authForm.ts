import type { TFunction } from 'i18next'
import { z } from 'zod'

// Шаги мастера регистрации.
export type RegisterStep = 1 | 2 | 3

// Тип юридического документа для модального окна.
export type LegalDocument = 'agreement' | 'policy' | null

// Задержка перед повторной отправкой кода.
export const RESEND_TIMEOUT_SECONDS = 60

// Нормализует логин и формирует payload под backend (email или phone).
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

// Валидирует поле контакта: email или телефон в международном формате.
export function createContactSchema(t: TFunction) {
  return z
    .string()
    .min(1, t('auth.validation.contactRequired'))
    .refine((value) => /@/.test(value) || /^\+?\d{11,15}$/.test(value.replace(/\s+/g, '')), {
      message: t('auth.validation.contactInvalid'),
    })
}

// Валидирует пароль по минимальной длине и допустимым символам.
export function createPasswordSchema(t: TFunction) {
  return z
    .string()
    .min(8, t('auth.validation.passwordMin'))
    .regex(/^[A-Za-z0-9!@#$%^&*()_\-=+.]+$/, t('auth.validation.passwordPattern'))
}

// Схема формы логина.
export function createLoginFormSchema(t: TFunction) {
  return z.object({
    contact: createContactSchema(t),
    password: createPasswordSchema(t),
  })
}

// Схема шага 1 регистрации: ФИО и компания.
export function createRegisterStepOneSchema(t: TFunction) {
  return z.object({
    company: z.string().trim().optional(),
    firstName: z.string().trim().min(1, t('auth.validation.firstNameRequired')),
    lastName: z.string().trim().min(1, t('auth.validation.lastNameRequired')),
    middleName: z.string().trim().optional(),
  })
}

// Схема шага 2 регистрации: контакт и код подтверждения.
export function createRegisterStepTwoSchema(t: TFunction) {
  return z.object({
    contact: createContactSchema(t),
    verificationCode: z.string().trim().optional(),
  })
}

// Схема шага 3 регистрации: пароль и обязательные согласия.
export function createRegisterStepThreeSchema(t: TFunction) {
  return z
    .object({
      password: createPasswordSchema(t),
      passwordConfirmation: z.string().min(1, t('auth.validation.passwordConfirmationRequired')),
      policyAccepted: z.boolean(),
      termsAccepted: z.boolean(),
    })
    .superRefine((values, context) => {
      // Проверка совпадения пароля и подтверждения.
      if (values.password !== values.passwordConfirmation) {
        context.addIssue({
          code: 'custom',
          message: t('auth.validation.passwordMismatch'),
          path: ['passwordConfirmation'],
        })
      }

      // Согласие с условиями обязательно.
      if (!values.termsAccepted) {
        context.addIssue({
          code: 'custom',
          message: t('auth.validation.termsRequired'),
          path: ['termsAccepted'],
        })
      }

      // Согласие с политикой обязательно.
      if (!values.policyAccepted) {
        context.addIssue({
          code: 'custom',
          message: t('auth.validation.policyRequired'),
          path: ['policyAccepted'],
        })
      }
    })
}

// Типы значений форм, выведенные из zod-схем.
export type LoginFormValues = z.infer<ReturnType<typeof createLoginFormSchema>>
export type RegisterStepOneValues = z.infer<ReturnType<typeof createRegisterStepOneSchema>>
export type RegisterStepTwoValues = z.infer<ReturnType<typeof createRegisterStepTwoSchema>>
export type RegisterStepThreeValues = z.infer<ReturnType<typeof createRegisterStepThreeSchema>>
