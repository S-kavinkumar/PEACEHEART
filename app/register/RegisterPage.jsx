'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false); // NEW
  const router = useRouter();


  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true); // Disable button

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push('/login');
      } else {
        setError(data?.message || 'Registration failed.');
      }
    } catch (err) {
      setError('Something went wrong. Try again later.');
      alert(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleRegister}
      className={`max-w-sm mx-auto w-full mt-80 md:mt-40 bg-amber-300 rounded-3xl p-7 ${isLoading ? 'cursor-wait' : ''}`}
    >
      <h2 className="text-2xl font-extrabold text-amber-950 text-center mb-4">Register</h2>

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
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded-xl w-full cursor-pointer text-xl font-bold disabled:opacity-60"
        disabled={isLoading}
      >
        {isLoading ? 'Registering...' : 'Register'}
      </button>

      {/* <p className="text-sm text-center mt-4 text-green-900 font-extrabold">
        Already have an account?{' '}
        <button
          onClick={onSwitch}
          type="button"
          className="text-blue-600 underline cursor-pointer"
          disabled={isLoading}
        >
          Login here
        </button>
      </p> */}
        <p className="text-sm text-center mt-4 text-green-900 font-extrabold">
        Already have an account?{' '}
        <a href="/login" className="text-blue-600 underline cursor-pointer" >
        Login here
        </a>
      </p>
    </form>
  );
}
