type Method = 'card' | 'pix-once' | 'pix-auto';

/**
 * G36: CPF is REQUIRED before any checkout call (Asaas creates customer
 * with cpfCnpj). Validation = length only (11 digits stripped).
 */
export default function CpfModal({
  method,
  cpf,
  setCpf,
  onConfirm,
  onBack,
}: {
  method: Method;
  cpf: string;
  setCpf: (s: string) => void;
  onConfirm: () => void | Promise<void>;
  onBack: () => void;
}) {
  const digitsOnly = cpf.replace(/\D/g, '');
  const valid = digitsOnly.length === 11;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-4 z-50">
      <div className="w-full max-w-md bg-background rounded-t-lg sm:rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-bold text-foreground">CPF</h2>
        <p className="text-sm text-muted-foreground">
          Pagamento via Asaas. Dados criptografados HTTPS.
        </p>

        <input
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          placeholder="000.000.000-00"
          value={cpf}
          onChange={(e) => setCpf(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2"
        />

        <button
          onClick={() => {
            if (valid) onConfirm();
          }}
          disabled={!valid}
          className="w-full rounded-md bg-primary text-primary-foreground py-2 font-medium disabled:opacity-50"
        >
          Continuar para {method === 'card' ? 'cartão' : 'Pix'}
        </button>

        <button onClick={onBack} className="w-full text-sm text-muted-foreground py-2">
          Voltar
        </button>
      </div>
    </div>
  );
}
