import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { signIn, signOut, sendPasswordReset, updatePassword } from '../lib/auth';

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function LoginPage({ onLogin }: { onLogin: () => void }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [forgot, setForgot] = useState(false);

  async function submitSignIn() {
    setPending(true);
    setError('');
    setNotice('');

    try {
      await signIn(email.trim(), password);
      onLogin();
      navigate('/', { replace: true });
    } catch (signInError) {
      setPassword('');
      setError(messageOf(signInError, 'Não foi possível entrar. Tente de novo.'));
    } finally {
      setPending(false);
    }
  }

  async function submitForgot() {
    setPending(true);
    setError('');
    setNotice('');

    try {
      await sendPasswordReset(email.trim());
      setNotice('Se este e-mail tiver conta, o link para criar uma senha nova chega em instantes.');
    } catch (resetError) {
      setError(messageOf(resetError, 'Não foi possível enviar o link. Tente de novo.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-center gap-6 p-4" style={{ backgroundColor: 'var(--color-bg)' }}>
      <section className="login-brand">
        <h2>Vitrine Local</h2>
        <p>O próximo capítulo de um negócio começa com uma boa vitrine.</p>
        <ul>
          <li>Modelos responsivos com identidade própria</li>
          <li>Conteúdo comercial sob seu controle</li>
          <li>Revisão antes de cada publicação</li>
        </ul>
      </section>
      <Card className="w-full max-w-sm animate-scaleIn">
        <CardContent className="pt-6 pb-6 px-6">
          <div className="text-center mb-6">
            <h1 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
              Vitrine Local
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
              {forgot ? 'Recuperar a senha' : 'Acesse com sua conta'}
            </p>
          </div>

          {forgot ? (
            <form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                void submitForgot();
              }}
            >
              <Input
                label="E-mail"
                type="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={pending}
                required
              />
              <Button type="submit" size="lg" className="w-full" disabled={pending || !email.trim()}>
                {pending ? 'Aguarde...' : 'Enviar link de recuperação'}
              </Button>
              <button
                type="button"
                className="text-sm cursor-pointer hover:underline disabled:opacity-50"
                style={{ color: 'var(--color-text-secondary)' }}
                onClick={() => {
                  setForgot(false);
                  setError('');
                  setNotice('');
                }}
                disabled={pending}
              >
                Voltar para a entrada
              </button>
            </form>
          ) : (
            <form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                void submitSignIn();
              }}
            >
              <Input
                label="E-mail"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={pending}
                required
              />
              <Input
                label="Senha"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={pending}
                required
              />
              <Button type="submit" size="lg" className="w-full" disabled={pending || !email.trim() || !password}>
                {pending ? 'Aguarde...' : 'Entrar'}
              </Button>
              <button
                type="button"
                className="text-sm cursor-pointer hover:underline disabled:opacity-50"
                style={{ color: 'var(--color-text-secondary)' }}
                onClick={() => {
                  setForgot(true);
                  setError('');
                  setNotice('');
                }}
                disabled={pending}
              >
                Esqueci minha senha
              </button>
            </form>
          )}

          {notice && (
            <p className="text-sm text-center mt-4" style={{ color: 'var(--color-text-secondary)' }}>{notice}</p>
          )}
          {error && (
            <p className="text-sm text-center mt-4 animate-fadeIn" style={{ color: 'var(--color-danger)' }}>{error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Rota pública: o link do e-mail de recuperação abre /reset-password com a sessão
// de recuperação. A senha nova é salva e a sessão é encerrada para entrar de novo.
export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (newPassword !== confirmation) {
      setError('As senhas não são iguais.');
      return;
    }
    if (newPassword.length < 6) {
      setError('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    setPending(true);
    setError('');

    try {
      await updatePassword(newPassword);
      await signOut();
      setDone(true);
    } catch (resetError) {
      setNewPassword('');
      setConfirmation('');
      setError(messageOf(resetError, 'Não foi possível salvar a senha. Tente de novo.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Card className="w-full max-w-sm animate-scaleIn">
        <CardContent className="pt-8 pb-6 px-6">
          <div className="text-center mb-6">
            <h1 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
              Criar senha nova
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
              {done ? 'Senha alterada. Entre com a senha nova.' : 'Escolha a senha nova da sua conta.'}
            </p>
          </div>

          {done ? (
            <Button size="lg" className="w-full" onClick={() => navigate('/login', { replace: true })}>
              Ir para a entrada
            </Button>
          ) : (
            <form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                void submit();
              }}
            >
              <Input
                label="Senha nova"
                type="password"
                autoComplete="new-password"
                autoFocus
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                disabled={pending}
                required
              />
              <Input
                label="Confirme a senha nova"
                type="password"
                autoComplete="new-password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                disabled={pending}
                required
              />
              <Button type="submit" size="lg" className="w-full" disabled={pending || !newPassword || !confirmation}>
                {pending ? 'Aguarde...' : 'Salvar senha'}
              </Button>
            </form>
          )}

          {error && (
            <p className="text-sm text-center mt-4 animate-fadeIn" style={{ color: 'var(--color-danger)' }}>{error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
