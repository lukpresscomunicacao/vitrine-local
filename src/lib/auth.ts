import { supabase } from './supabase';

const messages: Record<string, string> = {
  'Invalid login credentials': 'E-mail ou senha incorretos.',
  'Email not confirmed': 'Confirme seu e-mail antes de entrar.',
  'User not found': 'E-mail ou senha incorretos.',
  'Password should be at least 6 characters': 'A senha precisa ter pelo menos 6 caracteres.',
  'New password should be different from the old password': 'A senha nova precisa ser diferente da atual.',
  'For security purposes, you can only request this after': 'Muitas tentativas. Espere um pouco e tente de novo.',
  'Failed to fetch': 'Não foi possível conectar. Verifique a internet e tente de novo.',
};

export function authErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  for (const key of Object.keys(messages)) {
    if (raw.includes(key)) return messages[key];
  }
  return 'Não foi possível concluir. Tente de novo.';
}

export async function initAuth(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return data.session !== null;
}

export function onAuthChange(callback: (logged: boolean) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session !== null);
  });
  return () => data.subscription.unsubscribe();
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(authErrorMessage(error));
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw new Error(authErrorMessage(error));
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(authErrorMessage(error));
}
