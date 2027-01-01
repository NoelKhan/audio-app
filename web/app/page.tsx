'use client';

import { useState } from 'react';
import Library from '@/components/Library';
import LoginModal from '@/components/LoginModal';
import RegisterModal from '@/components/RegisterModal';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  const { user, loading, login, register, logout } = useAuth();
  const [form, setForm] = useState<'login' | 'register' | null>(null);
  // Another tab can sign in while a form is open here; it must not come back at sign-out.
  if (user && form) setForm(null);

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100">
      <header className="flex items-center justify-between border-b border-gray-800 p-4">
        <h1 className="text-xl font-bold text-purple-400">My Personal DJ</h1>
        {user && (
          <div className="flex items-center gap-4 text-sm">
            <span>{user.username}</span>
            <button onClick={logout} className="rounded-lg bg-gray-800 px-3 py-2 hover:bg-gray-700">
              Sign out
            </button>
          </div>
        )}
      </header>

      <div className="p-6">
        {loading ? (
          <p className="text-gray-400">Loading…</p>
        ) : user ? (
          <Library key={user._id} />
        ) : (
          <div className="mx-auto max-w-md space-y-6 py-16 text-center">
            <p className="text-lg">Upload your own audio files and play them from anywhere you can sign in.</p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setForm('login')}
                className="rounded-lg bg-purple-600 px-5 py-3 hover:bg-purple-700"
              >
                Sign in
              </button>
              <button
                onClick={() => setForm('register')}
                className="rounded-lg bg-gray-800 px-5 py-3 hover:bg-gray-700"
              >
                Create an account
              </button>
            </div>
          </div>
        )}
      </div>

      {!user && form === 'login' && (
        <LoginModal onClose={() => setForm(null)} onLogin={login} onSwitchToRegister={() => setForm('register')} />
      )}
      {!user && form === 'register' && (
        <RegisterModal onClose={() => setForm(null)} onRegister={register} onSwitchToLogin={() => setForm('login')} />
      )}
    </main>
  );
}
