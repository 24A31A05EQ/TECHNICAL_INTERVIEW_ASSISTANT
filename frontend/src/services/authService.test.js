import { describe, expect, it, vi } from 'vitest';
import {
  getCurrentSession,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  subscribeToAuthChanges
} from './authService';

function createMockSupabase(overrides = {}) {
  return {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      ...overrides
    }
  };
}

describe('authService', () => {
  it('restores an existing session via getCurrentSession', async () => {
    const mockSession = { access_token: 'tok', user: { id: 'u1', email: 'dev@example.com' } };
    const client = createMockSupabase({
      getSession: vi.fn().mockResolvedValue({ data: { session: mockSession }, error: null })
    });

    const session = await getCurrentSession(client);
    expect(session).toEqual(mockSession);
  });

  it('subscribes and unsubscribes to auth state changes', () => {
    const unsubscribe = vi.fn();
    let listener;
    const client = createMockSupabase({
      onAuthStateChange: vi.fn((cb) => {
        listener = cb;
        return { data: { subscription: { unsubscribe } } };
      })
    });

    const handler = vi.fn();
    const cleanup = subscribeToAuthChanges(handler, client);

    listener('SIGNED_IN', { user: { email: 'dev@example.com' } });
    expect(handler).toHaveBeenCalledWith('SIGNED_IN', { user: { email: 'dev@example.com' } });

    cleanup();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('signs up with trimmed email and detects email confirmation requirement', async () => {
    const client = createMockSupabase({
      signUp: vi.fn().mockResolvedValue({
        data: { user: { id: 'u2', email: 'new@example.com' }, session: null },
        error: null
      })
    });

    const result = await signUpWithEmail(
      { email: '  new@example.com ', password: 'password123', redirectTo: 'http://localhost:5173' },
      client
    );

    expect(client.auth.signUp).toHaveBeenCalledWith({
      email: 'new@example.com',
      password: 'password123',
      options: { emailRedirectTo: 'http://localhost:5173' }
    });
    expect(result.requiresEmailConfirmation).toBe(true);
    expect(result.session).toBeNull();
  });

  it('signs in with email and password and surfaces Supabase auth errors', async () => {
    const session = { user: { id: 'u1', email: 'dev@example.com' } };
    const client = createMockSupabase({
      signInWithPassword: vi.fn()
        .mockResolvedValueOnce({ data: { user: session.user, session }, error: null })
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: { message: 'Invalid login credentials' } })
    });

    const success = await signInWithEmail({ email: ' dev@example.com ', password: 'secret' }, client);
    expect(success.session).toEqual(session);

    await expect(
      signInWithEmail({ email: 'dev@example.com', password: 'wrong' }, client)
    ).rejects.toThrow('Invalid login credentials');
  });

  it('logs out cleanly and throws clear error when signOut fails', async () => {
    const client = createMockSupabase({
      signOut: vi.fn()
        .mockResolvedValueOnce({ error: null })
        .mockResolvedValueOnce({ error: { message: 'Network error' } })
    });

    await expect(signOutUser(client)).resolves.toBeUndefined();
    await expect(signOutUser(client)).rejects.toThrow('Network error');
  });

  it('throws clear configuration error when Supabase client is null', async () => {
    await expect(getCurrentSession(null)).rejects.toThrow('Supabase authentication is not configured');
    await expect(signInWithEmail({ email: 'a@b.com', password: '123456' }, null)).rejects.toThrow(
      'Supabase authentication is not configured'
    );
  });
});
