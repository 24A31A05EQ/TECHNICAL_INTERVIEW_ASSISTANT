import { supabase } from '../lib/supabase';

function requireClient(client = supabase) {
  if (!client) {
    throw new Error(
      'Supabase authentication is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env.'
    );
  }
  return client;
}

export async function getCurrentSession(client = supabase) {
  const activeClient = requireClient(client);
  const { data, error } = await activeClient.auth.getSession();
  if (error) {
    throw new Error(error.message || 'Failed to restore your authentication session.');
  }
  return data?.session ?? null;
}

export function subscribeToAuthChanges(callback, client = supabase) {
  if (!client) {
    return () => {};
  }
  const { data } = client.auth.onAuthStateChange((event, session) => {
    callback(event, session ?? null);
  });
  return () => {
    data?.subscription?.unsubscribe();
  };
}

export async function signUpWithEmail({ email, password, redirectTo }, client = supabase) {
  const activeClient = requireClient(client);
  const cleanEmail = email.trim();

  const { data, error } = await activeClient.auth.signUp({
    email: cleanEmail,
    password,
    options: redirectTo ? { emailRedirectTo: redirectTo } : undefined
  });

  if (error) {
    throw new Error(error.message || 'Unable to create your account.');
  }

  return {
    user: data?.user ?? null,
    session: data?.session ?? null,
    requiresEmailConfirmation: Boolean(data?.user && !data?.session)
  };
}

export async function signInWithEmail({ email, password }, client = supabase) {
  const activeClient = requireClient(client);
  const cleanEmail = email.trim();

  const { data, error } = await activeClient.auth.signInWithPassword({
    email: cleanEmail,
    password
  });

  if (error) {
    throw new Error(error.message || 'Invalid email or password.');
  }

  return {
    user: data?.user ?? null,
    session: data?.session ?? null
  };
}

export async function signOutUser(client = supabase) {
  const activeClient = requireClient(client);
  const { error } = await activeClient.auth.signOut();
  if (error) {
    throw new Error(error.message || 'Failed to log out.');
  }
}
