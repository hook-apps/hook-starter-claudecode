import { usePaywallState } from '@hook-sdk/template';
import { useEffect } from 'react';

/**
 * PIX QR + copia-cola. Auto-closes when sub flips to active.
 * usePaywallState polls internally.
 */
export default function PixQrModal({ onClose }: { onClose: () => void }) {
  const { status } = usePaywallState();

  useEffect(() => {
    if (status === 'active' || status === 'trialing') onClose();
  }, [status, onClose]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-4 z-50">
      <div className="w-full max-w-md bg-background rounded-t-lg sm:rounded-lg p-6 space-y-3">
        <h2 className="text-xl font-bold text-foreground">Pague via Pix</h2>
        <p className="text-sm text-muted-foreground">Asaas — confirmação automática.</p>

        <div className="aspect-square bg-muted rounded-md flex items-center justify-center text-muted-foreground">
          [QR — provided by usePaywallState.invoiceUrl context]
        </div>

        <button className="w-full rounded-md border border-input py-2 text-sm">
          Copiar código Pix
        </button>

        <button onClick={onClose} className="w-full text-sm text-muted-foreground py-2">
          Cancelar
        </button>
      </div>
    </div>
  );
}
