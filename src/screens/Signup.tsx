import { useEffect } from 'react';
import { useSignupForm } from '@hook-sdk/template';
import { toast } from 'sonner';

/**
 * Signup screen — passed as `<AppRoot Signup={Signup}>` slot.
 *
 * Wizards / multi-step onboarding live INSIDE this screen (not as URL
 * routes). At the end of the wizard, call `submit()` from useSignupForm.
 * Buffer pre-auth wizard data with `usePersistedState` (G24/G67) and flush
 * it from AppShell post-signup, NOT from inside this screen (which
 * unmounts at AuthGate flip).
 */
export default function Signup({
  onNavigate,
}: {
  onNavigate: (target: 'login' | 'signup' | 'forgot') => void;
}) {
  const {
    name,
    setName,
    nameError,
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
  } = useSignupForm();

  useEffect(() => {
    if (!error) return;
    const msg = (error.message ?? '').toLowerCase();
    if (msg.includes('already') || msg.includes('exists') || msg.includes('registered')) {
      toast.error('Esse e-mail já tem conta', {
        description: 'Tente entrar em vez de criar.',
        action: { label: 'Entrar', onClick: () => onNavigate('login') },
      });
    } else if (error.code === 'rate_limited') {
      toast.error('Muitas tentativas. Aguarde um pouco.');
    } else {
      toast.error('Não consegui criar sua conta', { description: error.message });
    }
  }, [error, onNavigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    const ok = await submit();
    if (ok) {
      // Honest copy — backend signup is anti-enum (200 even for existing
      // email); we don't lie that "account created" until verify lands.
      toast.success('Quase lá!', {
        description: 'Verifica teu e-mail pra confirmar a conta.',
      });
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold text-foreground">Criar conta</h1>

        <label className="block">
          <span className="block text-sm text-foreground mb-1">Nome</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2"
            required
          />
          {nameError && <span className="text-sm text-destructive">{nameError}</span>}
        </label>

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
          <span className="block text-sm text-foreground mb-1">Senha (mín. 8 caracteres)</span>
          <input
            type="password"
            autoComplete="new-password"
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
          {submitting ? 'Criando…' : 'Criar conta'}
        </button>

        <button type="button" onClick={() => onNavigate('login')} className="w-full text-sm text-primary underline">
          Já tenho conta
        </button>
      </form>
    </div>
  );
}
