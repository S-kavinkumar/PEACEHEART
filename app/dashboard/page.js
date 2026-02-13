'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { FaHeartbeat, FaWallet } from 'react-icons/fa';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <div className="text-center text-white mt-20">Loading...</div>;
  }

  if (!session) {
    return null;
  }

  // Default mock data (replace with DB values later)
  const wealthScore = 68; // out of 100
  const healthScore = 82; // out of 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white p-8">
      
      {/* Custom Quote */}
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          "Find your peace and meaning within what you have and what you can have."
        </h1>
        <p className="text-gray-400">— Your Personal Life Compass</p>
      </div>

      {/* Scores Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Wealth Progress */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-500 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center mb-3">
            <FaWallet className="text-3xl mr-3 opacity-80" />
            <h2 className="text-lg font-semibold text-gray-100">Wealth Score</h2>
          </div>
          <div className="w-full bg-emerald-800 rounded-full h-3 overflow-hidden">
            <div
              className="bg-emerald-300 h-3 transition-all duration-500"
              style={{ width: `${wealthScore}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-200 mt-2">
            Based on budgeting, insurance, investments & achievements.
          </p>
        </div>

        {/* Health Progress */}
        <div className="bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center mb-3">
            <FaHeartbeat className="text-3xl mr-3 opacity-80" />
            <h2 className="text-lg font-semibold text-gray-100">Health Score</h2>
          </div>
          <div className="w-full bg-rose-800 rounded-full h-3 overflow-hidden">
            <div
              className="bg-rose-300 h-3 transition-all duration-500"
              style={{ width: `${healthScore}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-200 mt-2">
            Based on physical, mental & emotional well-being.
          </p>
        </div>
      </div>


      {/* Blogs Section */}
      <div className="mt-16 max-w-5xl mx-auto">
        <h3 className="text-2xl font-bold mb-6">Insights & Blogs</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Placeholder cards */}
          <div className="bg-gray-800 p-6 rounded-xl shadow-md text-gray-400 flex items-center justify-center">
            Blog content coming soon...
          </div>
          <div className="bg-gray-800 p-6 rounded-xl shadow-md text-gray-400 flex items-center justify-center">
            Blog content coming soon...
          </div>
          <div className="bg-gray-800 p-6 rounded-xl shadow-md text-gray-400 flex items-center justify-center">
            Blog content coming soon...
          </div>
        </div>
      </div>
    </div>
  );
}
