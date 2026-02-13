// app/financial-tools/page.jsx
"use client";
import { useState } from "react";
// import { useRouter } from "next/router";
import Link from "next/link";
import { TiBackspaceOutline } from "react-icons/ti";
import CompoundGrowth from "./tools/CompoundGrowth";
import InflationCalculator from "./tools/InflationCalculator";
import SIPCalculator from "./tools/SIPCalculator";
import LumpSumCalculator from "./tools/LumpSumCalculator";
import EMICalculator from "./tools/EMICalculator";
import RetirementCalculator from "./tools/RetirementCalculator";
import DebtSnowball from "./tools/DebtSnowball";
import SavingsGoal from "./tools/SavingsGoal";
import EmergencyFund from "./tools/EmergencyFund";
import NetWorthTracker from "./tools/NetWorthTracker";
import FutureValueCalculator from "./tools/FutureValueCalculator";
import BreakEvenCalculator from "./tools/BreakEvenCalculator";
import PayoffTimeline from "./tools/PayoffTimeline";
import CurrencyConverter from "./tools/CurrencyConverter";
import XIRRCalculator from "./tools/XIRRCalculator";


const FinancialToolsPage = () => {
  const [activeTool, setActiveTool] = useState(null);


  const tools = [
    { id: "compound", name: "Compound Growth", desc: "Year-by-year compounding breakdown.", icon: "📈", component: CompoundGrowth },
    { id: "inflation", name: "Inflation Calculator", desc: "Future value after inflation.", icon: "💰", component: InflationCalculator },
    { id: "sip", name: "SIP Calculator", desc: "Monthly investment growth.", icon: "📅", component: SIPCalculator },
    { id: "lumpsum", name: "Lump Sum", desc: "One-time investment growth.", icon: "💸", component: LumpSumCalculator },
    { id: "emi", name: "Loan EMI", desc: "Monthly EMI & interest.", icon: "🏦", component: EMICalculator },
    { id: "retirement", name: "Retirement Corpus", desc: "Estimate retirement needs.", icon: "👵", component: RetirementCalculator },
    { id: "debt", name: "Debt Snowball", desc: "Debt repayment strategy.", icon: "🔨", component: DebtSnowball },
    { id: "savingsGoal", name: "Savings Goal", desc: "How long to reach a goal.", icon: "🎯", component: SavingsGoal },
    { id: "emergency", name: "Emergency Fund", desc: "How much safety cash to keep.", icon: "🆘", component: EmergencyFund },
    { id: "networth", name: "Net Worth Tracker", desc: "Assets minus liabilities.", icon: "⚖️", component: NetWorthTracker },
    { id: "futureValue", name: "Future Value + Extra", desc: "Growth with yearly top-ups.", icon: "📊", component: FutureValueCalculator },
    { id: "breakeven", name: "Break-Even", desc: "Profitability point.", icon: "⚡", component: BreakEvenCalculator },
    { id: "payoffTimeline", name: "Payoff Timeline", desc: "Loan payoff schedule.", icon: "📉", component: PayoffTimeline },
    { id: "currency", name: "Currency Value", desc: "Compare INR vs USD/EUR.", icon: "💱", component: CurrencyConverter },
    { id: "xirr", name: "XIRR Calculator", desc: "Returns on irregular cashflows.", icon: "🔄", component: XIRRCalculator },
  ];

  const ActiveComponent = tools.find(tool => tool.id === activeTool)?.component;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 ">
          
          <Link href={"/dashboard/wealth"} replace className="absolute right-9  top-5 text-3xl text-red-500 hover:bg-yellow-300 hover:rounded-2xl hover:text-white pt-2 pb-3 px-2"><TiBackspaceOutline /></Link>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Financial Tools</h1>
          <p className="text-gray-600">Smart calculators for personal finance planning</p>
        </div>

        {!activeTool ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {tools.map((tool) => (
              <div
                key={tool.id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer border border-gray-100"
                onClick={() => setActiveTool(tool.id)}
              >
                <div className="flex items-center mb-4">
                  <span className="text-2xl mr-3">{tool.icon}</span>
                  <h3 className="text-lg font-semibold text-gray-800">{tool.name}</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">{tool.desc}</p>
                <button className="w-full bg-indigo-100 text-indigo-700 hover:bg-indigo-200 py-2 rounded-lg font-medium transition-colors">
                  Open Calculator
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800 flex items-center">
                <span className="mr-2">{tools.find(t => t.id === activeTool)?.icon}</span>
                {tools.find(t => t.id === activeTool)?.name}
              </h2>
              <button
                onClick={() => setActiveTool(null)}
                className="text-red-600 font-extrabold hover:text-red-950 flex items-center"
              >
                <span className="mr-1">←</span> Back to all tools
              </button>
            </div>
            
            {ActiveComponent && <ActiveComponent />}
          </div>
        )}
      </div>
    </div>
  );
};

export default FinancialToolsPage;