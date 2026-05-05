import { useAuth } from '@hook-sdk/template';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 space-y-4">
      <h1 className="text-3xl font-bold text-foreground">Bem-vindo, {user?.email ?? 'usuário'}</h1>
      <p className="text-muted-foreground text-center max-w-md">
        Esse é o stub Home do starter. Substitua por screens reais do produto em <code>src/screens/</code>.
      </p>
    </div>
  );
}
