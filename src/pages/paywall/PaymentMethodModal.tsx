type Method = 'card' | 'pix-once' | 'pix-auto';

export default function PaymentMethodModal({
  onPick,
  onClose,
}: {
  onPick: (method: Method) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-4 z-50">
      <div className="w-full max-w-md bg-background rounded-t-lg sm:rounded-lg p-6 space-y-3">
        <h2 className="text-xl font-bold text-foreground">Escolhe o pagamento</h2>
        <p className="text-sm text-muted-foreground">Pagamento seguro processado pela Asaas.</p>

        <button
          onClick={() => onPick('card')}
          className="w-full text-left rounded-md border border-input p-4 hover:bg-accent"
        >
          <div className="font-medium text-foreground">Cartão (recomendado)</div>
          <div className="text-sm text-muted-foreground">Renova automaticamente.</div>
        </button>

        <button
          onClick={() => onPick('pix-once')}
          className="w-full text-left rounded-md border border-input p-4 hover:bg-accent"
        >
          <div className="font-medium text-foreground">Pix</div>
          <div className="text-sm text-muted-foreground">Pagamento manual a cada ciclo.</div>
        </button>

        <button onClick={onClose} className="w-full text-sm text-muted-foreground py-2">
          Cancelar
        </button>
      </div>
    </div>
  );
}
