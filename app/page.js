'use client';

import Image from 'next/image'; // Import the Image component
import logo from '../public/images/logo.png';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  const goToLogin = () => router.push('/login');
  const goToRegister = () => router.push('/register');

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-amber-100">
      <div className="text-center  max-w-lg space-y-4 bg-white p-5 rounded-2xl border-2 border-amber-100">
        <Image
          src={logo} // Use the imported logo
          alt="Logo"
          width={150} // Specify the width (adjust as needed)
          height={50} // Specify the height (adjust as needed)
          priority // Optional: for above-the-fold images
          className='ml-[30%]' 
        />
        <h1 className="text-3xl font-bold bg-black rounded-2xl text-white">Welcome to PeaceHeart</h1>
        <p className="text-gray-600">
          Track and guide your Health & Wealth to live a meaningful life.
          Simple insights, powerful balance. - Happiness begins here .
        </p>
        <div className="flex gap-4 justify-center mt-6">
          <button
            onClick={goToRegister}
            className="bg-blue-200 rounded-3xl p-2 w-[42%] text-red-950 font-extrabold cursor-pointer hover:bg-pink-600 hover:text-white"
          >
            Register
          </button>
          <button
            onClick={goToLogin}
            className="bg-blue-200 rounded-3xl p-2 w-[42%] text-red-950 font-extrabold cursor-pointer hover:bg-pink-600 hover:text-white"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}