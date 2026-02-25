import type { TFunction } from 'i18next'

import type { LegalDocument } from '@/pages/auth/lib/authForm'
import { Modal } from '@/shared/ui/Modal'

interface AuthLegalModalProps {
  legalDocument: LegalDocument
  onOpenChange: (document: LegalDocument) => void
  t: TFunction
}

export function AuthLegalModal({ legalDocument, onOpenChange, t }: AuthLegalModalProps) {
  const isPolicy = legalDocument === 'policy'

  return (
    <Modal
      description={isPolicy ? t('auth.policyModal.description') : t('auth.agreementModal.description')}
      onOpenChange={(open) => {
        if (!open) {
          onOpenChange(null)
        }
      }}
      open={legalDocument !== null}
      title={isPolicy ? t('auth.policyModal.title') : t('auth.agreementModal.title')}
    >
      <p>{isPolicy ? t('auth.policyModal.body') : t('auth.agreementModal.body')}</p>
    </Modal>
  )
}
