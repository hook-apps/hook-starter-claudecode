import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

/**
 * Post-auth query-param handler.
 *
 * G37: pre-auth URLs (/signup, /login, /forgot) linger after AuthGate
 *      swaps. AppShell mounts those as redirect routes (see App.tsx).
 *
 * G38: backend hands off state via `?verified=1` (email confirmation
 *      landed) and `?paymentReturn=1` (Asaas hosted-checkout return).
 *      This component surfaces the toast and cleans the URL.
 *
 * Mounted ONCE inside AppShell's BrowserRouter.
 */
export default function PostAuthEffects() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    const verified = params.get('verified') === '1';
    const paymentReturn = params.get('paymentReturn') === '1';
    if (!verified && !paymentReturn) return;
    ranRef.current = true;

    if (verified) {
      toast.success('E-mail confirmado!', {
        description: 'Tua conta tá ativa.',
      });
    }
    if (paymentReturn) {
      toast.success('Recebemos teu pagamento!', {
        description: 'Liberando tudo…',
      });
    }
    nav('/', { replace: true });
  }, [params, nav]);

  return null;
}
