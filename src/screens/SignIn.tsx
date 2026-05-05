import { useEffect } from 'react';
import { useLoginForm, useAuth } from '@hook-sdk/template';
import { toast } from 'sonner';

/**
 * Login screen — passed as `<AppRoot Login={SignIn}>` slot.
 *
 * Auth screens are SLOTS, not router routes (G35). Pre-auth navigation
 * between Login/Signup/Forgot uses the `onNavigate` prop, NOT useNavigate.
 */
export default function SignIn({
  onNavigate,
}: {
  onNavigate: (target: 'login' | 'signup' | 'forgot') => void;
}) {
  const {
    email,
    setEmail,
    emailError,
    password,
    setPassword,
    passwordError,
    submit,
    submitting,
    canSubmit,
    error,
  } = useLoginForm();
  const { user } = useAuth();

  // G32: submit() returns Promise<boolean>. Don't branch on `error` from
  // closure — it's stale at this point. Surface errors via useEffect.
  useEffect(() => {
    if (!error) return;
    if (error.code === 'invalid_credentials') {
      toast.error('Email ou senha incorretos.');
    } else if (error.code === 'rate_limited') {
      toast.error(`Muitas tentativas. Tente em ${error.retryAfter ?? 60}s.`);
    } else {
      toast.error(error.message);
    }
  }, [error]);

  // AuthGate flips automatically when user appears; navigation here is
  // belt-and-suspenders.
  useEffect(() => {
    if (user) {
      // intentionally empty — AuthGate handles the swap
    }
  }, [user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    await submit();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold text-foreground">Entrar</h1>

        <label className="block">
          <span className="block text-sm text-foreground mb-1">Email</span>
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2"
            required
          />
          {emailError && <span className="text-sm text-destructive">{emailError}</span>}
        </label>

        <label className="block">
          <span className="block text-sm text-foreground mb-1">Senha</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2"
            required
            minLength={8}
          />
          {passwordError && <span className="text-sm text-destructive">{passwordError}</span>}
        </label>

        <button
          type="submit"
          disabled={!canSubmit || submitting}
          className="w-full rounded-md bg-primary text-primary-foreground py-2 font-medium disabled:opacity-50"
        >
          {submitting ? 'Entrando…' : 'Entrar'}
        </button>

        <div className="flex justify-between text-sm">
          <button type="button" onClick={() => onNavigate('signup')} className="text-primary underline">
            Criar conta
          </button>
          <button type="button" onClick={() => onNavigate('forgot')} className="text-primary underline">
            Esqueci a senha
          </button>
        </div>
      </form>
    </div>
  );
}
