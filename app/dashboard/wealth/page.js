"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Icons
import { FaWallet, FaChartLine, FaTools } from "react-icons/fa";
import { MdTrendingUp } from "react-icons/md";
import { GiPayMoney } from "react-icons/gi";

import ProgressBar from "./components/ProgressBar";
import NetWorth from "./components/NetWorth";

export default function WealthPage() {
  const router = useRouter();

  const handleNavigateToTools = () => {
    router.push("/dashboard/wealth/components/FinancialTools");
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-10 bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen text-gray-900">
      {/* ===== HERO SECTION WITH NETWORTH COMPONENT ===== */}
      <div className="bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 rounded-3xl shadow-2xl p-8 flex flex-col lg:flex-row justify-between items-center gap-8">
        <div className="flex-1 space-y-3 text-white">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Your Wealth Journey
          </h1>
          <p className="text-lg opacity-90">
            Money is more than numbers — it’s freedom, clarity, and growth.
          </p>

          {/* Net Worth Component */}
          <NetWorth />
        </div>
      </div>

      {/* ===== CORE SECTIONS ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          href="/dashboard/wealth/components/sourcessection"
          className="group bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-md p-6 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
        >
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
            <FaWallet className="text-blue-200" /> Income Streams
          </h3>
          <p className="text-sm text-blue-100 group-hover:text-white">
            Every source adds strength — track them all.
          </p>
        </Link>

        <Link
          href="/dashboard/wealth/components/budgetsection"
          className="group bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl shadow-md p-6 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
        >
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
            <FaChartLine className="text-pink-200" /> Conscious Budget
          </h3>
          <p className="text-sm text-pink-100 group-hover:text-white">
            Spend with awareness, not guilt — control, not restriction.
          </p>
        </Link>

        <Link
          href="/dashboard/wealth/components/investmentsection"
          className="group bg-gradient-to-br from-teal-500 to-emerald-600 rounded-2xl shadow-md p-6 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
        >
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
            <MdTrendingUp className="text-emerald-200" /> Growth Investments
          </h3>
          <p className="text-sm text-teal-100 group-hover:text-white">
            Your seeds of today become the forest of tomorrow.
          </p>
        </Link>

        <Link
          href="/dashboard/wealth/components/debtmanagement"
          className="group bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl shadow-md p-6 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
        >
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
            <GiPayMoney className="text-amber-200" /> Debt Healing
          </h3>
          <p className="text-sm text-amber-100 group-hover:text-white">
            Free yourself step by step — every payment is liberation.
          </p>
        </Link>
      </div>

      {/* ===== CTA: FINANCIAL TOOLS ===== */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-3xl shadow-xl text-center p-10">
        <h2 className="text-2xl md:text-3xl font-bold mb-3 text-white flex items-center justify-center gap-2">
          <FaTools /> Smart Financial Tools
        </h2>
        <p className="opacity-90 max-w-xl mx-auto mb-6 text-purple-100 text-sm md:text-base">
          Simple, clear tools to guide your money decisions with confidence.
        </p>
        <button
          onClick={handleNavigateToTools}
          className="bg-white text-indigo-600 font-bold py-3 px-8 rounded-xl shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-300"
        >
          Launch Tools →
        </button>
      </div>
    </div>
  );
}
