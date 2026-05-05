/**
 * Card form. Asaas processes; data never touches Hook backend.
 * Stripe Elements is forbidden — use this hosted-style form OR redirect.
 */
export default function CardFormModal({
  cpf,
  opening,
  onSubmit,
  onBack,
}: {
  cpf: string;
  opening: boolean;
  onSubmit: () => void | Promise<void>;
  onBack: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-4 z-50">
      <div className="w-full max-w-md bg-background rounded-t-lg sm:rounded-lg p-6 space-y-3 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-foreground">Dados do cartão</h2>
        <p className="text-sm text-muted-foreground">Processamento pela Asaas.</p>

        <p className="text-sm">CPF: {cpf}</p>

        <div className="space-y-2 text-sm text-muted-foreground">
          [TODO Pedro: PAN / titular / vencimento / CVV / endereço de cobrança / telefone.
          Use Asaas tokenização ou redirect para hosted checkout via `checkout()` da
          usePaywallState — depende do plano `app.config.json.subscription.checkoutMethods`.]
        </div>

        <button
          onClick={() => onSubmit()}
          disabled={opening}
          className="w-full rounded-md bg-primary text-primary-foreground py-2 font-medium disabled:opacity-50"
        >
          {opening ? 'Abrindo checkout…' : 'Continuar pagamento'}
        </button>

        <button onClick={onBack} className="w-full text-sm text-muted-foreground py-2">
          Voltar
        </button>
      </div>
    </div>
  );
}
