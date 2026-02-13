// app/login/page.jsx
'use client';

import { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  

  // ✅ Redirect if already logged in
  useEffect(() => {
    if (session) {
      router.replace('/dashboard'); // history-safe redirect
    }
  }, [session, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    if (res?.ok) {
      router.push('/dashboard');
    } else {
      setError('Invalid credentials. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleLogin}
      className={`max-w-sm mx-auto w-full mt-80 md:mt-40 bg-blue-400 rounded-3xl p-7  ${isLoading ? 'cursor-wait' : ''}`}
    >
      <h2 className="text-2xl font-extrabold text-amber-950 text-center mb-4">Login</h2>

      {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

      <input
        type="email"
        placeholder="Email"
        value={email}
        required
        onChange={(e) => setEmail(e.target.value)}
        className="border-4 text-md font-bold rounded-xl border-pink-400 w-full mb-2 p-2"
        disabled={isLoading}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        required
        onChange={(e) => setPassword(e.target.value)}
        className="border-4 text-md font-bold rounded-xl border-pink-400 w-full mb-2 p-2"
        disabled={isLoading}
      />
      <button
        className="bg-green-400 text-white px-4 py-2 rounded-xl w-full cursor-pointer text-xl font-bold disabled:opacity-60"
        disabled={isLoading}
      >
        {isLoading ? 'Logging in...' : 'Login'}
      </button>

      <p className="text-sm text-center mt-4 text-blue-950 font-extrabold">
        Don’t have an account?{' '}
        <a href="/register" className="text-white underline  cursor-pointer">
          Register here
        </a>
      </p>
    </form>
  );
}
