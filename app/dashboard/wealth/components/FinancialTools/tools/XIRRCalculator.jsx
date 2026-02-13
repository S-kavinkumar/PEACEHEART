// // File: /app/financial-tools/tools/XIRRCalculator.jsx
"use client";
// import { useState } from "react";

// // ---------- Core Financial Math ---------- //

// // NPV function
// function npv(rate, cashflows) {
//   const t0 = cashflows[0].date.getTime();
//   return cashflows.reduce((sum, cf) => {
//     const days = (cf.date.getTime() - t0) / (1000 * 60 * 60 * 24);
//     return sum + cf.amount / Math.pow(1 + rate, days / 365);
//   }, 0);
// }

// // Brent’s method for root finding (robust vs Newton-Raphson)
// function brentXIRR(cashflows, lower = -0.9999, upper = 10, tol = 1e-7, maxIter = 100) {
//   let a = lower, b = upper;
//   let fa = npv(a, cashflows), fb = npv(b, cashflows);

//   if (fa * fb > 0) return NaN; // no root in range

//   let c = a, fc = fa;
//   let d = b - a, e = d;

//   for (let iter = 0; iter < maxIter; iter++) {
//     if (Math.abs(fc) < Math.abs(fb)) {
//       a = b; b = c; c = a;
//       fa = fb; fb = fc; fc = fa;
//     }
//     const tol1 = 2 * Number.EPSILON * Math.abs(b) + tol / 2;
//     const m = (c - b) / 2;

//     if (Math.abs(m) <= tol1 || fb === 0) return b;

//     if (Math.abs(e) >= tol1 && Math.abs(fa) > Math.abs(fb)) {
//       // inverse quadratic interpolation
//       let s = fb / fa;
//       let p, q;
//       if (a === c) {
//         p = 2 * m * s;
//         q = 1 - s;
//       } else {
//         q = fa / fc;
//         const r = fb / fc;
//         p = s * (2 * m * q * (q - r) - (b - a) * (r - 1));
//         q = (q - 1) * (r - 1) * (s - 1);
//       }
//       if (p > 0) q = -q;
//       else p = -p;

//       if (2 * p < 3 * m * q - Math.abs(tol1 * q) && p < Math.abs(e * q / 2)) {
//         e = d;
//         d = p / q;
//       } else {
//         d = m;
//         e = m;
//       }
//     } else {
//       d = m;
//       e = m;
//     }
//     a = b;
//     fa = fb;
//     if (Math.abs(d) > tol1) b += d;
//     else b += m > 0 ? tol1 : -tol1;
//     fb = npv(b, cashflows);
//     if ((fb > 0 && fc > 0) || (fb < 0 && fc < 0)) {
//       c = a; fc = fa;
//       d = b - a; e = d;
//     }
//   }
//   return NaN;
// }

// // ---------- React Component ---------- //

// export default function XIRRCalculator() {
//   const [rows, setRows] = useState([
//     { id: 1, amount: -10000, date: new Date().toISOString().slice(0, 10) },
//     { id: 2, amount: 2500, date: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10) }
//   ]);
//   const [result, setResult] = useState(null);

//   const updateRow = (id, field, value) =>
//     setRows(r => r.map(row => row.id === id ? { ...row, [field]: field === 'date' ? value : Number(value) } : row));

//   const addRow = () =>
//     setRows(r => [...r, { id: Date.now(), amount: 0, date: new Date().toISOString().slice(0, 10) }]);

//   const removeRow = (id) => setRows(r => r.filter(x => x.id !== id));

//   const compute = () => {
//     try {
//       const cfs = rows.map(r => ({ amount: Number(r.amount), date: new Date(r.date) }))
//         .sort((a, b) => a.date - b.date);

//       if (cfs.length < 2) { setResult({ error: "At least two cashflows required." }); return; }

//       const irr = brentXIRR(cfs, -0.9999, 10);

//       if (isNaN(irr)) setResult({ error: "No valid IRR found. Cashflows may not yield a unique solution." });
//       else {
//         const totalInvested = cfs.filter(x => x.amount < 0).reduce((s, x) => s + x.amount, 0);
//         const totalReturn = cfs.filter(x => x.amount > 0).reduce((s, x) => s + x.amount, 0);
//         const durationDays = (cfs[cfs.length - 1].date - cfs[0].date) / (1000 * 60 * 60 * 24);
//         const cagr = Math.pow((totalReturn / -totalInvested) || 1, 365 / durationDays) - 1;

