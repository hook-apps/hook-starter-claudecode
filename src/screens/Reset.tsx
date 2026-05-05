import { useResetForm } from '@hook-sdk/template';

/**
 * Reset screen — `<AppRoot Reset={Reset}>` slot.
 *
 * Token comes from `?token=` (config.deepLinks.passwordReset). G25: the
 * URL must be cleaned after success — useResetForm handles that internally
 * once the new password is set.
 */
export default function Reset({
  onNavigate,
}: {
  onNavigate: (target: 'login' | 'signup' | 'forgot') => void;
}) {
  const { password, setPassword, passwordError, submit, submitting, canSubmit, done, error } = useResetForm();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    await submit();
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-sm text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">Senha atualizada!</h1>
          <button onClick={() => onNavigate('login')} className="text-primary underline">
            Entrar com a nova senha
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold text-foreground">Nova senha</h1>

        <label className="block">
          <span className="block text-sm text-foreground mb-1">Senha nova (mín. 8)</span>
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

        {error && <p className="text-sm text-destructive">{error.message}</p>}

        <button
          type="submit"
          disabled={!canSubmit || submitting}
          className="w-full rounded-md bg-primary text-primary-foreground py-2 font-medium disabled:opacity-50"
        >
          {submitting ? 'Atualizando…' : 'Atualizar senha'}
        </button>
      </form>
    </div>
  );
}
