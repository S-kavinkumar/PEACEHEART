// 'use client';

// import { useState } from 'react';
// import { signIn } from 'next-auth/react';
// import { useRouter } from 'next/navigation';

// export default function LoginPage({ onSwitch }) {
//   const router = useRouter();
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [isLoading, setIsLoading] = useState(false); // NEW

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setError('');
//     setIsLoading(true);

//     const res = await signIn('credentials', {
//       email,
//       password,
//       redirect: false,
//     });

//     if (res?.ok) {
//       router.push('/dashboard');
//     } else {
//       setError('Invalid credentials. Please try again.');
//       setIsLoading(false);
//     }
//   };

//   return (
//     <form
//       onSubmit={handleLogin}
//       className={`max-w-sm mx-auto w-full bg-blue-400 rounded-3xl p-7 ${isLoading ? 'cursor-wait' : ''}`}
//     >
//       <h2 className="text-2xl font-extrabold text-amber-950 text-center mb-4">Login</h2>

//       {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

//       <input
//         type="email"
//         placeholder="Email"
//         value={email}
//         required
//         onChange={(e) => setEmail(e.target.value)}
//         className="border-4 text-md font-bold rounded-xl border-pink-400 w-full mb-2 p-2"
//         disabled={isLoading}
//       />
//       <input
//         type="password"
//         placeholder="Password"
//         value={password}
//         required
//         onChange={(e) => setPassword(e.target.value)}
//         className="border-4 text-md font-bold rounded-xl border-pink-400 w-full mb-2 p-2"
//         disabled={isLoading}
//       />
//       <button
//         className="bg-green-400 text-white px-4 py-2 rounded-xl w-full cursor-pointer text-xl font-bold disabled:opacity-60"
//         disabled={isLoading}
//       >
//         {isLoading ? 'Logging in...' : 'Login'}
//       </button>

//       <p className="text-sm text-center mt-4 text-amber-400 font-extrabold">
//         Don’t have an account?{' '}
//         <button
//           onClick={onSwitch}
//           type="button"
//           className="text-white underline cursor-pointer"
//           disabled={isLoading}
//         >
//           Register here
//         </button>
//       </p>
//     </form>
//   );
// }
