import { useActor } from './hooks/useActor';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle2, XCircle, Loader2, LogIn, LogOut } from 'lucide-react';
import { usePing } from './hooks/useQueries';
import { ErrorBoundary } from './components/ErrorBoundary';

function AppContent() {
  const { identity, login, clear, loginStatus, isLoggingIn } = useInternetIdentity();
  const { actor, isFetching: isActorFetching } = useActor();
  const { data: pingResult, isLoading: isPinging, error: pingError } = usePing();

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Sistema de Gestão</h1>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Button onClick={clear} variant="outline" disabled={isLoggingIn}>
                <LogOut className="mr-2 h-4 w-4" />
                Sair
              </Button>
            ) : (
              <Button onClick={login} disabled={isLoggingIn}>
                {isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Conectando...
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Entrar
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 flex-1">
        <div className="max-w-2xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status do Sistema</CardTitle>
              <CardDescription>
                Verificação de conectividade com o backend
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-semibold text-sm text-muted-foreground">Autenticação</h3>
                {loginStatus === 'initializing' ? (
                  <Alert>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <AlertTitle>Inicializando...</AlertTitle>
                    <AlertDescription>
                      Carregando identidade armazenada
                    </AlertDescription>
                  </Alert>
                ) : isAuthenticated ? (
                  <Alert>
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertTitle>Autenticado</AlertTitle>
                    <AlertDescription>
                      Principal: {identity.getPrincipal().toString().slice(0, 20)}...
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert>
                    <AlertTitle>Não autenticado</AlertTitle>
                    <AlertDescription>
                      Usando identidade anônima
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-sm text-muted-foreground">Conexão Backend</h3>
                {isActorFetching || isPinging ? (
                  <Alert>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <AlertTitle>Verificando...</AlertTitle>
                    <AlertDescription>
                      Testando conexão com o canister
                    </AlertDescription>
                  </Alert>
                ) : pingError ? (
                  <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertTitle>Erro de Conexão</AlertTitle>
                    <AlertDescription>
                      {pingError instanceof Error ? pingError.message : 'Falha ao conectar com o backend'}
                    </AlertDescription>
                  </Alert>
                ) : pingResult ? (
                  <Alert>
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertTitle>Conectado</AlertTitle>
                    <AlertDescription>
                      Backend respondendo corretamente
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert>
                    <AlertTitle>Aguardando</AlertTitle>
                    <AlertDescription>
                      Inicializando conexão...
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bem-vindo</CardTitle>
              <CardDescription>
                Sistema de Gestão de Assistência Técnica
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                O sistema está pronto para uso. Faça login para acessar todas as funcionalidades.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-t border-border py-6 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} • Built with love using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== 'undefined' ? window.location.hostname : 'unknown-app'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

export default App;
