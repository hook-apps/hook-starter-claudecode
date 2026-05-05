import { useForgotForm } from '@hook-sdk/template';

export default function Forgot({
  onNavigate,
}: {
  onNavigate: (target: 'login' | 'signup' | 'forgot') => void;
}) {
  const { email, setEmail, emailError, submit, submitting, canSubmit, sent, error } = useForgotForm();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    await submit();
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-sm text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">Verifica teu email</h1>
          <p className="text-muted-foreground">
            Se a conta existir, mandamos um link pra resetar a senha.
          </p>
          <button onClick={() => onNavigate('login')} className="text-primary underline">
            Voltar pro login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold text-foreground">Recuperar senha</h1>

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

        {error && <p className="text-sm text-destructive">{error.message}</p>}

        <button
          type="submit"
          disabled={!canSubmit || submitting}
          className="w-full rounded-md bg-primary text-primary-foreground py-2 font-medium disabled:opacity-50"
        >
          {submitting ? 'Enviando…' : 'Enviar link'}
        </button>

        <button type="button" onClick={() => onNavigate('login')} className="w-full text-sm text-primary underline">
          Voltar pro login
        </button>
      </form>
    </div>
  );
}