//         setResult({
//           irr,
//           totalInvested,
//           totalReturn,
//           net: totalReturn + totalInvested,
//           cagr,
//           durationYears: (durationDays / 365).toFixed(2)
//         });
//       }
//     } catch {
//       setResult({ error: "Invalid data. Please check dates and amounts." });
//     }
//   };

//   const fmtPct = v => (v === undefined || isNaN(v)) ? "-" : (v * 100).toFixed(2) + "%";
//   const fmtAmt = v => `₹${v.toLocaleString()}`;

//   return (
//     <div className="space-y-6">
//       <h2 className="text-xl font-bold text-gray-800">XIRR Calculator</h2>
//       <p className="text-sm text-gray-600">Enter cashflows (negative = investment, positive = returns).</p>

//       <div className="space-y-3">
//         {rows.map(r => (
//           <div key={r.id} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end bg-gray-50 p-3 rounded-lg border">
//             <div>
//               <label className="block text-xs text-gray-700">Amount (₹)</label>
//               <input type="number" value={r.amount}
//                      onChange={e => updateRow(r.id, 'amount', e.target.value)}
//                      className="w-full p-2 border rounded" />
//             </div>
//             <div>
//               <label className="block text-xs text-gray-700">Date</label>
//               <input type="date" value={r.date}
//                      onChange={e => updateRow(r.id, 'date', e.target.value)}
//                      className="w-full p-2 border rounded" />
//             </div>
//             <div className="md:col-span-2 flex gap-2">
//               <button onClick={() => removeRow(r.id)}
//                       className="bg-red-100 text-red-700 px-3 py-2 rounded hover:bg-red-200">
//                 Remove
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>

//       <div className="pt-2">
//         <button onClick={addRow}
//                 className="bg-indigo-50 text-indigo-700 px-3 py-2 rounded mr-2 hover:bg-indigo-100">+ Add Row</button>
//         <button onClick={compute}
//                 className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">Calculate XIRR</button>
//       </div>

//       {result && (
//         <div className="bg-white p-6 rounded-lg shadow space-y-3">
//           {result.error ? (
//             <p className="text-red-600">{result.error}</p>
//           ) : (
//             <>
//               <h3 className="text-lg font-semibold text-gray-800">Results</h3>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
//                 <p><span className="font-medium">XIRR:</span> {fmtPct(result.irr)}</p>
//                 <p><span className="font-medium">Equivalent CAGR:</span> {fmtPct(result.cagr)}</p>
//                 <p><span className="font-medium">Total Invested:</span> {fmtAmt(result.totalInvested)}</p>
//                 <p><span className="font-medium">Total Returns:</span> {fmtAmt(result.totalReturn)}</p>
//                 <p><span className="font-medium">Net Gain/Loss:</span> {fmtAmt(result.net)}</p>
//                 <p><span className="font-medium">Duration:</span> {result.durationYears} years</p>
//               </div>
//               <p className="text-xs text-gray-500">XIRR is calculated using Brent’s method for robust convergence. CAGR is derived from overall cashflows for reference.</p>
//             </>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from "recharts";

// Financial helper functions
function toNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function futureValueMonthly(monthly, rateAnnual, months, present = 0) {
  const r = rateAnnual / 12;
  if (r === 0) return present + monthly * months;
  return (present * Math.pow(1 + r, months)) + (monthly * (Math.pow(1 + r, months) - 1) / r);
}

function monthsToGoal(monthly, rateAnnual, present, goal, maxMonths = 600*12) {
  const r = rateAnnual / 12;
  if (monthly <= 0 && r <= 0) return Infinity;
  if (r === 0) {
    if (monthly === 0) return present >= goal ? 0 : Infinity;
    return Math.max(0, Math.ceil((goal - present) / monthly));
  }
  const A = present;
  const B = monthly;
  const leftCoef = A + B / r;
  const rightCoef = goal + B / r;
  if (leftCoef <= 0) return Infinity;
  if (rightCoef <= 0) return 0;
  const ratio = rightCoef / leftCoef;
  if (ratio <= 0) return Infinity;
  const n = Math.log(ratio) / Math.log(1 + r);
  if (!isFinite(n) || n < 0) return Infinity;
  return Math.ceil(n);
}

function requiredMonthlyForTarget(months, rateAnnual, present, goal) {
  const r = rateAnnual / 12;
  if (months <= 0) return Infinity;
  if (r === 0) return Math.max(0, (goal - present) / months);
  const fvFactor = (Math.pow(1 + r, months) - 1) / r;
  return Math.max(0, (goal - present * Math.pow(1 + r, months)) / fvFactor);
}

