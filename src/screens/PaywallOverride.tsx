import { useState } from 'react';
import { usePaywallState } from '@hook-sdk/template';
import PaymentMethodModal from '../pages/paywall/PaymentMethodModal';
import CpfModal from '../pages/paywall/CpfModal';
import CardFormModal from '../pages/paywall/CardFormModal';
import PixQrModal from '../pages/paywall/PixQrModal';

/**
 * Paywall override — `<AppRoot Paywall={PaywallOverride}>` slot.
 *
 * Modal flow (5-file gold standard, Skill v2.3.0 paywall-translation):
 *   PaywallOverride orchestrates → PaymentMethodModal → CpfModal →
 *     CardFormModal | PixQrModal
 *
 * G116: returns null when sub is active/trialing/past_due. Don't depend on
 *       Router context here — Paywall slot renders OUTSIDE BrowserRouter.
 *
 * Asaas mention required in ≥3 of 5 paywall surfaces (regulatory).
 */

type Step = 'pick-method' | 'cpf' | 'card' | 'pix';

export default function PaywallOverride() {
  const { status, checkout, opening, error } = usePaywallState();
  const [step, setStep] = useState<Step>('pick-method');
  const [cpf, setCpf] = useState('');
  const [method, setMethod] = useState<'card' | 'pix-once' | 'pix-auto' | null>(null);

  // G116: don't render when user is allowed in
  if (status === 'active' || status === 'trialing' || status === 'past_due') {
    return null;
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto py-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">Acesse o conteúdo completo</h1>
        <p className="text-muted-foreground mb-6">Pagamento via Asaas. Cancele quando quiser.</p>
        <button
          onClick={() => setStep('pick-method')}
          className="w-full rounded-md bg-primary text-primary-foreground py-3 font-medium"
        >
          Assinar agora
        </button>
        {error && <p className="text-sm text-destructive mt-2">{error.message}</p>}
      </div>

      {step === 'pick-method' && (
        <PaymentMethodModal
          onPick={(m) => {
            setMethod(m);
            setStep('cpf');
          }}
          onClose={() => {}}
        />
      )}

      {step === 'cpf' && method && (
        <CpfModal
          method={method}
          cpf={cpf}
          setCpf={setCpf}
          onConfirm={async () => {
            if (method === 'card') {
              setStep('card');
            } else {
              await checkout({ cpf, cycle: 'MONTHLY', method });
              setStep('pix');
            }
          }}
          onBack={() => setStep('pick-method')}
        />
      )}

      {step === 'card' && (
        <CardFormModal
          cpf={cpf}
          opening={opening}
          onSubmit={async () => {
            await checkout({ cpf, cycle: 'MONTHLY', method: 'card' });
          }}
          onBack={() => setStep('cpf')}
        />
      )}

      {step === 'pix' && <PixQrModal onClose={() => setStep('pick-method')} />}
    </div>
  );
}