function moneyFmt(v) {
  return (Math.sign(v) < 0 ? "-" : "") + "₹" + Math.abs(v).toLocaleString(undefined, { maximumFractionDigits: 0 });
}

function percentageFmt(v) {
  return (v * 100).toFixed(1) + "%";
}

// Main component
export default function AutomatedMillionaireComponent() {
  // Input states
  const [currentAge, setCurrentAge] = useState(30);
  const [retirementAge, setRetirementAge] = useState(60);
  const [monthlyIncome, setMonthlyIncome] = useState(75000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(45000);
  const [automaticSavingsRate, setAutomaticSavingsRate] = useState(0.15);
  const [expectedAnnualReturn, setExpectedAnnualReturn] = useState(0.12);
  const [emergencyMonths, setEmergencyMonths] = useState(6);
  const [hasDebt, setHasDebt] = useState(true);
  const [debtBalance, setDebtBalance] = useState(150000);
  const [debtInterest, setDebtInterest] = useState(0.11);
  const [homeLoanBalance, setHomeLoanBalance] = useState(2500000);
  const [homeLoanInterest, setHomeLoanInterest] = useState(0.085);
  const [homeLoanTerm, setHomeLoanTerm] = useState(20);
  
  // Derived values
  const monthlyIncomeNum = toNumber(monthlyIncome);
  const monthlyExpensesNum = toNumber(monthlyExpenses);
  const monthlySaveAuto = Math.max(0, monthlyIncomeNum * automaticSavingsRate);
  const discretionary = monthlyIncomeNum - monthlyExpensesNum - monthlySaveAuto;
  
  // Emergency fund calculation
  const emergencyFundTarget = monthlyExpensesNum * emergencyMonths;
  
  // Debt calculations
  const highInterestDebt = debtBalance > 0 && debtInterest >= 0.1 ? debtBalance : 0;
  const monthlyDebtPayment = hasDebt ? Math.max(1000, debtBalance * 0.03) : 0;
  
  // Home loan calculations
  const monthlyHomeLoanPayment = homeLoanBalance > 0 ? 
    (homeLoanBalance * (homeLoanInterest/12) * Math.pow(1 + homeLoanInterest/12, homeLoanTerm*12)) / 
    (Math.pow(1 + homeLoanInterest/12, homeLoanTerm*12) - 1) : 0;
  
  // Projection data
  const projection = useMemo(() => {
    const years = Math.max(1, retirementAge - currentAge);
    const months = years * 12;
    const monthlyContribution = monthlySaveAuto;
    const data = [];
    let balance = 0; // Starting from zero for simplicity
    
    for (let m = 0; m <= months; m += 12) {
      if (m === 0) {
        data.push({ year: 0, balance, contribution: 0 });
      } else {
        balance = futureValueMonthly(monthlyContribution, expectedAnnualReturn, 12, balance);
        data.push({ 
          year: m / 12, 
          balance,
          contribution: monthlyContribution * 12
        });
      }
    }
    return data;
  }, [currentAge, retirementAge, monthlySaveAuto, expectedAnnualReturn]);

  // Time to various goals
  const monthsToEmergencyFund = useMemo(() => {
    if (emergencyFundTarget <= 0) return 0;
    return monthsToGoal(monthlySaveAuto * 0.5, 0.07, 0, emergencyFundTarget);
  }, [monthlySaveAuto, emergencyFundTarget]);

  const monthsToDebtFree = useMemo(() => {
    if (!hasDebt || debtBalance <= 0) return 0;
    return monthsToGoal(monthlyDebtPayment, debtInterest, debtBalance, 0);
  }, [hasDebt, debtBalance, monthlyDebtPayment, debtInterest]);

  // Retirement corpus target (25x annual expenses)
  const retirementCorpusTarget = monthlyExpensesNum * 12 * 25;
  
  // Actionable checklist based on book principles
  const suggestedAutomations = useMemo(() => {
    const list = [];
    
    // Pay yourself first
    list.push({
      id: "pay-yourself-first",
      title: "Set up Automatic Salary Deduction",
      detail: `Automatically transfer ₹${Math.round(monthlySaveAuto)} (${percentageFmt(automaticSavingsRate)} of income) to investment account on payday.`,
      priority: 1,
      completed: false
    });
    
    // Emergency fund
    list.push({
      id: "emergency-fund",
      title: "Build Emergency Fund",
      detail: `Target: ${moneyFmt(emergencyFundTarget)} (${emergencyMonths} months of expenses). Open a separate savings account and automate transfers.`,
      priority: 2,
      completed: false
    });
    
    // Debt elimination
    if (hasDebt && debtBalance > 0) {
      list.push({
        id: "debt-payoff",
        title: "Automate High-Interest Debt Payments",
        detail: `Pay ₹${Math.round(monthlyDebtPayment)} monthly. Estimated payoff: ${Math.ceil(monthsToDebtFree/12)} years. Consider debt consolidation if rate > 12%.`,
        priority: hasDebt ? 1 : 3,
        completed: false
      });
    }
    
    // Home loan automation
    if (homeLoanBalance > 0) {
      list.push({
        id: "home-loan",
        title: "Automate Home Loan EMI",
        detail: `Set up auto-debit for your home loan EMI of ₹${Math.round(monthlyHomeLoanPayment)}. Consider making extra payments when possible.`,
        priority: 3,
        completed: false
      });
    }
    
    // Investment automation
    list.push({
      id: "auto-invest",
      title: "Set up Systematic Investment Plans (SIPs)",
      detail: `Automate ₹${Math.round(monthlySaveAuto * 0.7)} monthly into diversified equity funds and ₹${Math.round(monthlySaveAuto * 0.3)} into debt funds.`,
      priority: 2,
      completed: false
    });
    
    // Insurance
    list.push({
      id: "insurance",
      title: "Secure Term Life Insurance",
      detail: "Get term insurance coverage of at least 10-12x your annual income. Premiums should be automated annually.",
      priority: 3,
      completed: false
    });
    
    // Will preparation
    list.push({
      id: "will",
      title: "Create a Will",
      detail: "Draft a simple will to ensure your assets are distributed according to your wishes. Update it every 3-5 years.",
      priority: 4,
      completed: false
    });
    
    return list.sort((a, b) => a.priority - b.priority);
  }, [monthlySaveAuto, automaticSavingsRate, emergencyFundTarget, emergencyMonths, hasDebt, monthlyDebtPayment, monthsToDebtFree, homeLoanBalance, monthlyHomeLoanPayment]);

  // Interactive tips based on user's situation
  const getPersonalizedTips = () => {
    const tips = [];
    
    // Savings rate tip
    if (automaticSavingsRate < 0.15) {
      tips.push("Increase your automatic savings rate to at least 15%. Start with just 1% more each month until you reach this target.");
    } else if (automaticSavingsRate >= 0.2) {
      tips.push("Great job saving over 20% of your income! Consider increasing it further with any future salary increases.");
    } else {
      tips.push("Your savings rate is good. Try to increase it by 1% every 6 months until you reach 20%.");
    }
    
    // Emergency fund tip
    if (emergencyMonths < 3) {
      tips.push("Prioritize building at least 3-6 months of emergency fund before aggressive investing.");
    } else if (emergencyMonths >= 6) {
      tips.push("You have a solid emergency fund. Consider putting a portion in a liquid fund for slightly higher returns.");
    }
    
    // Debt tip
    if (hasDebt && debtInterest > 0.12) {
      tips.push("Your high-interest debt should be priority #1. Consider a balance transfer to a lower interest option.");
    }
    
    // Investment tip
    if (expectedAnnualReturn > 0.15) {
      tips.push("Your expected return assumption might be too optimistic. A 10-12% long-term return from equities is more realistic.");
    }
    
    // Home loan tip
    if (homeLoanBalance > 0 && homeLoanInterest > 0.09) {
      tips.push("Consider making partial prepayments on your home loan when possible, especially if your investment returns are lower than your loan interest.");
    }
    
    return tips;
  };

  const personalizedTips = getPersonalizedTips();

  return (
    <div className="max-w-7xl mx-auto p-4 bg-gray-50 min-h-screen">
      <header className="bg-indigo-700 text-white p-6 rounded-lg mb-6 shadow-lg">
        <h1 className="text-3xl font-bold">Automated Millionaire Planner</h1>
        <p className="mt-2">Based on the principles from "The Automatic Millionaire" by David Bach</p>
        <p className="text-indigo-200 mt-1">Indian Edition - Plan your path to financial freedom</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-800">Your Financial Picture</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Current Age</label>
                <input 
                  type="number" 
                  value={currentAge} 
                  onChange={e => setCurrentAge(toNumber(e.target.value))} 
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                  min="20"
                  max="70"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Target Retirement Age</label>
                <input 
                  type="number" 
                  value={retirementAge} 
                  onChange={e => setRetirementAge(toNumber(e.target.value))} 
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                  min={currentAge + 5}
                  max="75"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Monthly Income (₹)</label>
                <input 
                  type="number" 
                  value={monthlyIncome} 
                  onChange={e => setMonthlyIncome(toNumber(e.target.value))} 
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Monthly Expenses (₹)</label>
                <input 
                  type="number" 
                  value={monthlyExpenses} 
                  onChange={e => setMonthlyExpenses(toNumber(e.target.value))} 
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Automatic Savings Rate: {percentageFmt(automaticSavingsRate)}
                </label>
                <input 
                  type="range" 
                  min="0.05" 
                  max="0.5" 
                  step="0.01" 
                  value={automaticSavingsRate} 
                  onChange={e => setAutomaticSavingsRate(Number(e.target.value))} 
                  className="mt-1 block w-full" 
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>5%</span>
                  <span>25% (Good)</span>
                  <span>50% (Excellent)</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Expected Annual Return</label>
                <input 
                  type="range" 
                  min="0.05" 
                  max="0.2" 
                  step="0.01" 
                  value={expectedAnnualReturn} 
                  onChange={e => setExpectedAnnualReturn(Number(e.target.value))} 
                  className="mt-1 block w-full" 
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>5% (FDs)</span>
                  <span>12% (Equities)</span>
                  <span>20% (Risky)</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-800">Debt & Protection</h2>
            
            <div className="space-y-4">
              <div className="flex items-center">
                <input 
                  type="checkbox" 
                  checked={hasDebt} 
                  onChange={e => setHasDebt(e.target.checked)} 
                  className="mr-2"
                  id="hasDebtCheckbox"
                />
                <label htmlFor="hasDebtCheckbox" className="text-sm font-medium text-gray-700">
                  I have high-interest debt (credit cards, personal loans)
                </label>
              </div>
              
              {hasDebt && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Debt Balance (₹)</label>
                    <input 
                      type="number" 
                      value={debtBalance} 
                      onChange={e => setDebtBalance(toNumber(e.target.value))} 
                      className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Debt Interest Rate (%)</label>
                    <input 
                      type="number" 
                      value={Math.round(debtInterest * 100)} 
                      onChange={e => setDebtInterest(Number(e.target.value) / 100)} 
                      className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                      min="0"
                      max="30"
                    />
                  </div>
                </>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Emergency Fund Target (months of expenses)</label>
                <select 
                  value={emergencyMonths} 
                  onChange={e => setEmergencyMonths(Number(e.target.value))} 
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value={3}>3 months (Minimum)</option>
                  <option value={6}>6 months (Recommended)</option>
                  <option value={12}>12 months (Conservative)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Home Loan Balance (₹) - if any</label>
                <input 
                  type="number" 
                  value={homeLoanBalance} 
                  onChange={e => setHomeLoanBalance(toNumber(e.target.value))} 
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                />
              </div>
              
              {homeLoanBalance > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Home Loan Interest Rate (%)</label>
                  <input 
                    type="number" 
                    value={Math.round(homeLoanInterest * 100)} 
                    onChange={e => setHomeLoanInterest(Number(e.target.value) / 100)} 
                    className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                    min="0"
                    max="15"
                  />
                </div>
              )}
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-800">Quick Actions</h2>
            
            <div className="space-y-3">
              <button 
                onClick={() => {
                  const idealRate = Math.min(0.2, (monthlyIncomeNum - monthlyExpensesNum) / Math.max(1, monthlyIncomeNum));
                  setAutomaticSavingsRate(Number(idealRate.toFixed(2)));
                }}
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition"
              >
                Optimize Savings Rate
              </button>
              
              <button 
                onClick={() => {
                  setAutomaticSavingsRate(0.15);
                  setExpectedAnnualReturn(0.12);
                  setEmergencyMonths(6);
                }}
                className="w-full bg-gray-200 py-2 px-4 rounded-md hover:bg-gray-300 transition"
              >
                Reset to Recommended Defaults
              </button>
              
              <div className="text-xs text-gray-500 mt-2">
                <p>Based on your inputs, you should:</p>
                <ul className="list-disc pl-5 mt-1">
                  <li>Pay yourself first with automatic transfers</li>
                  <li>Build an emergency fund</li>
                  <li>Eliminate high-interest debt</li>
                  <li>Automate investments for long-term growth</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-5 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-800">Your Financial Snapshot</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-indigo-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-indigo-700">Monthly Automatic Savings</h3>
                <p className="text-2xl font-bold">{moneyFmt(monthlySaveAuto)}</p>
                <p className="text-xs text-gray-500">({percentageFmt(automaticSavingsRate)} of income)</p>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-green-700">Emergency Fund Target</h3>
                <p className="text-2xl font-bold">{moneyFmt(emergencyFundTarget)}</p>
                <p className="text-xs text-gray-500">({emergencyMonths} months of expenses)</p>
              </div>
              
              <div className="bg-amber-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-amber-700">Projected Retirement Corpus</h3>
                <p className="text-2xl font-bold">{moneyFmt(projection[projection.length - 1]?.balance || 0)}</p>
                <p className="text-xs text-gray-500">At age {retirementAge}</p>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-red-700">High-Interest Debt</h3>
                <p className="text-2xl font-bold">{moneyFmt(highInterestDebt)}</p>
                <p className="text-xs text-gray-500">{hasDebt ? `At ${percentageFmt(debtInterest)} interest` : 'No high-interest debt'}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-800">Wealth Projection</h2>
            
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projection}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="year" 
                    label={{ value: 'Years', position: 'insideBottom', offset: -5 }} 
                  />
                  <YAxis 
                    tickFormatter={(value) => `₹${value >= 1000000 ? `${(value/1000000).toFixed(1)}M` : value >= 1000 ? `${(value/1000).toFixed(0)}K` : value}`}
                    label={{ value: 'Portfolio Value', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    formatter={(value, name) => {
                      if (name === 'balance') return [moneyFmt(value), 'Portfolio Value'];
                      return [moneyFmt(value), 'Annual Contribution'];
                    }}
                    labelFormatter={(value) => `Year ${value}`}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="balance" 
                    stroke="#4f46e5" 
                    strokeWidth={3} 
                    dot={false}
                    name="Portfolio Value"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="contribution" 
                    stroke="#10b981" 
                    strokeWidth={2} 
                    dot={false}
                    name="Annual Contribution"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            <p className="text-xs text-gray-500 mt-2">
              Projection assumes consistent monthly investments and {percentageFmt(expectedAnnualReturn)} annual return. 
              Market returns vary year to year.
            </p>
          </div>
          
          <div className="bg-white p-5 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-800">Your Automatic Millionaire Plan</h2>
            
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium text-blue-800">The Core Principle: Pay Yourself First</h3>
                <p className="text-sm mt-1">
                  Before paying any bills, automatically transfer {percentageFmt(automaticSavingsRate)} of your income 
                  (₹{moneyFmt(monthlySaveAuto)}) to investment accounts. This ensures you prioritize your financial future.
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-700">Implementation Steps</h3>
                <ol className="list-decimal pl-5 mt-2 space-y-3">
                  {suggestedAutomations.map((item, index) => (
                    <li key={item.id} className="pb-2 border-b border-gray-100 last:border-b-0">
                      <span className="font-medium">{item.title}:</span> 
                      <span className="text-sm ml-1">{item.detail}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-800">Personalized Recommendations</h2>
            
            <div className="space-y-3">
              {personalizedTips.map((tip, index) => (
                <div key={index} className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 text-indigo-600 mt-0.5">•</div>
                  <p className="ml-2 text-sm">{tip}</p>
                </div>
              ))}
              
              <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                <h3 className="font-medium text-yellow-800">The Latte Factor®</h3>
                <p className="text-sm mt-1">
                  Identify your small daily expenses that add up over time (like lattes, eating out, impulse buys). 
                  Redirecting just ₹100 per day could add ₹36,500 annually to your investments!
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-indigo-800">Indian Context Considerations</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h3 className="font-medium text-gray-700">Tax-Efficient Options</h3>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>ELSS funds for equity exposure with tax benefits</li>
                  <li>PPF for debt allocation with EEE tax status</li>
                  <li>NPS for additional retirement corpus with tax benefits</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-700">Automation Tools</h3>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>Set up SIPs in mutual funds through your bank</li>
                  <li>Use auto-debit for insurance premiums</li>
                  <li>Schedule automatic transfers to investment accounts</li>
                  <li>Consider automated portfolio rebalancing services</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <footer className="mt-8 text-center text-sm text-gray-500">
        <p>Based on the principles from "The Automatic Millionaire" by David Bach</p>
        <p className="mt-1">This calculator is for educational purposes only. Past performance is not indicative of future results.</p>
      </footer>
    </div>
  );
}